/**
 * Confidence Scoring and Bayesian Analysis
 * Implements sophisticated confidence calculation with evidence-based updates
 */

import * as R from 'ramda';
import {
  ConfidenceScore,
  RootCause,
  ContributingFactor,
  ReasoningStep,
  BiasNote
} from '../types/rca.types.js';
import {
  normalizeConfidence,
  bayesianConfidence,
  mean,
  standardDeviation
} from '../core/functional-utils.js';

/**
 * Evidence strength categories
 */
export enum EvidenceStrength {
  WEAK = 0.3,
  MODERATE = 0.6,
  STRONG = 0.8,
  CONCLUSIVE = 0.95
}

/**
 * Calculate confidence with multiple evidence sources
 */
export const calculateMultiSourceConfidence = (
  evidenceSources: Array<{
    strength: EvidenceStrength;
    reliability: number; // 0-1
  }>
): ConfidenceScore => {
  if (evidenceSources.length === 0) return 0.1;

  // Weighted average based on strength and reliability
  const weights = evidenceSources.map(e => e.strength * e.reliability);
  const values = evidenceSources.map(e => e.reliability);

  const totalWeight = R.sum(weights);
  if (totalWeight === 0) return 0.1;

  const weightedSum = R.zipWith(R.multiply, values, weights).reduce(R.add, 0);
  return normalizeConfidence(weightedSum / totalWeight);
};

/**
 * Update confidence using Bayesian inference
 */
export const updateConfidenceBayesian = (
  priorConfidence: ConfidenceScore,
  newEvidence: {
    supports: boolean;
    strength: EvidenceStrength;
  }[]
): ConfidenceScore => {
  let posterior = priorConfidence;

  newEvidence.forEach(evidence => {
    // Calculate likelihood ratio
    const likelihoodRatio = evidence.supports
      ? evidence.strength / (1 - evidence.strength)
      : (1 - evidence.strength) / evidence.strength;

    // Update using odds form of Bayes theorem
    const priorOdds = posterior / (1 - posterior);
    const posteriorOdds = priorOdds * likelihoodRatio;
    posterior = posteriorOdds / (1 + posteriorOdds);
  });

  return normalizeConfidence(posterior);
};

/**
 * Calculate confidence with decay over reasoning chain
 */
export const calculateChainConfidence = (
  steps: ReasoningStep[],
  decayRate: number = 0.9
): ConfidenceScore => {
  if (steps.length === 0) return 0;

  // Each step reduces confidence
  const confidences = steps.map((step, idx) =>
    step.confidence * Math.pow(decayRate, idx)
  );

  // Multiply confidences (chain rule)
  const chainConfidence = confidences.reduce((acc, c) => acc * c, 1);

  return normalizeConfidence(chainConfidence);
};

/**
 * Calculate confidence interval
 */
export const calculateConfidenceInterval = (
  samples: ConfidenceScore[],
  confidenceLevel: number = 0.95
): { lower: number; upper: number; mean: number } => {
  if (samples.length === 0) {
    return { lower: 0, upper: 0, mean: 0 };
  }

  const sampleMean = mean(samples);
  const stdDev = standardDeviation(samples);

  // Z-score for confidence level (approximation)
  const zScore = confidenceLevel === 0.95 ? 1.96 : 2.576;

  const marginOfError = zScore * (stdDev / Math.sqrt(samples.length));

  return {
    lower: normalizeConfidence(sampleMean - marginOfError),
    upper: normalizeConfidence(sampleMean + marginOfError),
    mean: sampleMean
  };
};

/**
 * Calculate confidence for a root cause
 */
export const calculateRootCauseConfidence = (
  rootCause: RootCause,
  contributingFactors: ContributingFactor[]
): ConfidenceScore => {
  // Gather evidence strength
  const evidenceCount = rootCause.validationEvidence.length;
  const evidenceStrength = evidenceCount > 5
    ? EvidenceStrength.STRONG
    : evidenceCount > 2
    ? EvidenceStrength.MODERATE
    : EvidenceStrength.WEAK;

  // Factor in contributing factors confidence
  const factorIds = new Set(rootCause.contributingFactors);
  const relevantFactors = contributingFactors.filter(f => factorIds.has(f.id));
  const avgFactorConfidence = relevantFactors.length > 0
    ? mean(relevantFactors.map(f => f.confidence))
    : 0.5;

  // Combine with Bayesian update
  const baseConfidence = rootCause.confidence;
  const evidence = [
    { supports: true, strength: evidenceStrength },
    { supports: true, strength: avgFactorConfidence as EvidenceStrength }
  ];

  return updateConfidenceBayesian(baseConfidence, evidence);
};

/**
 * Assess confidence quality with metadata
 */
export interface ConfidenceAssessment {
  score: ConfidenceScore;
  quality: 'very_low' | 'low' | 'moderate' | 'high' | 'very_high';
  factors: {
    evidenceStrength: number;
    methodologyRigor: number;
    dataQuality: number;
    expertValidation: number;
  };
  recommendations: string[];
}

export const assessConfidenceQuality = (
  confidence: ConfidenceScore,
  evidenceCount: number,
  hasExpertReview: boolean,
  methodology: string
): ConfidenceAssessment => {
  // Calculate quality factors
  const evidenceStrength = Math.min(evidenceCount / 10, 1);

  const methodologyScores: Record<string, number> = {
    five_whys: 0.7,
    fishbone: 0.8,
    fault_tree: 0.9,
    dmaic: 0.85,
    hybrid: 0.9
  };
  const methodologyRigor = methodologyScores[methodology] || 0.6;

  const dataQuality = confidence; // Proxy from confidence
  const expertValidation = hasExpertReview ? 0.9 : 0.5;

  const avgFactor = mean([evidenceStrength, methodologyRigor, dataQuality, expertValidation]);

  // Determine quality level
  let quality: ConfidenceAssessment['quality'];
  if (avgFactor >= 0.8) quality = 'very_high';
  else if (avgFactor >= 0.65) quality = 'high';
  else if (avgFactor >= 0.5) quality = 'moderate';
  else if (avgFactor >= 0.35) quality = 'low';
  else quality = 'very_low';

  // Generate recommendations
  const recommendations: string[] = [];
  if (evidenceStrength < 0.6) {
    recommendations.push('Gather additional evidence to support conclusions');
  }
  if (!hasExpertReview) {
    recommendations.push('Obtain expert review and validation');
  }
  if (methodologyRigor < 0.7) {
    recommendations.push('Consider using more rigorous RCA methodologies');
  }
  if (confidence < 0.6) {
    recommendations.push('Increase data quality and analysis depth');
  }

  return {
    score: confidence,
    quality,
    factors: {
      evidenceStrength,
      methodologyRigor,
      dataQuality,
      expertValidation
    },
    recommendations
  };
};

/**
 * Monte Carlo simulation for confidence estimation
 */
export const monteCarloConfidence = (
  trials: number,
  simulator: () => ConfidenceScore
): ConfidenceAssessment => {
  const samples: ConfidenceScore[] = [];

  for (let i = 0; i < trials; i++) {
    samples.push(simulator());
  }

  const interval = calculateConfidenceInterval(samples);

  return {
    score: interval.mean,
    quality: interval.upper - interval.lower < 0.2 ? 'high' : 'moderate',
    factors: {
      evidenceStrength: interval.mean,
      methodologyRigor: 1 - (interval.upper - interval.lower),
      dataQuality: interval.mean,
      expertValidation: 0.5
    },
    recommendations: [
      `Confidence interval: [${interval.lower.toFixed(2)}, ${interval.upper.toFixed(2)}]`,
      'Based on Monte Carlo simulation with ' + trials + ' trials'
    ]
  };
};
