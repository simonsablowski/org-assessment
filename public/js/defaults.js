// Method definitions that are the same for every organisation.
// The JSON files may override them; a Google Sheet always uses these.

export const DEFAULT_WAIT_TYPES = {
  cadence: { name: 'Cadence', hint: 'for the next meeting, sprint or release' },
  decision: { name: 'Decision gate', hint: 'for someone to decide' },
  queue: { name: 'Queue', hint: 'because people are busy' },
};

// How much the diagrams can show without overlap. The sheets are limited to these sizes as well.
export const LIMITS = { steps: 20, dependencies: 40, teams: 16, stakeholders: 20, skillRows: 150, skills: 20, skillTeams: 12, touchpoints: 30, domainRows: 20 };

// The Cynefin domains, the approach that each one calls for and what that means for a decision, as described in the course.
export const CYNEFIN_DOMAINS = {
  Clear: { approach: 'Sense, categorise, respond', description: 'Cause and effect are obvious. Follow the established practice and delegate to a trained operator.' },
  Complicated: { approach: 'Sense, analyse, respond', description: 'Cause and effect need analysis. Ask experts, and add a review that challenges them.' },
  Complex: { approach: 'Run safe-to-fail experiments, sense, respond', description: 'Cause and effect only show in hindsight. Experiment first, because analysis does not reveal the answer.' },
  Chaotic: { approach: 'Act, sense, respond', description: 'No cause and effect can be seen. Act at once to stabilise the situation before anything else.' },
  Confused: { approach: 'Gather information, then choose a domain', description: 'It is unclear which domain applies. Diagnose before deciding.' },
};

// A decision gate in these domains is flagged.
export const FLAGGED_DOMAINS = ['Complex', 'Chaotic'];

// The formats of an alignment cadence and what they are for, as described in the course.
export const CADENCE_FORMATS = {
  'Written update': 'Keeps stakeholders informed without requiring synchronous time.',
  'Review meeting': 'A synchronous session in which stakeholders engage with work in progress or with decisions that need their input.',
  'Working session': 'Involves stakeholders actively in shaping the work, not just reviewing it.',
  'Informal touchpoint': 'A brief conversation in the margins of other meetings that gives early signals before concerns become formal objections.',
};

export const DEFAULT_TIERING = { tier1MinScore: 11, tier2MinScore: 8 };

export const DEFAULT_DEPENDENCY_METHOD = {
  formula: 'Frequency × risk = cost',
  scales: { frequency: '1 to 3', risk: '1 to 3' },
};

export const DEPENDENCY_TYPES = ['technical', 'approval', 'knowledge'];

export const TEAM_COLOURS = ['#d4e9f7', '#d8edd0', '#e3d7ee', '#fbecbd', '#fbd5d5', '#d9f0ee', '#f6dcc6', '#e6e6e6'];
