/**
 * 5 Whys Analysis Implementation
 * Based on Toyota's Lean Manufacturing methodology
 * Functional programming approach
 */

import * as R from 'ramda';
import {
  FiveWhysAnalysis,
  ReasoningStep,
  RootCause,
  RCAContext,
  IncidentLog,
  BiasNote
} from '../types/rca.types.js';
import { normalizeConfidence, bayesianConfidence } from '../core/functional-utils.js';
import { v4 as uuidv4 } from 'uuid';

const DEFAULT_MAX_DEPTH = 5;
const CONFIDENCE_DECAY_RATE = 0.85; // Each "why" reduces confidence

/**
 * Pure function to generate a why question
 */
const generateWhyQuestion = (depth: number, previousAnswer: string): string => {
  const templates = [
    `Why did ${previousAnswer.toLowerCase()} occur?`,
    `What caused ${previousAnswer.toLowerCase()}?`,
    `Why did this happen: ${previousAnswer}?`,
    `What is the underlying cause of ${previousAnswer.toLowerCase()}?`,
    `Why was ${previousAnswer.toLowerCase()} possible?`
  ];
  return templates[depth % templates.length];
};

/**
 * Analyze a single "why" step
 */
const analyzeWhyStep = (
  step: number,
  previousAnswer: string,
  context: RCAContext,
  evidence: string[]
): ReasoningStep => {
  // Calculate confidence based on evidence and step depth
  const baseConfidence = 0.9;
  const depthPenalty = Math.pow(CONFIDENCE_DECAY_RATE, step - 1);
  const evidenceBoost = Math.min(evidence.length * 0.1, 0.3);

  const confidence = normalizeConfidence(
    baseConfidence * depthPenalty + evidenceBoost
  );

  // Generate question
  const question = step === 1
    ? `Why did the incident occur?`
    : generateWhyQuestion(step, previousAnswer);

  // For demonstration, we'll create a structured answer
  // In a real system, this would use NLP or manual input
  const answer = inferAnswer(step, previousAnswer, context);

  // Identify assumptions made
  const assumptions = identifyAssumptions(answer, evidence);

  // Generate alternative hypotheses
  const alternativeHypotheses = generateAlternatives(answer, context);

  return {
    step,
    question,
    answer,
    confidence,
    assumptions,
    alternativeHypotheses
  };
};

/**
 * Infer an answer based on context (simplified for demonstration)
 */
const inferAnswer = (
  step: number,
  previousAnswer: string,
  context: RCAContext
): string => {
  // In a real implementation, this would use ML/NLP or structured data
  // For now, we'll create a structured response based on common patterns

  const patterns: Record<number, (ctx: RCAContext) => string> = {
    1: (ctx) => ctx.incident.description,
    2: (ctx) => `The system lacked proper ${ctx.incident.system || 'component'} validation`,
    3: (ctx) => `Monitoring and alerting mechanisms were insufficient`,
    4: (ctx) => `Process documentation and testing procedures were inadequate`,
    5: (ctx) => `Organizational practices did not prioritize preventive measures`
  };

  return patterns[step]?.(context) || `Root systemic issue related to: ${previousAnswer}`;
};

/**
 * Identify assumptions in reasoning
 */
const identifyAssumptions = (answer: string, evidence: string[]): string[] => {
  const assumptions: string[] = [];

  // Check for lack of evidence
  if (evidence.length < 2) {
    assumptions.push('Limited evidence available for this conclusion');
  }

  // Pattern matching for assumption indicators
  const assumptionIndicators = [
    { pattern: /probably|likely|possibly|might|could/i, note: 'Contains uncertainty language' },
    { pattern: /always|never|all|none|everyone/i, note: 'Contains absolute statements' },
    { pattern: /usually|typically|often|sometimes/i, note: 'Based on general patterns' }
  ];

  assumptionIndicators.forEach(({ pattern, note }) => {
    if (pattern.test(answer)) {
      assumptions.push(note);
    }
  });

  return assumptions;
};

/**
 * Generate alternative hypotheses
 */
const generateAlternatives = (
  answer: string,
  context: RCAContext
): string[] => {
  // In practice, this would use historical data and pattern matching
  const alternatives: string[] = [];

  // Common alternative causes
  if (context.incident.severity === 'critical') {
    alternatives.push('Multiple concurrent failures cascading');
    alternatives.push('External environmental factors');
  }

  alternatives.push('Human error or miscommunication');
  alternatives.push('Systemic design limitation');

  return alternatives.filter(alt => !answer.toLowerCase().includes(alt.toLowerCase()));
};

/**
 * Determine if we've reached the root cause
 */
const isRootCause = (step: number, answer: string, maxDepth: number): boolean => {
  // Root cause indicators
  const rootIndicators = [
    /organizational|policy|culture|practice/i,
    /lack of|absence of|insufficient|inadequate/i,
    /systemic|structural|fundamental/i
  ];

  const hasRootIndicator = rootIndicators.some(pattern => pattern.test(answer));
  const reachedMaxDepth = step >= maxDepth;

  return hasRootIndicator || reachedMaxDepth;
};

/**
 * Create root cause from final step
 */
const createRootCause = (
  finalStep: ReasoningStep,
  allSteps: ReasoningStep[],
  context: RCAContext
): RootCause => {
  // Calculate overall confidence
  const stepConfidences = allSteps.map(s => s.confidence);
  const overallConfidence = normalizeConfidence(
    stepConfidences.reduce((acc, c) => acc * c, 1)
  );

  // Extract evidence from all steps
  const validationEvidence = allSteps.map(s => s.answer);

  // Generate prevention measures
  const preventionMeasures = generatePreventionMeasures(finalStep, context);

  return {
    id: uuidv4(),
    description: finalStep.answer,
    confidence: overallConfidence,
    contributingFactors: [],
    validationEvidence,
    preventionMeasures,
    methodology: 'five_whys'
  };
};

/**
 * Generate prevention measures based on root cause
 */
const generatePreventionMeasures = (
  finalStep: ReasoningStep,
  context: RCAContext
): string[] => {
  const measures: string[] = [];

  // Pattern-based prevention suggestions
  const preventionPatterns = [
    {
      pattern: /monitoring|alerting/i,
      measure: 'Implement comprehensive monitoring and alerting systems'
    },
    {
      pattern: /documentation|process/i,
      measure: 'Create and maintain detailed process documentation'
    },
    {
      pattern: /testing|validation/i,
      measure: 'Establish rigorous testing and validation procedures'
    },
    {
      pattern: /training|knowledge/i,
      measure: 'Provide regular training and knowledge sharing sessions'
    },
    {
      pattern: /organizational|culture/i,
      measure: 'Foster a culture of continuous improvement and learning'
    }
  ];

  preventionPatterns.forEach(({ pattern, measure }) => {
    if (pattern.test(finalStep.answer)) {
      measures.push(measure);
    }
  });

  // Always add review measure
  measures.push('Conduct regular reviews and audits of this process');

  return measures;
};

/**
 * Main 5 Whys analysis function
 */
export const analyzeFiveWhys = async (
  context: RCAContext
): Promise<FiveWhysAnalysis> => {
  const maxDepth = context.options?.maxWhyDepth || DEFAULT_MAX_DEPTH;
  const whys: ReasoningStep[] = [];

  let currentAnswer = context.incident.description;
  let step = 1;
  let foundRoot = false;

  // Iterate through whys
  while (step <= maxDepth && !foundRoot) {
    // Simulate gathering evidence (in practice, from logs/data)
    const evidence = [`Evidence for step ${step}`, `Supporting data point ${step}`];

    const whyStep = analyzeWhyStep(step, currentAnswer, context, evidence);
    whys.push(whyStep);

    currentAnswer = whyStep.answer;
    foundRoot = isRootCause(step, whyStep.answer, maxDepth);
    step++;
  }

  // Create root cause from final step
  const rootCause = whys.length > 0
    ? createRootCause(whys[whys.length - 1], whys, context)
    : undefined;

  return {
    problem: context.incident.description,
    whys,
    rootCause
  };
};

/**
 * Detect biases in 5 Whys analysis
 */
export const detectFiveWhysBiases = (analysis: FiveWhysAnalysis): BiasNote[] => {
  const biases: BiasNote[] = [];

  // Check for confirmation bias
  const repeatedConcepts = analysis.whys
    .map(w => w.answer.toLowerCase())
    .filter((answer, idx, arr) =>
      arr.slice(0, idx).some(prev => prev.includes(answer.substring(0, 20)))
    );

  if (repeatedConcepts.length > 0) {
    biases.push({
      type: 'confirmation_bias',
      description: 'Repeated similar concepts may indicate confirmation bias',
      mitigation: 'Seek diverse perspectives and challenge assumptions',
      confidence: 0.7
    });
  }

  // Check for hindsight bias
  const hindsightIndicators = analysis.whys.filter(w =>
    /obvious|clear|should have|could have easily/i.test(w.answer)
  );

  if (hindsightIndicators.length > 1) {
    biases.push({
      type: 'hindsight_bias',
      description: 'Analysis may be affected by hindsight bias',
      mitigation: 'Consider information available at the time of the incident',
      confidence: 0.65
    });
  }

  // Check for availability bias
  const assumptions = analysis.whys.flatMap(w => w.assumptions || []);
  if (assumptions.length > analysis.whys.length * 2) {
    biases.push({
      type: 'availability_bias',
      description: 'High number of assumptions may indicate availability bias',
      mitigation: 'Gather more objective data and evidence',
      confidence: 0.6
    });
  }

  return biases;
};
