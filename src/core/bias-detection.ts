/**
 * Bias Detection and Mitigation
 * Identifies cognitive biases in RCA and provides mitigation strategies
 */

import * as R from 'ramda';
import {
  BiasNote,
  BiasType,
  RCAReport,
  ReasoningStep,
  ContributingFactor
} from '../types/rca.types.js';
import { mean } from './functional-utils.js';

/**
 * Comprehensive bias detection
 */
export const detectAllBiases = (report: RCAReport): BiasNote[] => {
  const biases: BiasNote[] = [];

  biases.push(...detectConfirmationBias(report));
  biases.push(...detectAvailabilityBias(report));
  biases.push(...detectAnchoringBias(report));
  biases.push(...detectHindsightBias(report));
  biases.push(...detectAttributionBias(report));
  biases.push(...detectGroupthink(report));

  return R.uniqBy(b => b.type + b.description, biases);
};

/**
 * Detect confirmation bias
 */
const detectConfirmationBias = (report: RCAReport): BiasNote[] => {
  const biases: BiasNote[] = [];

  // Check for lack of alternative hypotheses
  const stepsWithAlternatives = report.reasoningTrace.filter(
    step => step.alternativeHypotheses && step.alternativeHypotheses.length > 0
  );

  if (stepsWithAlternatives.length < report.reasoningTrace.length * 0.3) {
    biases.push({
      type: 'confirmation_bias',
      description: 'Limited exploration of alternative hypotheses',
      mitigation: 'Actively seek and evaluate alternative explanations',
      confidence: 0.75
    });
  }

  // Check for selective evidence
  const avgEvidencePerFactor = mean(
    report.contributingFactors.map(f => f.evidence.length)
  );

  if (avgEvidencePerFactor < 2) {
    biases.push({
      type: 'confirmation_bias',
      description: 'Potentially selective evidence gathering',
      mitigation: 'Systematically collect both supporting and contradicting evidence',
      confidence: 0.65
    });
  }

  return biases;
};

/**
 * Detect availability bias
 */
const detectAvailabilityBias = (report: RCAReport): BiasNote[] => {
  const biases: BiasNote[] = [];

  // Check for over-reliance on recent/memorable events
  const recentIndicators = report.reasoningTrace.filter(step =>
    /recent|just happened|latest|current/i.test(step.answer)
  );

  if (recentIndicators.length > report.reasoningTrace.length * 0.4) {
    biases.push({
      type: 'availability_bias',
      description: 'Over-emphasis on recent or memorable events',
      mitigation: 'Consider historical data and statistical base rates',
      confidence: 0.7
    });
  }

  // Check for limited data sources
  const uniqueSources = new Set(
    report.contributingFactors.flatMap(f => f.evidence)
  );

  if (uniqueSources.size < 5) {
    biases.push({
      type: 'availability_bias',
      description: 'Limited diversity in information sources',
      mitigation: 'Expand data collection to include diverse sources',
      confidence: 0.6
    });
  }

  return biases;
};

/**
 * Detect anchoring bias
 */
const detectAnchoringBias = (report: RCAReport): BiasNote[] => {
  const biases: BiasNote[] = [];

  // Check if first hypothesis dominates
  if (report.reasoningTrace.length > 0) {
    const firstAnswer = report.reasoningTrace[0].answer.toLowerCase();
    const similarFollowup = report.reasoningTrace.slice(1).filter(step =>
      step.answer.toLowerCase().includes(firstAnswer.substring(0, 30))
    );

    if (similarFollowup.length > report.reasoningTrace.length * 0.5) {
      biases.push({
        type: 'anchoring_bias',
        description: 'Analysis may be anchored to initial hypothesis',
        mitigation: 'Challenge initial assumptions and explore independent paths',
        confidence: 0.68
      });
    }
  }

  // Check confidence distribution
  const confidences = report.reasoningTrace.map(s => s.confidence);
  if (confidences.length > 2) {
    const firstConfidence = confidences[0];
    const avgOthers = mean(confidences.slice(1));

    if (Math.abs(firstConfidence - avgOthers) > 0.3) {
      biases.push({
        type: 'anchoring_bias',
        description: 'Confidence levels may be anchored to initial assessment',
        mitigation: 'Reassess confidence levels independently for each step',
        confidence: 0.6
      });
    }
  }

  return biases;
};

/**
 * Detect hindsight bias
 */
const detectHindsightBias = (report: RCAReport): BiasNote[] => {
  const biases: BiasNote[] = [];

  // Check for "should have known" language
  const hindsightPatterns = [
    /should have|could have easily|obvious|clearly|simple/gi,
    /anyone would|everyone knows|common knowledge/gi,
    /predictable|foreseeable|expected/gi
  ];

  const hindsightCount = hindsightPatterns.reduce((count, pattern) => {
    return count + report.reasoningTrace.filter(step =>
      pattern.test(step.answer) || pattern.test(step.question)
    ).length;
  }, 0);

  if (hindsightCount > 2) {
    biases.push({
      type: 'hindsight_bias',
      description: 'Language suggests hindsight bias in analysis',
      mitigation: 'Focus on information available at the time of the incident',
      confidence: 0.72
    });
  }

  // Check for lack of uncertainty acknowledgment
  const uncertaintyAcknowledged = report.reasoningTrace.some(step =>
    step.assumptions && step.assumptions.length > 0
  );

  if (!uncertaintyAcknowledged && report.confidenceScore > 0.8) {
    biases.push({
      type: 'hindsight_bias',
      description: 'High confidence without acknowledging uncertainty',
      mitigation: 'Explicitly document what was unknown at decision points',
      confidence: 0.65
    });
  }

  return biases;
};

/**
 * Detect attribution bias
 */
const detectAttributionBias = (report: RCAReport): BiasNote[] => {
  const biases: BiasNote[] = [];

  // Count people vs system factors
  const peopleFactors = report.contributingFactors.filter(f =>
    f.category === 'people' || /human|user|operator|person/i.test(f.description)
  );

  const systemFactors = report.contributingFactors.filter(f =>
    f.category === 'process' || f.category === 'equipment' || f.category === 'environment'
  );

  const totalFactors = report.contributingFactors.length;

  if (totalFactors > 0 && peopleFactors.length / totalFactors > 0.6) {
    biases.push({
      type: 'attribution_bias',
      description: 'Over-attribution to human factors vs systemic issues',
      mitigation: 'Examine systemic and environmental contributors more thoroughly',
      confidence: 0.75
    });
  }

  // Check for external attribution in high-severity incidents
  if (report.symptoms.some(s => s.severity === 'critical')) {
    const externalFactors = report.contributingFactors.filter(f =>
      /external|third-party|vendor|outside/i.test(f.description)
    );

    if (externalFactors.length > totalFactors * 0.5) {
      biases.push({
        type: 'attribution_bias',
        description: 'Potential defensive attribution to external factors',
        mitigation: 'Examine internal process and design decisions',
        confidence: 0.65
      });
    }
  }

  return biases;
};

/**
 * Detect groupthink
 */
const detectGroupthink = (report: RCAReport): BiasNote[] => {
  const biases: BiasNote[] = [];

  // Check for lack of dissent or alternatives
  const hasAlternatives = report.reasoningTrace.some(step =>
    step.alternativeHypotheses && step.alternativeHypotheses.length > 0
  );

  const hasAssumptions = report.reasoningTrace.some(step =>
    step.assumptions && step.assumptions.length > 0
  );

  if (!hasAlternatives && !hasAssumptions && report.contributingFactors.length > 0) {
    biases.push({
      type: 'groupthink',
      description: 'Lack of critical evaluation may indicate groupthink',
      mitigation: 'Encourage independent analysis and devil\'s advocate perspectives',
      confidence: 0.6
    });
  }

  // Check for uniform confidence levels
  const confidences = [
    ...report.reasoningTrace.map(s => s.confidence),
    ...report.contributingFactors.map(f => f.confidence)
  ];

  if (confidences.length > 3) {
    const avgConfidence = mean(confidences);
    const allSimilar = confidences.every(c => Math.abs(c - avgConfidence) < 0.15);

    if (allSimilar) {
      biases.push({
        type: 'groupthink',
        description: 'Uniform confidence levels suggest lack of critical debate',
        mitigation: 'Ensure diverse perspectives and independent assessments',
        confidence: 0.68
      });
    }
  }

  return biases;
};

/**
 * Generate bias mitigation strategies
 */
export const generateMitigationStrategies = (biases: BiasNote[]): string[] => {
  const strategies: string[] = [];

  // Group biases by type
  const biasGroups = R.groupBy(b => b.type, biases);

  // General strategies
  strategies.push('Conduct analysis with diverse team perspectives');
  strategies.push('Use structured methodologies to reduce subjectivity');

  // Bias-specific strategies
  Object.entries(biasGroups).forEach(([type, notes]) => {
    switch (type as BiasType) {
      case 'confirmation_bias':
        strategies.push('Actively seek disconfirming evidence');
        strategies.push('Assign someone to challenge assumptions');
        break;
      case 'availability_bias':
        strategies.push('Use statistical data and historical trends');
        strategies.push('Systematically review all available data sources');
        break;
      case 'anchoring_bias':
        strategies.push('Generate multiple independent hypotheses');
        strategies.push('Reassess initial assumptions periodically');
        break;
      case 'hindsight_bias':
        strategies.push('Document what was known at each decision point');
        strategies.push('Review from perspective of information available then');
        break;
      case 'attribution_bias':
        strategies.push('Examine both human and systemic factors equally');
        strategies.push('Use fishbone diagram to ensure comprehensive coverage');
        break;
      case 'groupthink':
        strategies.push('Encourage dissent and alternative viewpoints');
        strategies.push('Conduct individual analysis before group discussion');
        break;
    }
  });

  return R.uniq(strategies);
};

/**
 * Calculate bias-adjusted confidence
 */
export const calculateBiasAdjustedConfidence = (
  originalConfidence: number,
  biases: BiasNote[]
): number => {
  if (biases.length === 0) return originalConfidence;

  // Each significant bias reduces confidence
  const biasImpact = biases.reduce((impact, bias) => {
    if (bias.confidence > 0.65) {
      return impact + 0.1; // High-confidence bias detection reduces by 10%
    } else if (bias.confidence > 0.5) {
      return impact + 0.05; // Moderate bias detection reduces by 5%
    }
    return impact;
  }, 0);

  const adjusted = originalConfidence - Math.min(biasImpact, 0.3); // Cap reduction at 30%

  return Math.max(0.1, Math.min(adjusted, 1)); // Keep in valid range
};
