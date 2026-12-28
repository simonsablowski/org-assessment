// Method definitions that are the same for every organisation.
// The JSON files may override them; a Google Sheet always uses these.

export const DEFAULT_WAIT_TYPES = {
  cadence: { name: 'Cadence', hint: 'for the next meeting, sprint or release' },
  decision: { name: 'Decision gate', hint: 'for someone to decide' },
  queue: { name: 'Queue', hint: 'because people are busy' },
};

// How much the diagrams can show without overlap. The sheets are limited to these sizes as well.
export const LIMITS = { steps: 20, dependencies: 40, teams: 16, stakeholders: 20, skillRows: 150, skills: 20, skillTeams: 12 };

export const DEFAULT_TIERING = { tier1MinScore: 11, tier2MinScore: 8 };

export const DEFAULT_DEPENDENCY_METHOD = {
  formula: 'Frequency × risk = cost',
  scales: { frequency: '1 to 3', risk: '1 to 3' },
};

export const DEPENDENCY_TYPES = ['technical', 'approval', 'knowledge'];

export const TEAM_COLOURS = ['#d4e9f7', '#d8edd0', '#e3d7ee', '#fbecbd', '#fbd5d5', '#d9f0ee', '#f6dcc6', '#e6e6e6'];
