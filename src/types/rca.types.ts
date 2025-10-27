/**
 * Core RCA Types - Functional Programming Approach
 * Based on industry best practices: 5 Whys, Fishbone, DMAIC
 */

export type ConfidenceScore = number; // 0-1 range

export type BiasType =
  | 'confirmation_bias'
  | 'availability_bias'
  | 'anchoring_bias'
  | 'hindsight_bias'
  | 'attribution_bias'
  | 'groupthink';

export interface BiasNote {
  type: BiasType;
  description: string;
  mitigation: string;
  confidence: ConfidenceScore;
}

export interface Symptom {
  id: string;
  description: string;
  timestamp?: Date;
  severity: 'low' | 'medium' | 'high' | 'critical';
  observedBy?: string;
  metadata?: Record<string, unknown>;
}

export interface ContributingFactor {
  id: string;
  description: string;
  category: FishboneCategory;
  confidence: ConfidenceScore;
  evidence: string[];
  relatedSymptoms: string[]; // symptom IDs
}

export interface RootCause {
  id: string;
  description: string;
  confidence: ConfidenceScore;
  contributingFactors: string[]; // factor IDs
  validationEvidence: string[];
  preventionMeasures: string[];
  methodology: RCAMethodology;
}

export interface ReasoningStep {
  step: number;
  question: string;
  answer: string;
  confidence: ConfidenceScore;
  assumptions: string[];
  alternativeHypotheses?: string[];
}

export interface Timeline {
  events: TimelineEvent[];
  detectedAt?: Date;
  reportedAt?: Date;
  resolvedAt?: Date;
}

export interface TimelineEvent {
  timestamp: Date;
  description: string;
  type: 'trigger' | 'symptom' | 'detection' | 'response' | 'resolution';
  actors?: string[];
}

export type RCAMethodology =
  | 'five_whys'
  | 'fishbone'
  | 'fault_tree'
  | 'dmaic'
  | 'pareto'
  | 'hybrid';

export type FishboneCategory =
  | 'people'
  | 'process'
  | 'equipment'
  | 'materials'
  | 'environment'
  | 'management'
  | 'measurement';

export interface FishboneAnalysis {
  problem: string;
  categories: Record<FishboneCategory, ContributingFactor[]>;
  primaryCause?: RootCause;
}

export interface FiveWhysAnalysis {
  problem: string;
  whys: ReasoningStep[];
  rootCause?: RootCause;
}

export interface IncidentLog {
  id: string;
  title: string;
  description: string;
  timestamp: Date;
  severity: 'low' | 'medium' | 'high' | 'critical';
  system?: string;
  affectedUsers?: number;
  businessImpact?: string;
  rawData?: Record<string, unknown>;
}

export interface RCAReport {
  id: string;
  incidentId: string;
  timestamp: Date;
  methodology: RCAMethodology;
  symptoms: Symptom[];
  timeline?: Timeline;
  contributingFactors: ContributingFactor[];
  probableCauses: RootCause[];
  rootCause?: RootCause;
  confidenceScore: ConfidenceScore;
  reasoningTrace: ReasoningStep[];
  biasNotes: BiasNote[];
  recommendations: Recommendation[];
  preventiveMeasures: string[];
  correctiveActions: CorrectiveAction[];
  metadata?: {
    analyst?: string;
    reviewedBy?: string[];
    validatedBy?: string[];
    approvedBy?: string;
  };
}

export interface Recommendation {
  id: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  timeline: string;
  owner?: string;
  cost?: string;
  impact: string;
}

export interface CorrectiveAction {
  id: string;
  description: string;
  type: 'immediate' | 'short_term' | 'long_term';
  status: 'planned' | 'in_progress' | 'completed' | 'verified';
  assignedTo?: string;
  dueDate?: Date;
  completedDate?: Date;
}

// Functional types for composition
export interface RCAContext {
  incident: IncidentLog;
  methodology: RCAMethodology;
  options?: RCAOptions;
}

export interface RCAOptions {
  maxWhyDepth?: number;
  minConfidenceThreshold?: number;
  enableBiasDetection?: boolean;
  includeTimeline?: boolean;
  requireEvidence?: boolean;
}

export type RCAAnalyzer<T> = (context: RCAContext) => Promise<T>;
export type RCATransform<A, B> = (input: A) => B;
export type RCAPredicate<T> = (input: T) => boolean;
