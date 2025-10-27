/**
 * Basic Usage Examples for RCA System
 * Demonstrates core functionality
 */

import { performRCAAnalysis } from '../src/core/rca-orchestrator.js';
import { IncidentLog, RCAMethodology } from '../src/types/rca.types.js';
import { v4 as uuidv4 } from 'uuid';

// Example 1: Simple incident analysis with 5 Whys
async function example1_FiveWhysAnalysis() {
  console.log('\n=== Example 1: 5 Whys Analysis ===\n');

  const incident: IncidentLog = {
    id: uuidv4(),
    title: 'Production API Downtime',
    description: 'API service became unresponsive causing complete service outage',
    timestamp: new Date(),
    severity: 'critical',
    system: 'API Gateway',
    affectedUsers: 10000,
    businessImpact: 'Complete service unavailability for 2 hours, estimated revenue loss $50k'
  };

  const report = await performRCAAnalysis(incident, 'five_whys');

  console.log('Incident:', incident.title);
  console.log('Methodology:', report.methodology);
  console.log('Confidence Score:', report.confidenceScore.toFixed(2));
  console.log('\nReasoning Trace:');
  report.reasoningTrace.forEach(step => {
    console.log(`\nStep ${step.step}:`);
    console.log(`Q: ${step.question}`);
    console.log(`A: ${step.answer}`);
    console.log(`Confidence: ${step.confidence.toFixed(2)}`);
  });

  if (report.rootCause) {
    console.log('\nRoot Cause:', report.rootCause.description);
    console.log('Prevention Measures:');
    report.rootCause.preventionMeasures.forEach((measure, idx) => {
      console.log(`${idx + 1}. ${measure}`);
    });
  }

  console.log('\nBias Notes:', report.biasNotes.length);
  report.biasNotes.forEach(bias => {
    console.log(`- ${bias.type}: ${bias.description}`);
  });
}

// Example 2: Fishbone analysis for complex incident
async function example2_FishboneAnalysis() {
  console.log('\n=== Example 2: Fishbone Analysis ===\n');

  const incident: IncidentLog = {
    id: uuidv4(),
    title: 'Data Quality Issues in Reporting',
    description: 'Customer reports showing incorrect data, multiple data sources involved',
    timestamp: new Date(),
    severity: 'high',
    system: 'Data Pipeline',
    affectedUsers: 500,
    businessImpact: 'Loss of customer trust, manual reconciliation required',
    rawData: {
      dataSources: ['CRM', 'Billing', 'Analytics'],
      discrepancyRate: '15%',
      affectedReports: 234
    }
  };

  const report = await performRCAAnalysis(incident, 'fishbone');

  console.log('Incident:', incident.title);
  console.log('Contributing Factors by Category:\n');

  report.contributingFactors.forEach(factor => {
    console.log(`[${factor.category.toUpperCase()}] ${factor.description}`);
    console.log(`  Confidence: ${factor.confidence.toFixed(2)}`);
    console.log(`  Evidence: ${factor.evidence.length} items`);
    console.log();
  });

  console.log('Recommendations:');
  report.recommendations.forEach((rec, idx) => {
    console.log(`${idx + 1}. [${rec.priority.toUpperCase()}] ${rec.description}`);
  });
}

// Example 3: Hybrid analysis with bias detection
async function example3_HybridAnalysis() {
  console.log('\n=== Example 3: Hybrid Analysis ===\n');

  const incident: IncidentLog = {
    id: uuidv4(),
    title: 'Security Vulnerability Exploited',
    description: 'Unpatched security vulnerability in authentication service exploited',
    timestamp: new Date(),
    severity: 'critical',
    system: 'Authentication Service',
    affectedUsers: 5000,
    businessImpact: 'Data breach, regulatory compliance issues, reputation damage',
    rawData: {
      vulnerabilityCVE: 'CVE-2024-1234',
      patchAvailableSince: '2024-09-15',
      exploitDetected: '2024-10-20',
      affectedAccounts: 5000
    }
  };

  const report = await performRCAAnalysis(incident, 'hybrid');

  console.log('Incident:', incident.title);
  console.log('Severity:', incident.severity);
  console.log('Overall Confidence:', report.confidenceScore.toFixed(2));

  console.log('\n=== Analysis Results ===\n');

  if (report.rootCause) {
    console.log('Root Cause:');
    console.log(report.rootCause.description);
    console.log(`Confidence: ${report.rootCause.confidence.toFixed(2)}`);
  }

  console.log('\n=== Bias Assessment ===\n');
  if (report.biasNotes.length > 0) {
    console.log('Detected Biases:');
    report.biasNotes.forEach(bias => {
      console.log(`\n${bias.type}:`);
      console.log(`  Description: ${bias.description}`);
      console.log(`  Mitigation: ${bias.mitigation}`);
      console.log(`  Confidence: ${bias.confidence.toFixed(2)}`);
    });
  } else {
    console.log('No significant biases detected.');
  }

  console.log('\n=== Corrective Actions ===\n');
  report.correctiveActions.forEach(action => {
    console.log(`[${action.type.toUpperCase()}] ${action.description}`);
    console.log(`  Status: ${action.status}`);
    if (action.dueDate) {
      console.log(`  Due: ${action.dueDate.toLocaleDateString()}`);
    }
    console.log();
  });
}

// Example 4: Programmatic API usage
async function example4_ProgrammaticUsage() {
  console.log('\n=== Example 4: Programmatic Usage ===\n');

  // Create incident
  const incident: IncidentLog = {
    id: uuidv4(),
    title: 'Performance Degradation',
    description: 'System response time increased by 300%',
    timestamp: new Date(),
    severity: 'medium',
    system: 'Web Application',
    affectedUsers: 1000
  };

  // Perform analysis
  const report = await performRCAAnalysis(incident, 'hybrid');

  // Extract key metrics
  const metrics = {
    incidentId: report.incidentId,
    confidence: report.confidenceScore,
    symptomsCount: report.symptoms.length,
    factorsCount: report.contributingFactors.length,
    biasesDetected: report.biasNotes.length,
    recommendationsCount: report.recommendations.length,
    hasRootCause: !!report.rootCause
  };

  console.log('Analysis Metrics:');
  console.log(JSON.stringify(metrics, null, 2));

  // Access specific data
  if (report.rootCause) {
    console.log('\nRoot Cause Summary:');
    console.log({
      description: report.rootCause.description,
      methodology: report.rootCause.methodology,
      confidence: report.rootCause.confidence,
      preventionMeasures: report.rootCause.preventionMeasures.length
    });
  }

  // Check for high-confidence biases
  const highConfidenceBiases = report.biasNotes.filter(b => b.confidence > 0.7);
  if (highConfidenceBiases.length > 0) {
    console.log('\nHigh-Confidence Biases Detected:');
    highConfidenceBiases.forEach(bias => {
      console.log(`- ${bias.type}: ${bias.description}`);
    });
  }
}

// Run all examples
async function runAllExamples() {
  try {
    await example1_FiveWhysAnalysis();
    await example2_FishboneAnalysis();
    await example3_HybridAnalysis();
    await example4_ProgrammaticUsage();

    console.log('\n✅ All examples completed successfully!\n');
  } catch (error) {
    console.error('Error running examples:', error);
  }
}

// Export for use in other modules
export {
  example1_FiveWhysAnalysis,
  example2_FishboneAnalysis,
  example3_HybridAnalysis,
  example4_ProgrammaticUsage,
  runAllExamples
};

// Run if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runAllExamples();
}
