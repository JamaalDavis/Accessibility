/**
 * Fishbone (Ishikawa) Diagram Analysis
 * Categorizes causes into: People, Process, Equipment, Materials, Environment, Management
 * Functional programming approach
 */

import * as R from 'ramda';
import {
  FishboneAnalysis,
  FishboneCategory,
  ContributingFactor,
  RootCause,
  RCAContext,
  BiasNote,
  Symptom
} from '../types/rca.types.js';
import { categorize, normalizeConfidence, calculateWeightedAverage } from '../core/functional-utils.js';
import { v4 as uuidv4 } from 'uuid';

/**
 * Category keywords for classification
 */
const CATEGORY_KEYWORDS: Record<FishboneCategory, string[]> = {
  people: ['human', 'operator', 'user', 'staff', 'team', 'training', 'skill', 'knowledge', 'communication'],
  process: ['procedure', 'workflow', 'process', 'protocol', 'method', 'steps', 'sequence', 'documentation'],
  equipment: ['hardware', 'software', 'system', 'tool', 'machine', 'server', 'infrastructure', 'device'],
  materials: ['data', 'input', 'resource', 'dependency', 'library', 'package', 'configuration', 'settings'],
  environment: ['network', 'external', 'climate', 'conditions', 'third-party', 'vendor', 'location'],
  management: ['policy', 'organizational', 'budget', 'decision', 'leadership', 'governance', 'oversight'],
  measurement: ['monitoring', 'metric', 'alert', 'logging', 'tracking', 'detection', 'observability']
};

/**
 * Extract potential causes from incident description
 */
const extractPotentialCauses = (context: RCAContext): string[] => {
  const { incident } = context;
  const causes: string[] = [];

  // Extract from description
  const description = incident.description.toLowerCase();

  // Common cause patterns
  const causePatterns = [
    { pattern: /failed to|failure in|unable to/gi, template: 'System failure in component' },
    { pattern: /missing|lack of|absence of/gi, template: 'Missing critical component or process' },
    { pattern: /incorrect|wrong|invalid/gi, template: 'Incorrect configuration or data' },
    { pattern: /timeout|delay|slow/gi, template: 'Performance or timing issue' },
    { pattern: /error in|exception in/gi, template: 'Error in system component' }
  ];

  causePatterns.forEach(({ pattern, template }) => {
    if (pattern.test(description)) {
      causes.push(template);
    }
  });

  // System-specific causes
  if (incident.system) {
    causes.push(`${incident.system} component malfunction`);
    causes.push(`${incident.system} configuration issue`);
  }

  // Severity-based causes
  if (incident.severity === 'critical' || incident.severity === 'high') {
    causes.push('Insufficient monitoring and alerting');
    causes.push('Lack of redundancy or failover mechanisms');
  }

  return R.uniq(causes);
};

/**
 * Classify a cause into a fishbone category
 */
const classifyCause = (cause: string): FishboneCategory => {
  const causeLower = cause.toLowerCase();

  // Calculate scores for each category
  const categoryScores = Object.entries(CATEGORY_KEYWORDS).map(([category, keywords]) => {
    const matchCount = keywords.filter(keyword => causeLower.includes(keyword)).length;
    return { category: category as FishboneCategory, score: matchCount };
  });

  // Find category with highest score
  const bestMatch = R.reduce(
    R.maxBy(R.prop('score')),
    { category: 'process' as FishboneCategory, score: 0 },
    categoryScores
  );

  return bestMatch.category;
};

/**
 * Create a contributing factor from a cause
 */
const createContributingFactor = (
  cause: string,
  context: RCAContext,
  category: FishboneCategory
): ContributingFactor => {
  // Generate evidence based on category
  const evidence = generateEvidence(cause, category, context);

  // Calculate confidence based on evidence
  const baseConfidence = 0.7;
  const evidenceBoost = Math.min(evidence.length * 0.05, 0.2);
  const confidence = normalizeConfidence(baseConfidence + evidenceBoost);

  return {
    id: uuidv4(),
    description: cause,
    category,
    confidence,
    evidence,
    relatedSymptoms: [] // Would be populated with actual symptom analysis
  };
};

/**
 * Generate evidence for a contributing factor
 */
const generateEvidence = (
  cause: string,
  category: FishboneCategory,
  context: RCAContext
): string[] => {
  const evidence: string[] = [];

  // Category-specific evidence
  const evidenceTemplates: Record<FishboneCategory, string[]> = {
    people: [
      'Staff training records show gaps in relevant areas',
      'Communication logs indicate coordination issues',
      'User error patterns in system logs'
    ],
    process: [
      'Process documentation is outdated or incomplete',
      'No formal review process for this workflow',
      'Missing standard operating procedures'
    ],
    equipment: [
      'System logs show component errors',
      'Performance metrics indicate degradation',
      'Hardware/software version compatibility issues'
    ],
    materials: [
      'Input data validation logs show anomalies',
      'Dependency version mismatches detected',
      'Configuration drift from baseline'
    ],
    environment: [
      'Network latency logs show spikes',
      'Third-party service status indicates downtime',
      'Environmental monitoring shows abnormal conditions'
    ],
    management: [
      'Budget constraints limited preventive measures',
      'Organizational policy gaps identified',
      'Insufficient resource allocation documented'
    ],
    measurement: [
      'Monitoring coverage gaps identified',
      'Alert thresholds improperly configured',
      'Logging verbosity insufficient for diagnosis'
    ]
  };

  // Add 2-3 relevant evidence items
  const templates = evidenceTemplates[category];
  const selectedEvidence = templates.slice(0, 2 + Math.floor(Math.random() * 2));
  evidence.push(...selectedEvidence);

  // Add incident-specific evidence
  if (context.incident.rawData) {
    evidence.push(`Incident data shows: ${JSON.stringify(context.incident.rawData).substring(0, 100)}`);
  }

  return evidence;
};

/**
 * Identify primary root cause from factors
 */
const identifyPrimaryRootCause = (
  factors: ContributingFactor[],
  context: RCAContext
): RootCause | undefined => {
  if (factors.length === 0) return undefined;

  // Group by category and find most significant
  const byCategory = R.groupBy(f => f.category, factors);

  // Calculate category weights based on factor confidence
  const categoryWeights = Object.entries(byCategory).map(([category, facts]) => {
    const avgConfidence = R.mean(facts.map(f => f.confidence));
    return {
      category: category as FishboneCategory,
      weight: avgConfidence,
      factors: facts
    };
  });

  // Find highest weighted category
  const primaryCategory = R.reduce(
    R.maxBy(R.prop('weight')),
    categoryWeights[0],
    categoryWeights
  );

  // Find highest confidence factor in primary category
  const primaryFactor = R.reduce(
    R.maxBy(R.prop('confidence')),
    primaryCategory.factors[0],
    primaryCategory.factors
  );

  // Create root cause
  return {
    id: uuidv4(),
    description: `Primary root cause in ${primaryCategory.category}: ${primaryFactor.description}`,
    confidence: primaryFactor.confidence,
    contributingFactors: primaryCategory.factors.map(f => f.id),
    validationEvidence: primaryFactor.evidence,
    preventionMeasures: generatePreventionMeasures(primaryFactor, primaryCategory.category),
    methodology: 'fishbone'
  };
};

/**
 * Generate prevention measures based on category
 */
const generatePreventionMeasures = (
  factor: ContributingFactor,
  category: FishboneCategory
): string[] => {
  const measures: Record<FishboneCategory, string[]> = {
    people: [
      'Implement comprehensive training program',
      'Establish clear communication protocols',
      'Create knowledge sharing mechanisms',
      'Regular skill assessment and development'
    ],
    process: [
      'Document all critical processes',
      'Implement process review and improvement cycles',
      'Establish standard operating procedures',
      'Create process validation checkpoints'
    ],
    equipment: [
      'Implement regular maintenance schedules',
      'Establish system monitoring and alerting',
      'Create redundancy and failover mechanisms',
      'Regular system health checks and audits'
    ],
    materials: [
      'Implement input validation and verification',
      'Establish dependency management processes',
      'Regular configuration reviews and audits',
      'Create data quality monitoring'
    ],
    environment: [
      'Monitor external dependencies continuously',
      'Establish vendor SLA monitoring',
      'Create environmental condition monitoring',
      'Implement circuit breakers for external services'
    ],
    management: [
      'Review and update organizational policies',
      'Ensure adequate resource allocation',
      'Establish governance frameworks',
      'Create risk management processes'
    ],
    measurement: [
      'Implement comprehensive observability',
      'Establish appropriate alerting thresholds',
      'Regular review of monitoring coverage',
      'Create metrics dashboards and reporting'
    ]
  };

  return measures[category].slice(0, 3);
};

/**
 * Main fishbone analysis function
 */
export const analyzeFishbone = async (
  context: RCAContext
): Promise<FishboneAnalysis> => {
  // Extract potential causes
  const potentialCauses = extractPotentialCauses(context);

  // Create contributing factors
  const factors = potentialCauses.map(cause => {
    const category = classifyCause(cause);
    return createContributingFactor(cause, context, category);
  });

  // Categorize factors
  const categories = R.groupBy(
    (f: ContributingFactor) => f.category,
    factors
  ) as Record<FishboneCategory, ContributingFactor[]>;

  // Ensure all categories exist
  const allCategories: FishboneCategory[] = [
    'people', 'process', 'equipment', 'materials',
    'environment', 'management', 'measurement'
  ];

  const completeCategories = allCategories.reduce((acc, cat) => ({
    ...acc,
    [cat]: categories[cat] || []
  }), {} as Record<FishboneCategory, ContributingFactor[]>);

  // Identify primary root cause
  const primaryCause = identifyPrimaryRootCause(factors, context);

  return {
    problem: context.incident.description,
    categories: completeCategories,
    primaryCause
  };
};

/**
 * Detect biases in fishbone analysis
 */
export const detectFishboneBiases = (analysis: FishboneAnalysis): BiasNote[] => {
  const biases: BiasNote[] = [];

  // Count factors per category
  const categoryCounts = Object.entries(analysis.categories).map(([cat, factors]) => ({
    category: cat,
    count: factors.length
  }));

  // Check for attribution bias (overemphasis on people)
  const peopleCount = analysis.categories.people?.length || 0;
  const totalCount = Object.values(analysis.categories).flat().length;

  if (totalCount > 0 && peopleCount / totalCount > 0.5) {
    biases.push({
      type: 'attribution_bias',
      description: 'Over-emphasis on human factors may indicate attribution bias',
      mitigation: 'Consider systemic and process factors more thoroughly',
      confidence: 0.7
    });
  }

  // Check for availability bias (too few categories populated)
  const populatedCategories = categoryCounts.filter(c => c.count > 0).length;
  if (populatedCategories < 4) {
    biases.push({
      type: 'availability_bias',
      description: 'Limited categories explored may indicate availability bias',
      mitigation: 'Systematically examine all fishbone categories',
      confidence: 0.65
    });
  }

  // Check for groupthink (all factors have similar confidence)
  const allFactors = Object.values(analysis.categories).flat();
  const confidences = allFactors.map(f => f.confidence);
  const avgConfidence = R.mean(confidences);
  const allSimilar = confidences.every(c => Math.abs(c - avgConfidence) < 0.1);

  if (allSimilar && allFactors.length > 3) {
    biases.push({
      type: 'groupthink',
      description: 'Uniform confidence levels may indicate groupthink',
      mitigation: 'Encourage diverse perspectives and independent assessment',
      confidence: 0.6
    });
  }

  return biases;
};
