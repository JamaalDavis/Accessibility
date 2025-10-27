/**
 * RCA Analysis Templates
 * Based on industry best practices and research
 */

export interface RCATemplate {
  name: string;
  description: string;
  methodology: string;
  sections: TemplateSection[];
  checklist: string[];
  bestPractices: string[];
}

export interface TemplateSection {
  title: string;
  description: string;
  requiredFields: string[];
  optionalFields: string[];
  guidance: string[];
}

/**
 * 5 Whys Template (Toyota Lean Manufacturing)
 */
export const FIVE_WHYS_TEMPLATE: RCATemplate = {
  name: '5 Whys Analysis',
  description: 'Iterative interrogative technique used to explore cause-and-effect relationships',
  methodology: 'five_whys',
  sections: [
    {
      title: 'Problem Statement',
      description: 'Clear, concise description of the problem',
      requiredFields: ['problem_description', 'observed_symptoms', 'impact'],
      optionalFields: ['affected_systems', 'business_impact'],
      guidance: [
        'Be specific and factual',
        'Avoid assumptions or blame',
        'Include measurable impacts when possible'
      ]
    },
    {
      title: 'Why Analysis Chain',
      description: 'Series of why questions to drill down to root cause',
      requiredFields: ['why_questions', 'answers', 'evidence'],
      optionalFields: ['alternative_hypotheses', 'assumptions'],
      guidance: [
        'Ask why at least 5 times or until you reach organizational/systemic level',
        'Each answer should lead naturally to the next why',
        'Support answers with evidence',
        'Consider alternative explanations'
      ]
    },
    {
      title: 'Root Cause',
      description: 'Fundamental reason that led to the problem',
      requiredFields: ['root_cause_statement', 'validation_evidence'],
      optionalFields: ['contributing_factors', 'confidence_level'],
      guidance: [
        'Root cause should be actionable',
        'Validate through evidence',
        'Consider if addressing this prevents recurrence'
      ]
    },
    {
      title: 'Corrective Actions',
      description: 'Actions to address root cause and prevent recurrence',
      requiredFields: ['immediate_actions', 'long_term_solutions'],
      optionalFields: ['owner', 'timeline', 'success_metrics'],
      guidance: [
        'Include both immediate fixes and long-term solutions',
        'Assign clear ownership',
        'Define measurable success criteria'
      ]
    }
  ],
  checklist: [
    'Problem statement is clear and specific',
    'Each why builds on the previous answer',
    'Answers are supported by evidence',
    'Alternative hypotheses were considered',
    'Root cause is at organizational/systemic level',
    'Corrective actions address the root cause',
    'Prevention measures are defined'
  ],
  bestPractices: [
    'Involve cross-functional team members',
    'Focus on process, not people',
    'Be willing to go beyond 5 whys if needed',
    'Document assumptions made',
    'Validate findings with data',
    'Review and update as new information emerges'
  ]
};

/**
 * Fishbone (Ishikawa) Diagram Template
 */
export const FISHBONE_TEMPLATE: RCATemplate = {
  name: 'Fishbone (Ishikawa) Diagram',
  description: 'Cause-and-effect diagram for identifying potential causes',
  methodology: 'fishbone',
  sections: [
    {
      title: 'Problem Definition',
      description: 'The effect or problem being analyzed',
      requiredFields: ['problem_statement', 'observable_effects'],
      optionalFields: ['metrics', 'scope'],
      guidance: [
        'State the problem as an effect to be explained',
        'Include measurable impacts',
        'Define the scope clearly'
      ]
    },
    {
      title: 'People Factors',
      description: 'Human-related causes',
      requiredFields: ['people_causes'],
      optionalFields: ['training_gaps', 'communication_issues'],
      guidance: [
        'Focus on systemic issues, not individual blame',
        'Consider training, communication, and staffing',
        'Look for patterns across multiple people'
      ]
    },
    {
      title: 'Process Factors',
      description: 'Workflow and procedure-related causes',
      requiredFields: ['process_causes'],
      optionalFields: ['documentation_gaps', 'workflow_issues'],
      guidance: [
        'Examine documented vs actual processes',
        'Look for missing steps or controls',
        'Consider process complexity and clarity'
      ]
    },
    {
      title: 'Equipment/Technology Factors',
      description: 'Tool and system-related causes',
      requiredFields: ['equipment_causes'],
      optionalFields: ['system_limitations', 'tool_availability'],
      guidance: [
        'Include hardware and software',
        'Consider capacity and capability',
        'Look for maintenance and upgrade issues'
      ]
    },
    {
      title: 'Materials/Data Factors',
      description: 'Input and resource-related causes',
      requiredFields: ['material_causes'],
      optionalFields: ['data_quality', 'resource_availability'],
      guidance: [
        'Consider quality and availability of inputs',
        'Include data, dependencies, and resources',
        'Look for variability in inputs'
      ]
    },
    {
      title: 'Environment Factors',
      description: 'External and contextual causes',
      requiredFields: ['environment_causes'],
      optionalFields: ['external_dependencies', 'conditions'],
      guidance: [
        'Consider physical and virtual environment',
        'Include third-party dependencies',
        'Look for environmental changes'
      ]
    },
    {
      title: 'Management Factors',
      description: 'Organizational and leadership causes',
      requiredFields: ['management_causes'],
      optionalFields: ['policy_gaps', 'resource_allocation'],
      guidance: [
        'Consider policies and procedures',
        'Look for resource allocation issues',
        'Examine organizational priorities'
      ]
    }
  ],
  checklist: [
    'All major categories explored',
    'Each cause is specific and actionable',
    'Causes are supported by evidence',
    'Sub-causes identified where appropriate',
    'Primary root cause identified',
    'Interrelationships between causes considered',
    'Preventive measures address multiple categories'
  ],
  bestPractices: [
    'Use brainstorming with diverse team',
    'Drill down to specific causes',
    'Look for interrelationships between categories',
    'Validate causes with data',
    'Prioritize causes by impact',
    'Address systemic issues, not just symptoms'
  ]
};

/**
 * DMAIC Template (Six Sigma)
 */
export const DMAIC_TEMPLATE: RCATemplate = {
  name: 'DMAIC Analysis',
  description: 'Define, Measure, Analyze, Improve, Control - Six Sigma approach',
  methodology: 'dmaic',
  sections: [
    {
      title: 'Define',
      description: 'Define the problem and project goals',
      requiredFields: [
        'problem_statement',
        'project_scope',
        'customer_impact',
        'goals'
      ],
      optionalFields: ['stakeholders', 'constraints'],
      guidance: [
        'Use voice of customer data',
        'Create SMART goals',
        'Identify critical to quality (CTQ) factors'
      ]
    },
    {
      title: 'Measure',
      description: 'Measure current performance',
      requiredFields: ['baseline_metrics', 'data_collection_plan'],
      optionalFields: ['measurement_system_analysis'],
      guidance: [
        'Establish baseline performance',
        'Ensure measurement validity',
        'Collect relevant data'
      ]
    },
    {
      title: 'Analyze',
      description: 'Analyze data to identify root causes',
      requiredFields: ['data_analysis', 'root_causes', 'validation'],
      optionalFields: ['statistical_analysis', 'hypothesis_testing'],
      guidance: [
        'Use statistical tools',
        'Identify patterns and trends',
        'Validate root causes with data'
      ]
    },
    {
      title: 'Improve',
      description: 'Develop and implement solutions',
      requiredFields: ['solutions', 'implementation_plan', 'pilot_results'],
      optionalFields: ['cost_benefit_analysis', 'risk_assessment'],
      guidance: [
        'Generate multiple solution options',
        'Pilot test solutions',
        'Measure improvement'
      ]
    },
    {
      title: 'Control',
      description: 'Sustain improvements',
      requiredFields: ['control_plan', 'monitoring_metrics', 'documentation'],
      optionalFields: ['training_plan', 'handoff_plan'],
      guidance: [
        'Create sustainable processes',
        'Implement ongoing monitoring',
        'Document lessons learned'
      ]
    }
  ],
  checklist: [
    'Problem clearly defined with measurable goals',
    'Baseline performance measured',
    'Data collection plan established',
    'Statistical analysis performed',
    'Root causes validated with data',
    'Solutions piloted and tested',
    'Control plan in place',
    'Documentation completed'
  ],
  bestPractices: [
    'Use data-driven decision making',
    'Engage stakeholders throughout',
    'Apply statistical rigor',
    'Focus on sustainable improvement',
    'Document and share lessons learned',
    'Celebrate successes'
  ]
};

/**
 * Comprehensive Hybrid Template
 */
export const HYBRID_TEMPLATE: RCATemplate = {
  name: 'Comprehensive Hybrid RCA',
  description: 'Combines multiple methodologies for thorough analysis',
  methodology: 'hybrid',
  sections: [
    {
      title: 'Incident Overview',
      description: 'Complete incident description',
      requiredFields: [
        'incident_description',
        'timeline',
        'impact_assessment',
        'severity'
      ],
      optionalFields: ['affected_systems', 'stakeholder_communication'],
      guidance: [
        'Provide comprehensive timeline',
        'Quantify impact where possible',
        'Include all relevant context'
      ]
    },
    {
      title: 'Symptom Analysis',
      description: 'Identify and categorize all symptoms',
      requiredFields: ['symptoms', 'detection_methods'],
      optionalFields: ['symptom_patterns', 'early_warnings'],
      guidance: [
        'Distinguish symptoms from causes',
        'Note when symptoms were detected',
        'Look for patterns across symptoms'
      ]
    },
    {
      title: 'Multi-Method Causal Analysis',
      description: 'Apply multiple RCA techniques',
      requiredFields: [
        'five_whys_analysis',
        'fishbone_analysis',
        'contributing_factors'
      ],
      optionalFields: ['fault_tree', 'pareto_analysis'],
      guidance: [
        'Use multiple methods to validate findings',
        'Cross-reference results',
        'Look for convergence on root causes'
      ]
    },
    {
      title: 'Root Cause Determination',
      description: 'Identify and validate root cause',
      requiredFields: [
        'root_cause',
        'validation_evidence',
        'confidence_assessment'
      ],
      optionalFields: ['alternative_causes', 'contributing_factors_ranked'],
      guidance: [
        'Ensure root cause is truly fundamental',
        'Test: would fixing this prevent recurrence?',
        'Assess confidence based on evidence'
      ]
    },
    {
      title: 'Bias Assessment',
      description: 'Identify and mitigate cognitive biases',
      requiredFields: ['bias_review', 'mitigation_steps'],
      optionalFields: ['independent_review'],
      guidance: [
        'Check for common biases',
        'Seek diverse perspectives',
        'Challenge assumptions'
      ]
    },
    {
      title: 'Recommendations and Actions',
      description: 'Comprehensive action plan',
      requiredFields: [
        'immediate_actions',
        'short_term_solutions',
        'long_term_improvements',
        'prevention_measures'
      ],
      optionalFields: ['monitoring_plan', 'success_metrics'],
      guidance: [
        'Address immediate risks',
        'Plan sustainable improvements',
        'Define clear ownership and timelines',
        'Establish monitoring and metrics'
      ]
    }
  ],
  checklist: [
    'Complete incident timeline documented',
    'All symptoms identified and categorized',
    'Multiple RCA methods applied',
    'Root cause validated with evidence',
    'Cognitive biases assessed and mitigated',
    'Confidence level documented',
    'Comprehensive action plan created',
    'Prevention measures defined',
    'Monitoring plan established',
    'Lessons learned documented'
  ],
  bestPractices: [
    'Use structured, repeatable process',
    'Engage cross-functional team',
    'Apply multiple analytical methods',
    'Validate findings with data',
    'Address biases proactively',
    'Focus on systemic improvements',
    'Create sustainable solutions',
    'Share learnings broadly',
    'Monitor effectiveness of actions',
    'Update processes based on findings'
  ]
};

/**
 * Get template by methodology
 */
export const getTemplate = (methodology: string): RCATemplate => {
  const templates: Record<string, RCATemplate> = {
    five_whys: FIVE_WHYS_TEMPLATE,
    fishbone: FISHBONE_TEMPLATE,
    dmaic: DMAIC_TEMPLATE,
    hybrid: HYBRID_TEMPLATE
  };

  return templates[methodology] || HYBRID_TEMPLATE;
};

/**
 * Export all templates
 */
export const ALL_TEMPLATES = [
  FIVE_WHYS_TEMPLATE,
  FISHBONE_TEMPLATE,
  DMAIC_TEMPLATE,
  HYBRID_TEMPLATE
];
