# GraphQL Query Examples

This document provides comprehensive examples of all available GraphQL queries and mutations for the RCA Analysis System.

## Table of Contents
- [Queries](#queries)
  - [Get All Incidents](#get-all-incidents)
  - [Get Specific Incident](#get-specific-incident)
  - [Get RCA Reports](#get-rca-reports)
  - [Analyze Patterns](#analyze-patterns)
- [Mutations](#mutations)
  - [Create Incident](#create-incident)
  - [Perform RCA](#perform-rca)
  - [Batch RCA](#batch-rca)
  - [Update Corrective Action](#update-corrective-action)

---

## Queries

### Get All Incidents

Retrieve all incidents with pagination.

```graphql
query GetAllIncidents {
  incidents(limit: 10, offset: 0) {
    id
    title
    description
    severity
    timestamp
    system
    affectedUsers
    businessImpact
  }
}
```

### Get Specific Incident

Get detailed information about a specific incident.

```graphql
query GetIncident($id: ID!) {
  incident(id: $id) {
    id
    title
    description
    timestamp
    severity
    system
    affectedUsers
    businessImpact
    rawData
  }
}
```

**Variables:**
```json
{
  "id": "your-incident-id-here"
}
```

### Get RCA Reports

#### Get All Reports

```graphql
query GetAllReports {
  rcaReports(limit: 20, offset: 0) {
    id
    incidentId
    timestamp
    methodology
    confidenceScore
    rootCause {
      description
      confidence
      preventionMeasures
    }
    biasNotes {
      type
      description
      mitigation
      confidence
    }
  }
}
```

#### Get Reports for Specific Incident

```graphql
query GetReportsByIncident($incidentId: ID!) {
  rcaReportsByIncident(incidentId: $incidentId) {
    id
    methodology
    confidenceScore
    timestamp
    reasoningTrace {
      step
      question
      answer
      confidence
      assumptions
      alternativeHypotheses
    }
    contributingFactors {
      id
      description
      category
      confidence
      evidence
    }
    rootCause {
      description
      confidence
      validationEvidence
      preventionMeasures
    }
  }
}
```

#### Get Complete RCA Report

```graphql
query GetCompleteReport($reportId: ID!) {
  rcaReport(id: $reportId) {
    id
    incidentId
    timestamp
    methodology

    # Symptoms
    symptoms {
      id
      description
      severity
      timestamp
      observedBy
    }

    # Analysis
    reasoningTrace {
      step
      question
      answer
      confidence
      assumptions
      alternativeHypotheses
    }

    # Factors
    contributingFactors {
      id
      description
      category
      confidence
      evidence
      relatedSymptoms
    }

    # Root Cause
    rootCause {
      id
      description
      confidence
      validationEvidence
      preventionMeasures
      methodology
    }

    # Confidence & Bias
    confidenceScore
    biasNotes {
      type
      description
      mitigation
      confidence
    }

    # Recommendations
    recommendations {
      id
      description
      priority
      timeline
      impact
      cost
    }

    # Actions
    correctiveActions {
      id
      description
      type
      status
      assignedTo
      dueDate
      completedDate
    }

    preventiveMeasures
  }
}
```

### Analyze Patterns

Analyze patterns across multiple incidents to identify systemic issues.

```graphql
query AnalyzePatterns($incidentIds: [ID!]!) {
  analyzePatterns(incidentIds: $incidentIds) {
    commonFactors {
      id
      description
      category
      confidence
      evidence
    }
    recurringRootCauses
    systemicIssues
    recommendations {
      id
      description
      priority
      timeline
      impact
    }
  }
}
```

**Variables:**
```json
{
  "incidentIds": [
    "incident-id-1",
    "incident-id-2",
    "incident-id-3"
  ]
}
```

### Get Available Methodologies

```graphql
query GetMethodologies {
  methodologies
}
```

---

## Mutations

### Create Incident

Create a new incident log.

```graphql
mutation CreateIncident($input: IncidentInput!) {
  createIncident(input: $input) {
    id
    title
    description
    timestamp
    severity
  }
}
```

**Variables:**
```json
{
  "input": {
    "title": "Database Connection Timeout",
    "description": "Production database connection pool exhausted causing timeout errors across all services",
    "severity": "CRITICAL",
    "system": "Database",
    "affectedUsers": 5000,
    "businessImpact": "Complete service outage for 45 minutes",
    "rawData": {
      "connectionPoolSize": 100,
      "activeConnections": 100,
      "queuedRequests": 450,
      "errorRate": "95%"
    }
  }
}
```

### Perform RCA

Perform root cause analysis on an incident.

#### 5 Whys Analysis

```graphql
mutation PerformFiveWhys($incidentId: ID!) {
  performRCA(incidentId: $incidentId, methodology: FIVE_WHYS) {
    id
    confidenceScore
    reasoningTrace {
      step
      question
      answer
      confidence
      assumptions
    }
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
  }
}
```

#### Fishbone Analysis

```graphql
mutation PerformFishbone($incidentId: ID!) {
  performRCA(incidentId: $incidentId, methodology: FISHBONE) {
    id
    confidenceScore
    contributingFactors {
      description
      category
      confidence
      evidence
    }
    rootCause {
      description
      preventionMeasures
    }
  }
}
```

#### Hybrid Analysis (Recommended)

```graphql
mutation PerformHybridRCA($incidentId: ID!) {
  performRCA(incidentId: $incidentId, methodology: HYBRID) {
    id
    incidentId
    timestamp
    methodology
    confidenceScore

    # Complete analysis
    symptoms {
      id
      description
      severity
    }

    reasoningTrace {
      step
      question
      answer
      confidence
      assumptions
      alternativeHypotheses
    }

    contributingFactors {
      id
      description
      category
      confidence
      evidence
    }

    rootCause {
      id
      description
      confidence
      validationEvidence
      preventionMeasures
      methodology
    }

    biasNotes {
      type
      description
      mitigation
      confidence
    }

    recommendations {
      id
      description
      priority
      timeline
      impact
    }

    correctiveActions {
      id
      description
      type
      status
      dueDate
    }

    preventiveMeasures
  }
}
```

**Variables:**
```json
{
  "incidentId": "your-incident-id-here"
}
```

### Batch RCA

Perform RCA on multiple incidents simultaneously.

```graphql
mutation PerformBatchRCA($incidentIds: [ID!]!) {
  performBatchRCA(incidentIds: $incidentIds, methodology: HYBRID) {
    id
    incidentId
    confidenceScore
    rootCause {
      description
      confidence
    }
    recommendations {
      description
      priority
    }
  }
}
```

**Variables:**
```json
{
  "incidentIds": [
    "incident-1-id",
    "incident-2-id",
    "incident-3-id"
  ]
}
```

### Update Corrective Action

Update the status of a corrective action.

```graphql
mutation UpdateAction(
  $reportId: ID!
  $actionId: ID!
  $status: CorrectiveActionStatus!
  $completedDate: DateTime
) {
  updateCorrectiveAction(
    reportId: $reportId
    actionId: $actionId
    status: $status
    completedDate: $completedDate
  ) {
    id
    description
    type
    status
    completedDate
  }
}
```

**Variables:**
```json
{
  "reportId": "report-id-here",
  "actionId": "action-id-here",
  "status": "COMPLETED",
  "completedDate": "2025-10-27T10:00:00Z"
}
```

---

## Complete Workflow Example

This example shows a complete RCA workflow from incident creation to action tracking.

```graphql
# Step 1: Create an incident
mutation CreateIncident {
  createIncident(input: {
    title: "API Rate Limit Exceeded"
    description: "Third-party payment API rate limit exceeded causing failed transactions"
    severity: HIGH
    system: "Payment Service"
    affectedUsers: 1200
    businessImpact: "Failed transactions totaling $25,000"
    rawData: {
      apiEndpoint: "/v1/process-payment"
      rateLimitPerHour: 10000
      requestsAttempted: 15000
      failureRate: "33%"
    }
  }) {
    id  # Save this ID for next step
    title
    timestamp
  }
}

# Step 2: Perform RCA (use incident ID from step 1)
mutation PerformAnalysis {
  performRCA(
    incidentId: "INCIDENT_ID_FROM_STEP_1"
    methodology: HYBRID
  ) {
    id  # Save this report ID for tracking
    confidenceScore
    rootCause {
      description
      preventionMeasures
    }
    correctiveActions {
      id  # Save action IDs for updates
      description
      type
      status
      dueDate
    }
    recommendations {
      description
      priority
    }
  }
}

# Step 3: Update action status as work progresses
mutation UpdateActionStatus {
  updateCorrectiveAction(
    reportId: "REPORT_ID_FROM_STEP_2"
    actionId: "ACTION_ID_FROM_STEP_2"
    status: IN_PROGRESS
  ) {
    id
    status
  }
}

# Step 4: Complete and verify action
mutation CompleteAction {
  updateCorrectiveAction(
    reportId: "REPORT_ID_FROM_STEP_2"
    actionId: "ACTION_ID_FROM_STEP_2"
    status: COMPLETED
    completedDate: "2025-10-27T15:30:00Z"
  ) {
    id
    description
    status
    completedDate
  }
}

# Step 5: Analyze patterns if multiple similar incidents
query FindPatterns {
  analyzePatterns(incidentIds: [
    "INCIDENT_ID_1",
    "INCIDENT_ID_2",
    "INCIDENT_ID_3"
  ]) {
    recurringRootCauses
    systemicIssues
    recommendations {
      description
      priority
    }
  }
}
```

---

## Tips for Using the GraphQL API

1. **Use Apollo Studio**: The server includes Apollo Studio at http://localhost:4000 for interactive query development

2. **Pagination**: Use `limit` and `offset` parameters for large result sets

3. **Field Selection**: Only request fields you need to optimize performance

4. **Methodology Selection**:
   - Use `FIVE_WHYS` for simple, linear causality
   - Use `FISHBONE` for complex, multi-factor incidents
   - Use `HYBRID` (recommended) for comprehensive analysis

5. **Confidence Interpretation**:
   - 0.0-0.4: Low confidence, gather more evidence
   - 0.4-0.6: Moderate confidence, validate findings
   - 0.6-0.8: High confidence, reliable conclusions
   - 0.8-1.0: Very high confidence, well-supported

6. **Bias Notes**: Always review bias notes and apply mitigation strategies

7. **Pattern Analysis**: Run pattern analysis regularly to identify systemic issues

---

## Error Handling

All mutations may return errors. Handle them appropriately:

```graphql
mutation PerformRCA($incidentId: ID!) {
  performRCA(incidentId: $incidentId, methodology: HYBRID) {
    id
    confidenceScore
  }
}
```

**Response with Error:**
```json
{
  "errors": [
    {
      "message": "Incident not found: invalid-id",
      "path": ["performRCA"]
    }
  ],
  "data": null
}
```
