/**
 * RCA Orchestrator - Main analysis coordinator
 * Combines multiple methodologies and produces comprehensive reports
 */

import * as R from 'ramda';
import { v4 as uuidv4 } from 'uuid';
import {
  RCAReport,
  RCAContext,
  IncidentLog,
  RCAMethodology,
  Symptom,
  ContributingFactor,
  RootCause,
  Recommendation,
  CorrectiveAction,
  ReasoningStep
} from '../types/rca.types.js';
import { analyzeFiveWhys, detectFiveWhysBiases } from '../analyzers/five-whys.js';
import { analyzeFishbone, detectFishboneBiases } from '../analyzers/fishbone.js';
import { detectAllBiases, calculateBiasAdjustedConfidence } from './bias-detection.js';
import {
  calculateRootCauseConfidence,
  assessConfidenceQuality
} from './confidence-scoring.js';
import { asyncPipe } from './functional-utils.js';

/**
 * Extract symptoms from incident
 */
const extractSymptoms = (incident: IncidentLog): Symptom[] => {
  const symptoms: Symptom[] = [];

  // Primary symptom from incident
  symptoms.push({
    id: uuidv4(),
    description: incident.description,
    timestamp: incident.timestamp,
    severity: incident.severity,
    observedBy: 'System',
    metadata: incident.rawData
  });

  // Extract additional symptoms from description
  const symptomPatterns = [
    { pattern: /error|exception|failure/i, severity: 'high' as const },
    { pattern: /slow|timeout|delay/i, severity: 'medium' as const },
    { pattern: /warning|degraded/i, severity: 'low' as const }
  ];

  symptomPatterns.forEach(({ pattern, severity }) => {
    if (pattern.test(incident.description)) {
      symptoms.push({
        id: uuidv4(),
        description: `Observed: ${pattern.source}`,
        timestamp: incident.timestamp,
        severity,
        observedBy: 'Automated Detection'
      });
    }
  });

  return R.uniqBy(s => s.description, symptoms);
};

/**
 * Generate recommendations from root cause
 */
const generateRecommendations = (rootCause: RootCause): Recommendation[] => {
  return rootCause.preventionMeasures.map((measure, idx) => ({
    id: uuidv4(),
    description: measure,
    priority: idx === 0 ? 'high' as const : 'medium' as const,
    timeline: idx === 0 ? 'Immediate' : '1-3 months',
    impact: 'Prevents recurrence of similar incidents',
    cost: 'TBD - requires assessment'
  }));
};

/**
 * Generate corrective actions
 */
const generateCorrectiveActions = (
  rootCause: RootCause,
  factors: ContributingFactor[]
): CorrectiveAction[] => {
  const actions: CorrectiveAction[] = [];

  // Immediate action
  actions.push({
    id: uuidv4(),
    description: 'Implement immediate mitigation to prevent recurrence',
    type: 'immediate',
    status: 'planned',
    dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
  });

  // Short-term actions from prevention measures
  rootCause.preventionMeasures.slice(0, 2).forEach(measure => {
    actions.push({
      id: uuidv4(),
      description: measure,
      type: 'short_term',
      status: 'planned',
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
    });
  });

  // Long-term systemic improvements
  actions.push({
    id: uuidv4(),
    description: 'Implement systemic improvements to address root cause',
    type: 'long_term',
    status: 'planned',
    dueDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000) // 90 days
  });

  return actions;
};

/**
 * Perform hybrid analysis (combining methodologies)
 */
const performHybridAnalysis = async (
  context: RCAContext
): Promise<{
  factors: ContributingFactor[];
  rootCause: RootCause | undefined;
  reasoningTrace: ReasoningStep[];
}> => {
  // Run both analyses
  const [fiveWhysResult, fishboneResult] = await Promise.all([
    analyzeFiveWhys(context),
    analyzeFishbone(context)
  ]);

  // Combine contributing factors
  const fishboneFactors = Object.values(fishboneResult.categories).flat();
  const allFactors = R.uniqBy(f => f.description, fishboneFactors);

  // Choose best root cause or combine
  let rootCause: RootCause | undefined;

  if (fiveWhysResult.rootCause && fishboneResult.primaryCause) {
    // Compare confidence and choose better one
    const fiveWhysConfidence = fiveWhysResult.rootCause.confidence;
    const fishboneConfidence = fishboneResult.primaryCause.confidence;

    if (fiveWhysConfidence > fishboneConfidence) {
      rootCause = {
        ...fiveWhysResult.rootCause,
        contributingFactors: allFactors.map(f => f.id),
        methodology: 'hybrid'
      };
    } else {
      rootCause = {
        ...fishboneResult.primaryCause,
        methodology: 'hybrid'
      };
    }

    // Combine prevention measures
    rootCause.preventionMeasures = R.uniq([
      ...fiveWhysResult.rootCause.preventionMeasures,
      ...fishboneResult.primaryCause.preventionMeasures
    ]);
  } else {
    rootCause = fiveWhysResult.rootCause || fishboneResult.primaryCause;
  }

  return {
    factors: allFactors,
    rootCause,
    reasoningTrace: fiveWhysResult.whys
  };
};

/**
 * Main RCA analysis function
 */
export const performRCAAnalysis = async (
  incident: IncidentLog,
  methodology: RCAMethodology = 'hybrid'
): Promise<RCAReport> => {
  const context: RCAContext = {
    incident,
    methodology,
    options: {
      maxWhyDepth: 5,
      minConfidenceThreshold: 0.6,
      enableBiasDetection: true,
      includeTimeline: true,
      requireEvidence: true
    }
  };

  // Extract symptoms
  const symptoms = extractSymptoms(incident);

  // Perform analysis based on methodology
  let factors: ContributingFactor[] = [];
  let rootCause: RootCause | undefined;
  let reasoningTrace: ReasoningStep[] = [];
  let methodologyBiases = [];

  switch (methodology) {
    case 'five_whys': {
      const result = await analyzeFiveWhys(context);
      reasoningTrace = result.whys;
      rootCause = result.rootCause;
      methodologyBiases = detectFiveWhysBiases(result);
      break;
    }

    case 'fishbone': {
      const result = await analyzeFishbone(context);
      factors = Object.values(result.categories).flat();
      rootCause = result.primaryCause;
      methodologyBiases = detectFishboneBiases(result);
      break;
    }

    case 'hybrid': {
      const result = await performHybridAnalysis(context);
      factors = result.factors;
      rootCause = result.rootCause;
      reasoningTrace = result.reasoningTrace;
      break;
    }

    default: {
      // Default to hybrid
      const result = await performHybridAnalysis(context);
      factors = result.factors;
      rootCause = result.rootCause;
      reasoningTrace = result.reasoningTrace;
    }
  }

  // Create initial report
  const initialReport: RCAReport = {
    id: uuidv4(),
    incidentId: incident.id,
    timestamp: new Date(),
    methodology,
    symptoms,
    contributingFactors: factors,
    probableCauses: rootCause ? [rootCause] : [],
    rootCause,
    confidenceScore: rootCause?.confidence || 0.5,
    reasoningTrace,
    biasNotes: methodologyBiases,
    recommendations: rootCause ? generateRecommendations(rootCause) : [],
    preventiveMeasures: rootCause?.preventionMeasures || [],
    correctiveActions: rootCause ? generateCorrectiveActions(rootCause, factors) : []
  };

  // Detect all biases
  const allBiases = detectAllBiases(initialReport);
  initialReport.biasNotes = R.uniqBy(b => b.type + b.description, [
    ...initialReport.biasNotes,
    ...allBiases
  ]);

  // Adjust confidence based on biases
  if (rootCause) {
    const adjustedConfidence = calculateBiasAdjustedConfidence(
      initialReport.confidenceScore,
      initialReport.biasNotes
    );

    initialReport.confidenceScore = adjustedConfidence;

    // Update root cause confidence
    initialReport.rootCause = {
      ...rootCause,
      confidence: adjustedConfidence
    };
  }

  return initialReport;
};

/**
 * Batch analysis for multiple incidents
 */
export const performBatchRCAAnalysis = async (
  incidents: IncidentLog[],
  methodology: RCAMethodology = 'hybrid'
): Promise<RCAReport[]> => {
  // Analyze in parallel
  const reports = await Promise.all(
    incidents.map(incident => performRCAAnalysis(incident, methodology))
  );

  return reports;
};

/**
 * Compare multiple RCA reports to find patterns
 */
export interface RCAPatternAnalysis {
  commonFactors: ContributingFactor[];
  recurringRootCauses: string[];
  systemicIssues: string[];
  recommendations: Recommendation[];
}

export const analyzeRCAPatterns = (reports: RCAReport[]): RCAPatternAnalysis => {
  // Find common contributing factors
  const allFactors = reports.flatMap(r => r.contributingFactors);
  const factorGroups = R.groupBy(
    f => f.description.toLowerCase().substring(0, 30),
    allFactors
  );

  const commonFactors = Object.values(factorGroups)
    .filter(group => group.length > reports.length * 0.3)
    .map(group => group[0]);

  // Find recurring root causes
  const rootCauses = reports
    .map(r => r.rootCause?.description)
    .filter((rc): rc is string => rc !== undefined);

  const rootCauseGroups = R.groupBy(
    rc => rc.toLowerCase().substring(0, 30),
    rootCauses
  );

  const recurringRootCauses = Object.keys(rootCauseGroups)
    .filter(key => rootCauseGroups[key].length > 1);

  // Identify systemic issues
  const systemicKeywords = [
    'organizational', 'policy', 'culture', 'process',
    'systemic', 'structural', 'management'
  ];

  const systemicIssues = R.uniq(
    allFactors
      .filter(f =>
        systemicKeywords.some(kw => f.description.toLowerCase().includes(kw))
      )
      .map(f => f.description)
  );

  // Generate meta-recommendations
  const recommendations: Recommendation[] = [
    {
      id: uuidv4(),
      description: 'Address recurring root causes identified across multiple incidents',
      priority: 'critical',
      timeline: 'Immediate',
      impact: 'Prevents multiple incident types',
      cost: 'High'
    },
    {
      id: uuidv4(),
      description: 'Implement systemic improvements to organizational processes',
      priority: 'high',
      timeline: '3-6 months',
      impact: 'Long-term incident reduction',
      cost: 'Medium to High'
    }
  ];

  return {
    commonFactors,
    recurringRootCauses,
    systemicIssues,
    recommendations
  };
};
