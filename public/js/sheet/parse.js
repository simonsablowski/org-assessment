// Turns the rows of the four tabs of a Google Sheet into the assessment object that the views use:
//   { organisation, waitTime, teamDependencies, stakeholderMap }
// Pure code without network access, so it is covered by tests.

import {
  DEFAULT_WAIT_TYPES,
  DEFAULT_TIERING,
  DEFAULT_DEPENDENCY_METHOD,
  DEPENDENCY_TYPES,
  LIMITS,
  CADENCE_FORMATS,
  CYNEFIN_DOMAINS,
  TEAM_COLOURS,
} from '../defaults.js';
import { layoutTeams } from '../layout.js';

export const TABS = {
  organisation: 'Organisation',
  waitTime: 'Wait time',
  teamDependencies: 'Dependencies',
  stakeholders: 'Stakeholders',
};

// Tabs that a sheet may leave out. Sheets made before the tab existed keep working.
export const OPTIONAL_TABS = { skills: 'Skills', cadences: 'Cadences', decisions: 'Decisions' };

export class SheetError extends Error {}

// "Working (days)" and "working" are the same header.
const normalise = (text) => String(text ?? '').replace(/\(.*?\)/g, '').replace(/\s+/g, ' ').trim().toLowerCase();

// columns: { key: { header, required } }. Returns the non-empty rows below the header as { row, values }.
function readTable(rows, tab, columns) {
  const headers = (rows[0] ?? []).map(normalise);
  const index = {};
  const missing = [];
  for (const [key, column] of Object.entries(columns)) {
    index[key] = [column.header, ...(column.aliases ?? [])].map((name) => headers.indexOf(name)).find((i) => i !== -1) ?? -1;
    if (index[key] === -1 && column.required !== false) missing.push(column.header);
  }
  if (missing.length > 0) {
    throw new SheetError(`The tab "${tab}" is missing or does not have the column ${missing.map((m) => `"${m[0].toUpperCase()}${m.slice(1)}"`).join(', ')} in its first row.`);
  }
  return rows
    .slice(1)
    .map((cells, i) => ({
      row: i + 2,
      values: Object.fromEntries(Object.keys(columns).map((key) => [key, index[key] === -1 ? '' : String(cells[index[key]] ?? '').trim()])),
    }))
    .filter(({ values }) => Object.values(values).some((value) => value !== ''));
}

function toNumber(text, tab, row, label, { min, max }) {
  const number = Number(text.replace(',', '.'));
  if (text === '' || !Number.isFinite(number)) {
    throw new SheetError(`Tab "${tab}", row ${row}: "${label}" must be a number, but is "${text}".`);
  }
  if (number < min || (max !== undefined && number > max)) {
    throw new SheetError(`Tab "${tab}", row ${row}: "${label}" must be ${max === undefined ? `at least ${min}` : `between ${min} and ${max}`}, but is ${number}.`);
  }
  return number;
}

function parseOrganisation(rows) {
  const table = readTable(rows, TABS.organisation, { property: { header: 'property' }, value: { header: 'value' } });
  const properties = Object.fromEntries(table.map(({ values }) => [normalise(values.property), values.value]));
  return { name: properties.name || 'Untitled organisation', initiative: properties.initiative || 'Initiative' };
}

function parseWaitTime(rows) {
  const tab = TABS.waitTime;
  const table = readTable(rows, tab, {
    step: { header: 'step' },
    working: { header: 'working' },
    waiting: { header: 'waiting' },
    waitType: { header: 'wait type', required: false },
  });
  if (table.length === 0) throw new SheetError(`The tab "${tab}" needs at least one step.`);
  if (table.length > LIMITS.steps) throw new SheetError(`The tab "${tab}" has ${table.length} steps, but the chart shows at most ${LIMITS.steps}.`);

  const typeByName = new Map(Object.entries(DEFAULT_WAIT_TYPES).map(([key, type]) => [normalise(type.name), key]));
  const steps = table.map(({ row, values }) => {
    if (values.step === '') throw new SheetError(`Tab "${tab}", row ${row}: "Step" is empty.`);
    const step = {
      name: values.step,
      working: toNumber(values.working, tab, row, 'Working', { min: 0 }),
      waiting: toNumber(values.waiting, tab, row, 'Waiting', { min: 0 }),
    };
    if (values.waitType !== '') {
      const type = typeByName.get(normalise(values.waitType));
      if (!type) {
        throw new SheetError(`Tab "${tab}", row ${row}: "Wait type" must be empty or one of ${[...typeByName.keys()].join(', ')}, but is "${values.waitType}".`);
      }
      step.waitType = type;
    }
    return step;
  });
  if (steps.every((step) => step.working + step.waiting === 0)) {
    throw new SheetError(`The tab "${tab}" needs at least one step with working or waiting time.`);
  }
  return { waitTypes: DEFAULT_WAIT_TYPES, steps };
}

// Teams are the names found in the "Team" and "Depends on" columns. Colours and positions are chosen automatically.
function parseTeamDependencies(rows) {
  const tab = TABS.teamDependencies;
  const table = readTable(rows, tab, {
    team: { header: 'team' },
    dependsOn: { header: 'depends on' },
    type: { header: 'type' },
    frequency: { header: 'frequency' },
    risk: { header: 'risk' },
    note: { header: 'note', required: false },
  });
  if (table.length === 0) throw new SheetError(`The tab "${tab}" needs at least one team.`);
  if (table.length > LIMITS.dependencies) throw new SheetError(`The tab "${tab}" has ${table.length} rows, but the diagram shows at most ${LIMITS.dependencies}.`);

  const names = [];
  const addTeam = (name) => {
    if (name !== '' && !names.includes(name)) names.push(name);
  };
  const dependencies = [];

  for (const { row, values } of table) {
    if (values.team === '') throw new SheetError(`Tab "${tab}", row ${row}: "Team" is empty.`);
    addTeam(values.team);
    if (values.dependsOn === '') continue; // a team without a dependency
    addTeam(values.dependsOn);
    const type = values.type.toLowerCase();
    if (!DEPENDENCY_TYPES.includes(type)) {
      throw new SheetError(`Tab "${tab}", row ${row}: "Type" must be ${DEPENDENCY_TYPES.join(', ')}, but is "${values.type}".`);
    }
    dependencies.push({
      team: values.team,
      dependsOn: values.dependsOn,
      type,
      frequency: toNumber(values.frequency, tab, row, 'Frequency', { min: 0 }),
      risk: toNumber(values.risk, tab, row, 'Risk', { min: 0 }),
      note: values.note,
    });
  }

  if (names.length > LIMITS.teams) throw new SheetError(`The tab "${tab}" names ${names.length} teams, but the diagram shows at most ${LIMITS.teams}.`);
  const positions = layoutTeams(names, dependencies);
  const teams = names.map((name, i) => ({ id: name, name, colour: TEAM_COLOURS[i % TEAM_COLOURS.length], position: positions[i] }));
  return { ...DEFAULT_DEPENDENCY_METHOD, teams, dependencies };
}

const stakeholderId = (i) => (i < 26 ? String.fromCharCode(65 + i) : String(i + 1));

function parseStakeholders(rows, initiative) {
  const tab = TABS.stakeholders;
  const table = readTable(rows, tab, {
    name: { header: 'stakeholder' },
    influence: { header: 'decision power', aliases: ['influence'] },
    dependency: { header: 'our need', aliases: ['dependency'] },
    alignment: { header: 'support', aliases: ['alignment'] },
    communicationIntensity: { header: 'contact', aliases: ['communication intensity'] },
  });
  if (table.length === 0) throw new SheetError(`The tab "${tab}" needs at least one stakeholder.`);
  if (table.length > LIMITS.stakeholders) throw new SheetError(`The tab "${tab}" has ${table.length} stakeholders, but the map shows at most ${LIMITS.stakeholders}.`);

  const stakeholders = table.map(({ row, values }, i) => {
    if (values.name === '') throw new SheetError(`Tab "${tab}", row ${row}: "Stakeholder" is empty.`);
    return {
      id: stakeholderId(i),
      name: values.name,
      influence: toNumber(values.influence, tab, row, 'Decision power', { min: 1, max: 5 }),
      dependency: toNumber(values.dependency, tab, row, 'Our need', { min: 1, max: 5 }),
      alignment: toNumber(values.alignment, tab, row, 'Support', { min: 1, max: 5 }),
      communicationIntensity: toNumber(values.communicationIntensity, tab, row, 'Contact', { min: 0, max: 3 }),
    };
  });
  return { initiative, tiering: DEFAULT_TIERING, stakeholders };
}

// The Skills tab is optional. A sheet without it, or a tab whose first row has no "Skill" column, has no skills analysis.
// (Google returns the first tab when a tab does not exist, so a missing tab shows up as a tab with other columns.)
function parseSkills(rows) {
  if (!rows || !(rows[0] ?? []).map(normalise).includes('skill')) return null;
  const tab = OPTIONAL_TABS.skills;
  const table = readTable(rows, tab, {
    skill: { header: 'skill' },
    team: { header: 'team' },
    current: { header: 'current' },
    needed: { header: 'needed' },
    people: { header: 'people', required: false },
  });
  if (table.length === 0) return null;
  if (table.length > LIMITS.skillRows) throw new SheetError(`The tab "${tab}" has ${table.length} rows, but the chart shows at most ${LIMITS.skillRows}.`);

  const parsed = table.map(({ row, values }) => {
    if (values.skill === '') throw new SheetError(`Tab "${tab}", row ${row}: "Skill" is empty.`);
    if (values.team === '') throw new SheetError(`Tab "${tab}", row ${row}: "Team" is empty.`);
    return {
      skill: values.skill,
      team: values.team,
      current: toNumber(values.current, tab, row, 'Current', { min: 0, max: 4 }),
      needed: toNumber(values.needed, tab, row, 'Needed', { min: 0, max: 4 }),
      people: values.people === '' ? null : toNumber(values.people, tab, row, 'People', { min: 0 }),
    };
  });
  const skills = new Set(parsed.map((r) => r.skill)).size;
  const teams = new Set(parsed.map((r) => r.team)).size;
  if (skills > LIMITS.skills) throw new SheetError(`The tab "${tab}" names ${skills} skills, but the chart shows at most ${LIMITS.skills}.`);
  if (teams > LIMITS.skillTeams) throw new SheetError(`The tab "${tab}" names ${teams} teams, but the chart shows at most ${LIMITS.skillTeams}.`);
  return { rows: parsed };
}

// The Cadences tab is optional as well. Each row is a touchpoint of the alignment cadence.
function parseCadences(rows, waitTime) {
  if (!rows || !(rows[0] ?? []).map(normalise).includes('touchpoint')) return null;
  const tab = OPTIONAL_TABS.cadences;
  const table = readTable(rows, tab, {
    touchpoint: { header: 'touchpoint' },
    format: { header: 'format' },
    interval: { header: 'interval' },
    tier: { header: 'tier', required: false },
    participants: { header: 'participants', required: false },
    purpose: { header: 'purpose', required: false },
    step: { header: 'wait time step', required: false },
  });
  if (table.length === 0) return null;
  if (table.length > LIMITS.touchpoints) throw new SheetError(`The tab "${tab}" has ${table.length} touchpoints, but the chart shows at most ${LIMITS.touchpoints}.`);

  const formats = Object.keys(CADENCE_FORMATS);
  const stepNames = new Map(waitTime.steps.map((step) => [normalise(step.name), step.name]));
  const parsed = table.map(({ row, values }) => {
    if (values.touchpoint === '') throw new SheetError(`Tab "${tab}", row ${row}: "Touchpoint" is empty.`);
    const format = formats.find((name) => normalise(name) === normalise(values.format));
    if (!format) throw new SheetError(`Tab "${tab}", row ${row}: "Format" must be ${formats.join(', ')}, but is "${values.format}".`);
    let step = null;
    if (values.step !== '') {
      step = stepNames.get(normalise(values.step)) ?? null;
      if (!step) throw new SheetError(`Tab "${tab}", row ${row}: "Wait time step" must be empty or a step of the tab "${TABS.waitTime}", but is "${values.step}".`);
    }
    return {
      row,
      touchpoint: values.touchpoint,
      format,
      interval: toNumber(values.interval, tab, row, 'Interval', { min: 1, max: 366 }),
      tier: values.tier === '' ? null : toNumber(values.tier, tab, row, 'Tier', { min: 1, max: 3 }),
      participants: values.participants,
      purpose: values.purpose,
      step,
    };
  });
  return { formats, rows: parsed };
}

// The Decisions tab is optional as well. It describes one piece of work: each row is a decision that the work needs during
// its lifetime, in order, with its Cynefin domain, its wait in days and the approval gates that it passes.
function parseDecisions(rows) {
  if (!rows || !(rows[0] ?? []).map(normalise).includes('decision')) return null;
  const tab = OPTIONAL_TABS.decisions;
  const table = readTable(rows, tab, {
    decision: { header: 'decision' },
    domain: { header: 'domain' },
    waiting: { header: 'waiting' },
    approvals: { header: 'approvals', required: false },
    note: { header: 'note', required: false },
  });
  if (table.length === 0) return null;
  if (table.length > LIMITS.decisions) throw new SheetError(`The tab "${tab}" has ${table.length} decisions, but the chart shows at most ${LIMITS.decisions}.`);

  const names = Object.keys(CYNEFIN_DOMAINS);
  const parsed = table.map(({ row, values }) => {
    if (values.decision === '') throw new SheetError(`Tab "${tab}", row ${row}: "Decision" is empty.`);
    const domain = names.find((name) => normalise(name) === normalise(values.domain));
    if (!domain) throw new SheetError(`Tab "${tab}", row ${row}: "Domain" must be ${names.join(', ')}, but is "${values.domain}".`);
    const approvals = values.approvals === '' ? 0 : toNumber(values.approvals, tab, row, 'Approvals', { min: 0, max: 5 });
    if (!Number.isInteger(approvals)) throw new SheetError(`Tab "${tab}", row ${row}: "Approvals" must be a whole number, but is "${values.approvals}".`);
    return { row, decision: values.decision, domain, waiting: toNumber(values.waiting, tab, row, 'Waiting', { min: 0 }), approvals, note: values.note };
  });
  return { rows: parsed };
}

export function parseAssessment(tabs) {
  const { name, initiative } = parseOrganisation(tabs.organisation);
  const waitTime = parseWaitTime(tabs.waitTime);
  return {
    organisation: { name },
    waitTime,
    teamDependencies: parseTeamDependencies(tabs.teamDependencies),
    stakeholderMap: parseStakeholders(tabs.stakeholders, initiative),
    skills: parseSkills(tabs.skills),
    cadences: parseCadences(tabs.cadences, waitTime),
    decisions: parseDecisions(tabs.decisions),
  };
}
