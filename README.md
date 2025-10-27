# RCA Analysis System

A comprehensive **Root Cause Analysis (RCA)** system built with functional programming principles, Apollo GraphQL, and industry best practices. This system implements multiple RCA methodologies including 5 Whys, Fishbone (Ishikawa) diagrams, and hybrid approaches with built-in bias detection and confidence scoring.

## Features

### Core Capabilities
- **Multiple RCA Methodologies**: 5 Whys, Fishbone, DMAIC, Fault Tree, Pareto, and Hybrid analysis
- **Functional Programming**: Built with pure functions, immutability, and composition using fp-ts and Ramda
- **Bias Detection**: Identifies and mitigates cognitive biases (confirmation, availability, anchoring, hindsight, attribution, groupthink)
- **Confidence Scoring**: Bayesian inference and Monte Carlo simulation for confidence assessment
- **GraphQL API**: Apollo Server with comprehensive schema for all RCA operations
- **Pattern Analysis**: Cross-incident analysis to identify systemic issues

### Analysis Features
- Symptom extraction and categorization
- Contributing factor identification
- Timeline reconstruction
- Evidence-based validation
- Automated recommendation generation
- Corrective action tracking
- Prevention measure planning

## Architecture

```
src/
├── types/              # TypeScript type definitions
│   └── rca.types.ts   # Core RCA types
├── core/              # Core functional utilities
│   ├── functional-utils.ts    # FP utilities (Maybe, Either, pipe, compose)
│   ├── confidence-scoring.ts  # Bayesian confidence calculation
│   ├── bias-detection.ts      # Cognitive bias detection
│   └── rca-orchestrator.ts    # Main analysis orchestrator
├── analyzers/         # RCA methodology implementations
│   ├── five-whys.ts   # 5 Whys analysis
│   └── fishbone.ts    # Fishbone/Ishikawa diagram
├── graphql/           # GraphQL API
│   ├── schema.ts      # GraphQL schema definitions
│   └── resolvers.ts   # Query and mutation resolvers
├── templates/         # Analysis templates
│   └── rca-templates.ts  # Industry-standard templates
└── server.ts          # Apollo Server entry point
```

## Installation

```bash
# Install dependencies
npm install

# Development mode with hot reload
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run tests
npm test
```

## Quick Start

### 1. Start the Server

```bash
npm run dev
```

The server will start at http://localhost:4000 with Apollo Studio available for testing.

### 2. Sample Data

The system automatically seeds sample incidents on startup:
- Database Connection Timeout (Critical)
- API Rate Limit Exceeded (High)
- Memory Leak in Background Worker (Medium)

### 3. Example Queries

#### Get All Incidents
```graphql
query {
  incidents {
    id
    title
    description
    severity
    timestamp
  }
}
```

#### Perform RCA Analysis
```graphql
mutation {
  performRCA(
    incidentId: "YOUR_INCIDENT_ID"
    methodology: HYBRID
  ) {
    id
    confidenceScore
    methodology
    rootCause {
      description
      confidence
      preventionMeasures
    }
    biasNotes {
      type
      description
      mitigation
    }
    recommendations {
      description
      priority
      impact
    }
  }
}
```

#### Analyze Patterns Across Incidents
```graphql
query {
  analyzePatterns(incidentIds: ["id1", "id2", "id3"]) {
    commonFactors {
      description
      category
      confidence
    }
    recurringRootCauses
    systemicIssues
    recommendations {
      description
      priority
    }
  }
}
```

## RCA Methodologies

### 5 Whys
Iterative interrogative technique to explore cause-and-effect relationships. Ask "why" repeatedly (typically 5 times) until reaching the root cause.

**Best for**: Simple, linear causality chains
**Strengths**: Easy to understand, quick to apply
**Limitations**: May oversimplify complex issues

### Fishbone (Ishikawa) Diagram
Categorizes potential causes into: People, Process, Equipment, Materials, Environment, Management, and Measurement.

**Best for**: Complex problems with multiple contributing factors
**Strengths**: Comprehensive, systematic
**Limitations**: Can be time-consuming

### Hybrid Approach
Combines multiple methodologies for thorough analysis with cross-validation.

**Best for**: Critical incidents requiring high confidence
**Strengths**: Most comprehensive, validates findings
**Limitations**: More time and resources required

## Functional Programming Concepts

### Pure Functions
All analysis functions are pure - same input always produces same output, no side effects.

```typescript
// Example: Pure confidence calculation
const calculateConfidence = (evidence: Evidence[]): ConfidenceScore => {
  // Deterministic, no side effects
  return normalizeConfidence(
    evidence.reduce((sum, e) => sum + e.weight, 0) / evidence.length
  );
};
```

### Monads
Uses Maybe and Either monads for safe null handling and error management.

```typescript
// Maybe monad example
const getRootCause = (report: RCAReport): Maybe<RootCause> =>
  report.rootCause ? some(report.rootCause) : none;

// Either monad for error handling
const validateIncident = (incident: IncidentLog): Either<Error, IncidentLog> =>
  incident.description.length > 0
    ? right(incident)
    : left(new Error('Description required'));
```

### Function Composition
Compose small functions into larger operations.

```typescript
const analyzeIncident = pipe(
  extractSymptoms,
  identifyFactors,
  determineRootCause,
  generateRecommendations
);
```

## Bias Detection

The system automatically detects six types of cognitive biases:

1. **Confirmation Bias**: Seeking only supporting evidence
2. **Availability Bias**: Over-relying on recent/memorable events
3. **Anchoring Bias**: Over-weighting initial hypotheses
4. **Hindsight Bias**: "Should have known" thinking
5. **Attribution Bias**: Over-attributing to human vs systemic factors
6. **Groupthink**: Lack of critical evaluation

Each bias includes:
- Detection confidence
- Description
- Mitigation strategy

## Confidence Scoring

### Bayesian Inference
Updates confidence as new evidence emerges:

```typescript
const posterior = updateConfidenceBayesian(
  priorConfidence,
  newEvidence
);
```

### Multi-Source Confidence
Combines evidence from multiple sources with reliability weighting:

```typescript
const confidence = calculateMultiSourceConfidence([
  { strength: EvidenceStrength.STRONG, reliability: 0.9 },
  { strength: EvidenceStrength.MODERATE, reliability: 0.7 }
]);
```

### Confidence Intervals
Provides statistical confidence bounds using Monte Carlo simulation.

## Templates

Industry-standard templates included:
- **5 Whys Template**: Toyota Lean Manufacturing approach
- **Fishbone Template**: Comprehensive categorization
- **DMAIC Template**: Six Sigma methodology
- **Hybrid Template**: Combined best practices

Each template includes:
- Required and optional fields
- Guidance for each section
- Quality checklist
- Best practices

## API Reference

### Queries
- `rcaReport(id)`: Get RCA report by ID
- `rcaReports(limit, offset)`: List all reports
- `rcaReportsByIncident(incidentId)`: Reports for specific incident
- `incident(id)`: Get incident by ID
- `incidents(limit, offset)`: List all incidents
- `analyzePatterns(incidentIds)`: Cross-incident pattern analysis
- `methodologies`: List available RCA methodologies

### Mutations
- `createIncident(input)`: Create new incident
- `performRCA(incidentId, methodology)`: Perform RCA analysis
- `performBatchRCA(incidentIds, methodology)`: Batch analysis
- `updateCorrectiveAction(reportId, actionId, status)`: Update action status

## Technology Stack

- **TypeScript**: Type-safe development
- **Apollo Server**: GraphQL API server
- **fp-ts**: Functional programming utilities
- **Ramda**: Functional utility library
- **GraphQL**: Query language and schema
- **Node.js**: Runtime environment

## Best Practices

1. **Use Hybrid Methodology**: For critical incidents requiring high confidence
2. **Review Bias Notes**: Always check and mitigate identified biases
3. **Validate with Evidence**: Support conclusions with concrete evidence
4. **Consider Alternatives**: Document alternative hypotheses
5. **Focus on Systems**: Look for systemic causes, not individual blame
6. **Track Actions**: Monitor corrective action completion
7. **Share Learnings**: Use pattern analysis to identify recurring issues

## Contributing

This RCA system implements industry best practices from:
- Toyota Production System (5 Whys)
- Ishikawa/Kaoru Fishbone diagrams
- Six Sigma DMAIC methodology
- Healthcare RCA2 framework
- Aviation incident investigation practices
- Software reliability engineering

## Template Review & Improvements

### Original Template Analysis

The original template provided:
```json
{
  'symptoms': [...],
  'probable_causes': [...],
  'root_cause': {...},
  'confidence_score': '0-1',
  'reasoning_trace': [...],
  'bias_notes': [...]
}
```

### Enhancements Made

1. **Expanded Type System**: Added comprehensive types for all RCA components
2. **Multiple Methodologies**: Implemented 5 Whys, Fishbone, and hybrid approaches
3. **Bias Detection**: Added 6 bias types with automated detection
4. **Confidence Scoring**: Implemented Bayesian inference and multi-source scoring
5. **Evidence-Based**: Required validation evidence for all conclusions
6. **Timeline Support**: Added incident timeline reconstruction
7. **Recommendations**: Automated generation based on root causes
8. **Corrective Actions**: Structured tracking with status and ownership
9. **Pattern Analysis**: Cross-incident analysis capabilities
10. **Template Library**: Industry-standard templates with guidance

### Production Recommendations

For production deployment:
1. Replace in-memory storage with database (PostgreSQL, MongoDB)
2. Add authentication and authorization
3. Implement rate limiting
4. Add caching layer (Redis)
5. Set up monitoring and logging
6. Add ML/NLP for automated analysis
7. Integrate with incident management systems
8. Add real-time collaboration features
9. Implement audit logging
10. Add export capabilities (PDF, Excel)

## License

MIT
