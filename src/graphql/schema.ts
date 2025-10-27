/**
 * GraphQL Schema for RCA System
 * Apollo Server Schema Definition
 */

import { gql } from 'graphql-tag';

export const typeDefs = gql`
  scalar DateTime
  scalar JSON

  type Query {
    "Get RCA report by ID"
    rcaReport(id: ID!): RCAReport

    "Get all RCA reports"
    rcaReports(limit: Int, offset: Int): [RCAReport!]!

    "Get RCA reports for an incident"
    rcaReportsByIncident(incidentId: ID!): [RCAReport!]!

    "Get incident by ID"
    incident(id: ID!): IncidentLog

    "Get all incidents"
    incidents(limit: Int, offset: Int): [IncidentLog!]!

    "Analyze patterns across multiple incidents"
    analyzePatterns(incidentIds: [ID!]!): RCAPatternAnalysis!

    "Get available RCA methodologies"
    methodologies: [String!]!
  }

  type Mutation {
    "Create a new incident log"
    createIncident(input: IncidentInput!): IncidentLog!

    "Perform RCA analysis on an incident"
    performRCA(
      incidentId: ID!
      methodology: RCAMethodology = HYBRID
    ): RCAReport!

    "Perform batch RCA analysis"
    performBatchRCA(
      incidentIds: [ID!]!
      methodology: RCAMethodology = HYBRID
    ): [RCAReport!]!

    "Update corrective action status"
    updateCorrectiveAction(
      reportId: ID!
      actionId: ID!
      status: CorrectiveActionStatus!
      completedDate: DateTime
    ): CorrectiveAction!
  }

  enum RCAMethodology {
    FIVE_WHYS
    FISHBONE
    FAULT_TREE
    DMAIC
    PARETO
    HYBRID
  }

  enum Severity {
    LOW
    MEDIUM
    HIGH
    CRITICAL
  }

  enum BiasType {
    CONFIRMATION_BIAS
    AVAILABILITY_BIAS
    ANCHORING_BIAS
    HINDSIGHT_BIAS
    ATTRIBUTION_BIAS
    GROUPTHINK
  }

  enum FishboneCategory {
    PEOPLE
    PROCESS
    EQUIPMENT
    MATERIALS
    ENVIRONMENT
    MANAGEMENT
    MEASUREMENT
  }

  enum Priority {
    LOW
    MEDIUM
    HIGH
    CRITICAL
  }

  enum CorrectiveActionType {
    IMMEDIATE
    SHORT_TERM
    LONG_TERM
  }

  enum CorrectiveActionStatus {
    PLANNED
    IN_PROGRESS
    COMPLETED
    VERIFIED
  }

  type IncidentLog {
    id: ID!
    title: String!
    description: String!
    timestamp: DateTime!
    severity: Severity!
    system: String
    affectedUsers: Int
    businessImpact: String
    rawData: JSON
  }

  input IncidentInput {
    title: String!
    description: String!
    severity: Severity!
    system: String
    affectedUsers: Int
    businessImpact: String
    rawData: JSON
  }

  type RCAReport {
    id: ID!
    incidentId: ID!
    timestamp: DateTime!
    methodology: RCAMethodology!
    symptoms: [Symptom!]!
    timeline: Timeline
    contributingFactors: [ContributingFactor!]!
    probableCauses: [RootCause!]!
    rootCause: RootCause
    confidenceScore: Float!
    reasoningTrace: [ReasoningStep!]!
    biasNotes: [BiasNote!]!
    recommendations: [Recommendation!]!
    preventiveMeasures: [String!]!
    correctiveActions: [CorrectiveAction!]!
    metadata: RCAMetadata
  }

  type RCAMetadata {
    analyst: String
    reviewedBy: [String!]
    validatedBy: [String!]
    approvedBy: String
  }

  type Symptom {
    id: ID!
    description: String!
    timestamp: DateTime
    severity: Severity!
    observedBy: String
    metadata: JSON
  }

  type ContributingFactor {
    id: ID!
    description: String!
    category: FishboneCategory!
    confidence: Float!
    evidence: [String!]!
    relatedSymptoms: [ID!]!
  }

  type RootCause {
    id: ID!
    description: String!
    confidence: Float!
    contributingFactors: [ID!]!
    validationEvidence: [String!]!
    preventionMeasures: [String!]!
    methodology: RCAMethodology!
  }

  type ReasoningStep {
    step: Int!
    question: String!
    answer: String!
    confidence: Float!
    assumptions: [String!]!
    alternativeHypotheses: [String!]
  }

  type BiasNote {
    type: BiasType!
    description: String!
    mitigation: String!
    confidence: Float!
  }

  type Timeline {
    events: [TimelineEvent!]!
    detectedAt: DateTime
    reportedAt: DateTime
    resolvedAt: DateTime
  }

  type TimelineEvent {
    timestamp: DateTime!
    description: String!
    type: TimelineEventType!
    actors: [String!]
  }

  enum TimelineEventType {
    TRIGGER
    SYMPTOM
    DETECTION
    RESPONSE
    RESOLUTION
  }

  type Recommendation {
    id: ID!
    description: String!
    priority: Priority!
    timeline: String!
    owner: String
    cost: String
    impact: String!
  }

  type CorrectiveAction {
    id: ID!
    description: String!
    type: CorrectiveActionType!
    status: CorrectiveActionStatus!
    assignedTo: String
    dueDate: DateTime
    completedDate: DateTime
  }

  type RCAPatternAnalysis {
    commonFactors: [ContributingFactor!]!
    recurringRootCauses: [String!]!
    systemicIssues: [String!]!
    recommendations: [Recommendation!]!
  }
`;
