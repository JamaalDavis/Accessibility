/**
 * GraphQL Resolvers for RCA System
 * Implements the schema queries and mutations
 */

import { v4 as uuidv4 } from 'uuid';
import {
  performRCAAnalysis,
  performBatchRCAAnalysis,
  analyzeRCAPatterns
} from '../core/rca-orchestrator.js';
import {
  IncidentLog,
  RCAReport,
  RCAMethodology,
  CorrectiveAction
} from '../types/rca.types.js';

// In-memory storage (replace with database in production)
const incidents = new Map<string, IncidentLog>();
const reports = new Map<string, RCAReport>();

// Map GraphQL enums to internal types
const mapMethodology = (gqlMethodology: string): RCAMethodology => {
  const map: Record<string, RCAMethodology> = {
    'FIVE_WHYS': 'five_whys',
    'FISHBONE': 'fishbone',
    'FAULT_TREE': 'fault_tree',
    'DMAIC': 'dmaic',
    'PARETO': 'pareto',
    'HYBRID': 'hybrid'
  };
  return map[gqlMethodology] || 'hybrid';
};

export const resolvers = {
  Query: {
    rcaReport: (_: unknown, { id }: { id: string }) => {
      return reports.get(id) || null;
    },

    rcaReports: (
      _: unknown,
      { limit = 10, offset = 0 }: { limit?: number; offset?: number }
    ) => {
      const allReports = Array.from(reports.values());
      return allReports.slice(offset, offset + limit);
    },

    rcaReportsByIncident: (_: unknown, { incidentId }: { incidentId: string }) => {
      return Array.from(reports.values()).filter(
        report => report.incidentId === incidentId
      );
    },

    incident: (_: unknown, { id }: { id: string }) => {
      return incidents.get(id) || null;
    },

    incidents: (
      _: unknown,
      { limit = 10, offset = 0 }: { limit?: number; offset?: number }
    ) => {
      const allIncidents = Array.from(incidents.values());
      return allIncidents.slice(offset, offset + limit);
    },

    analyzePatterns: async (
      _: unknown,
      { incidentIds }: { incidentIds: string[] }
    ) => {
      const relevantReports = Array.from(reports.values()).filter(
        report => incidentIds.includes(report.incidentId)
      );

      if (relevantReports.length === 0) {
        throw new Error('No RCA reports found for the given incident IDs');
      }

      return analyzeRCAPatterns(relevantReports);
    },

    methodologies: () => {
      return ['FIVE_WHYS', 'FISHBONE', 'FAULT_TREE', 'DMAIC', 'PARETO', 'HYBRID'];
    }
  },

  Mutation: {
    createIncident: (
      _: unknown,
      { input }: { input: Omit<IncidentLog, 'id' | 'timestamp'> }
    ) => {
      const incident: IncidentLog = {
        id: uuidv4(),
        timestamp: new Date(),
        title: input.title,
        description: input.description,
        severity: input.severity,
        system: input.system,
        affectedUsers: input.affectedUsers,
        businessImpact: input.businessImpact,
        rawData: input.rawData
      };

      incidents.set(incident.id, incident);
      return incident;
    },

    performRCA: async (
      _: unknown,
      {
        incidentId,
        methodology = 'HYBRID'
      }: {
        incidentId: string;
        methodology?: string;
      }
    ) => {
      const incident = incidents.get(incidentId);
      if (!incident) {
        throw new Error(`Incident not found: ${incidentId}`);
      }

      const internalMethodology = mapMethodology(methodology);
      const report = await performRCAAnalysis(incident, internalMethodology);

      reports.set(report.id, report);
      return report;
    },

    performBatchRCA: async (
      _: unknown,
      {
        incidentIds,
        methodology = 'HYBRID'
      }: {
        incidentIds: string[];
        methodology?: string;
      }
    ) => {
      const incidentList: IncidentLog[] = [];

      for (const id of incidentIds) {
        const incident = incidents.get(id);
        if (incident) {
          incidentList.push(incident);
        }
      }

      if (incidentList.length === 0) {
        throw new Error('No valid incidents found for the given IDs');
      }

      const internalMethodology = mapMethodology(methodology);
      const generatedReports = await performBatchRCAAnalysis(
        incidentList,
        internalMethodology
      );

      // Store reports
      generatedReports.forEach(report => {
        reports.set(report.id, report);
      });

      return generatedReports;
    },

    updateCorrectiveAction: (
      _: unknown,
      {
        reportId,
        actionId,
        status,
        completedDate
      }: {
        reportId: string;
        actionId: string;
        status: string;
        completedDate?: Date;
      }
    ) => {
      const report = reports.get(reportId);
      if (!report) {
        throw new Error(`Report not found: ${reportId}`);
      }

      const action = report.correctiveActions.find(a => a.id === actionId);
      if (!action) {
        throw new Error(`Corrective action not found: ${actionId}`);
      }

      // Update action
      action.status = status as CorrectiveAction['status'];
      if (completedDate) {
        action.completedDate = completedDate;
      }

      // Update report
      reports.set(reportId, report);

      return action;
    }
  },

  // Custom scalar for DateTime
  DateTime: {
    serialize: (value: Date) => value.toISOString(),
    parseValue: (value: string) => new Date(value),
    parseLiteral: (ast: any) => {
      if (ast.kind === 'StringValue') {
        return new Date(ast.value);
      }
      return null;
    }
  },

  // Custom scalar for JSON
  JSON: {
    serialize: (value: any) => value,
    parseValue: (value: any) => value,
    parseLiteral: (ast: any) => {
      if (ast.kind === 'ObjectValue') {
        return ast;
      }
      return null;
    }
  }
};

// Helper function to seed sample data
export const seedSampleData = () => {
  // Create sample incidents
  const incident1: IncidentLog = {
    id: uuidv4(),
    title: 'Database Connection Timeout',
    description: 'Database connection pool exhausted causing timeout errors',
    timestamp: new Date('2025-10-20T14:30:00Z'),
    severity: 'critical',
    system: 'Database',
    affectedUsers: 1500,
    businessImpact: 'Service unavailable for 45 minutes',
    rawData: {
      connectionPoolSize: 100,
      activeConnections: 100,
      queuedRequests: 350
    }
  };

  const incident2: IncidentLog = {
    id: uuidv4(),
    title: 'API Rate Limit Exceeded',
    description: 'Third-party API rate limit exceeded causing failed requests',
    timestamp: new Date('2025-10-22T09:15:00Z'),
    severity: 'high',
    system: 'Integration Service',
    affectedUsers: 500,
    businessImpact: 'Data sync delayed by 2 hours',
    rawData: {
      apiEndpoint: '/v1/sync',
      rateLimitPerHour: 10000,
      requestsAttempted: 15000
    }
  };

  const incident3: IncidentLog = {
    id: uuidv4(),
    title: 'Memory Leak in Background Worker',
    description: 'Background worker process consuming excessive memory',
    timestamp: new Date('2025-10-25T18:45:00Z'),
    severity: 'medium',
    system: 'Worker Service',
    affectedUsers: 0,
    businessImpact: 'Processing delays and increased infrastructure costs',
    rawData: {
      memoryUsage: '8GB',
      expectedUsage: '512MB',
      uptime: '72 hours'
    }
  };

  incidents.set(incident1.id, incident1);
  incidents.set(incident2.id, incident2);
  incidents.set(incident3.id, incident3);

  console.log('Sample data seeded:');
  console.log(`- Incident 1: ${incident1.id}`);
  console.log(`- Incident 2: ${incident2.id}`);
  console.log(`- Incident 3: ${incident3.id}`);

  return { incident1, incident2, incident3 };
};
