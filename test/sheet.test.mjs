import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCsv } from '../public/js/sheet/csv.js';
import { parseAssessment, SheetError } from '../public/js/sheet/parse.js';
import { extractSheetId } from '../public/js/sheet/source.js';
import { analyseWaitTime } from '../public/js/analysis/waitTime.js';
import { analyseDependencies } from '../public/js/analysis/dependencies.js';
import { analyseStakeholders } from '../public/js/analysis/stakeholders.js';

const tabs = () => ({
  organisation: parseCsv('"Property","Value"\n"Name","Acme"\n"Initiative","New checkout"\n'),
  waitTime: parseCsv('"Step","Working (days)","Waiting (days)","Wait type"\n"Triage","0.5","4","Cadence"\n"Review","1","3,5","queue"\n"Release","0.5","2",""\n'),
  teamDependencies: parseCsv('"Team","Depends on","Type","Frequency","Risk"\n"Web","Auth","Approval","2","3"\n"Web","Billing","Technical","2","2"\n"Data","","","",""\n'),
  stakeholders: parseCsv('"Stakeholder","Influence","Dependency","Alignment","Communication intensity","",""\n"Sponsor","5","5","4","3","",""\n"Legal","3","2","2","1","",""\n'),
});

test('csv: quotes, escaped quotes, line breaks in fields and CRLF', () => {
  assert.deepEqual(parseCsv('a,"b, ""c""","d\ne"\r\nf,,g'), [['a', 'b, "c"', 'd\ne'], ['f', '', 'g']]);
});

test('sheet id: accepts an ID and a link, rejects other text', () => {
  const id = '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms';
  assert.equal(extractSheetId(id), id);
  assert.equal(extractSheetId(`https://docs.google.com/spreadsheets/d/${id}/edit#gid=0`), id);
  assert.equal(extractSheetId('hello'), null);
});

test('sheet: a valid sheet becomes an assessment that the analysis accepts', () => {
  const assessment = parseAssessment(tabs());
  assert.equal(assessment.organisation.name, 'Acme');
  assert.equal(assessment.stakeholderMap.initiative, 'New checkout');

  const waitTime = analyseWaitTime(assessment.waitTime);
  assert.equal(waitTime.leadTime, 11.5);
  assert.deepEqual(waitTime.waitByType, { cadence: 4, queue: 3.5, uncategorised: 2 });

  const dependencies = analyseDependencies(assessment.teamDependencies);
  assert.equal(dependencies.totalCost, 10);
  assert.deepEqual(assessment.teamDependencies.teams.map((t) => t.name), ['Web', 'Auth', 'Billing', 'Data']);

  const stakeholders = analyseStakeholders(assessment.stakeholderMap);
  assert.deepEqual(stakeholders.stakeholders.map((s) => [s.id, s.tier]), [['A', 1], ['B', 2]]);
});

test('sheet: a missing tab (Google returns the first tab instead) is reported by its columns', () => {
  const broken = tabs();
  broken.waitTime = broken.organisation;
  assert.throws(() => parseAssessment(broken), /tab "Wait time" is missing or does not have the column "Step"/);
});

test('sheet: invalid values name the tab and the row', () => {
  const badNumber = tabs();
  badNumber.waitTime = parseCsv('Step,Working,Waiting,Wait type\nA,1,2,\nB,x,2,\n');
  assert.throws(() => parseAssessment(badNumber), /Tab "Wait time", row 3: "Working" must be a number/);

  const badType = tabs();
  badType.waitTime = parseCsv('Step,Working,Waiting,Wait type\nA,1,2,Meeting\n');
  assert.throws(() => parseAssessment(badType), /row 2: "Wait type" must be empty or one of/);

  const badRange = tabs();
  badRange.stakeholders = parseCsv('Stakeholder,Influence,Dependency,Alignment,Communication intensity\nA,6,1,1,1\n');
  assert.throws(() => parseAssessment(badRange), /"Influence" must be between 1 and 5/);

  const badDependency = tabs();
  badDependency.teamDependencies = parseCsv('Team,Depends on,Type,Frequency,Risk\nA,B,magic,1,1\n');
  assert.throws(() => parseAssessment(badDependency), SheetError);
});

test('sheet: more rows than the diagrams can show are rejected with a clear message', () => {
  const rows = (n, make) => Array.from({ length: n }, (_, i) => make(i)).join('\n');

  const steps = tabs();
  steps.waitTime = parseCsv('Step,Working,Waiting,Wait type\n' + rows(21, (i) => `S${i},1,1,`));
  assert.throws(() => parseAssessment(steps), /has 21 steps, but the chart shows at most 20/);

  const teams = tabs();
  teams.teamDependencies = parseCsv('Team,Depends on,Type,Frequency,Risk\n' + rows(17, (i) => `T${i},T${i + 1},Technical,1,1`));
  assert.throws(() => parseAssessment(teams), /names 18 teams, but the diagram shows at most 16/);

  const dependencies = tabs();
  dependencies.teamDependencies = parseCsv('Team,Depends on,Type,Frequency,Risk\n' + rows(41, () => 'A,B,Technical,1,1'));
  assert.throws(() => parseAssessment(dependencies), /has 41 rows, but the diagram shows at most 40/);

  const people = tabs();
  people.stakeholders = parseCsv('Stakeholder,Influence,Dependency,Alignment,Communication intensity\n' + rows(21, (i) => `P${i},3,3,3,1`));
  assert.throws(() => parseAssessment(people), /has 21 stakeholders, but the map shows at most 20/);

  const atLimit = tabs();
  atLimit.waitTime = parseCsv('Step,Working,Waiting,Wait type\n' + rows(20, (i) => `S${i},1,1,`));
  assert.equal(parseAssessment(atLimit).waitTime.steps.length, 20);
});

test('skills: the optional tab is parsed, analysed and may be missing', async () => {
  const { analyseSkills } = await import('../public/js/analysis/skills.js');
  assert.equal(parseAssessment(tabs()).skills, null);
  // Google returns the first tab for an unknown tab name, which must count as missing.
  assert.equal(parseAssessment({ ...tabs(), skills: tabs().organisation }).skills, null);

  const withSkills = {
    ...tabs(),
    skills: parseCsv('Skill,Team,Current,Needed,People\nKubernetes,Platform,3,3,1\nKubernetes,Web,1,2,0\nSecurity,Platform,1,3,2\nSecurity,Web,2,2,\nDesign,Web,4,2,3\n'),
  };
  const skills = parseAssessment(withSkills).skills;
  assert.equal(skills.rows.length, 5);

  const result = analyseSkills(skills);
  assert.deepEqual(result.teams, ['Platform', 'Web']);
  // Security has the largest gap (2), then Kubernetes (1), then Design (0).
  assert.deepEqual(result.skills.map((s) => [s.name, s.gap]), [['Security', 2], ['Kubernetes', 1], ['Design', 0]]);
  assert.equal(result.totalGap, 3);
  assert.equal(result.gapCount, 2);
  // Only Platform has exactly one person with Kubernetes. Two, none or an unknown number of people is no single point.
  assert.deepEqual(result.singlePoints, [{ skill: 'Kubernetes', team: 'Platform' }]);
  assert.equal(result.skills.find((s) => s.name === 'Kubernetes').cells.get('Web').singlePoint, false);
  assert.equal(result.skills.find((s) => s.name === 'Security').cells.get('Web').singlePoint, false);
  assert.equal(result.skills.find((s) => s.name === 'Design').cells.get('Web').gap, 0);
});

test('skills: invalid levels and limits are reported with tab and row', () => {
  const bad = { ...tabs(), skills: parseCsv('Skill,Team,Current,Needed\nA,T,5,2\n') };
  assert.throws(() => parseAssessment(bad), /Tab "Skills", row 2: "Current" must be between 0 and 4, but is 5/);
  const rows = Array.from({ length: 21 }, (_, i) => `S${i},T,1,1`).join('\n');
  assert.throws(() => parseAssessment({ ...tabs(), skills: parseCsv(`Skill,Team,Current,Needed\n${rows}\n`) }), /names 21 skills, but the chart shows at most 20/);
});

test('cadences: the optional tab is parsed, linked to wait time steps and analysed', async () => {
  const { analyseCadences } = await import('../public/js/analysis/cadences.js');
  assert.equal(parseAssessment(tabs()).cadences, null);
  assert.equal(parseAssessment({ ...tabs(), cadences: tabs().organisation }).cadences, null);

  const withCadences = {
    ...tabs(),
    cadences: parseCsv('Touchpoint,Format,Interval (days),Tier,Participants,Purpose,Wait time step\nSteering,review meeting,28,1,Sponsor,Decide,Triage\nDaily review slot,Working session,1,,Team,Review code,review\nStatus note,Written update,7,2,,,\n'),
  };
  const assessment = parseAssessment(withCadences);
  assert.equal(assessment.cadences.rows.length, 3);
  assert.equal(assessment.cadences.rows[0].format, 'Review meeting');
  assert.equal(assessment.cadences.rows[1].step, 'Review');

  const result = analyseCadences(assessment.cadences, assessment.waitTime);
  // Tier 1 first, then tier 2, then touchpoints without tier.
  assert.deepEqual(result.touchpoints.map((t) => t.touchpoint), ['Steering', 'Status note', 'Daily review slot']);
  assert.equal(result.touchpoints[0].days.length, 3); // days 28, 56 and 84 of 91
  assert.deepEqual(result.tiers.map((t) => [t.tier, t.count]), [[1, 1], [2, 1], [null, 1]]);
  assert.equal(result.perMonth, Math.round((30 / 28 + 30 / 7 + 30) * 10) / 10);
  // Triage waits 4 days for a touchpoint every 28 days: within the cycle. Review waits 3.5 days for a daily slot: longer.
  assert.deepEqual(result.waits.map((w) => [w.step, w.waiting, w.longerThanCycle]), [['Triage', 4, false], ['Review', 3.5, true]]);
  assert.equal(result.longerThanCycle, 1);
});

test('cadences: invalid format, tier, interval and step are reported with tab and row', () => {
  const base = (rows) => ({ ...tabs(), cadences: parseCsv(`Touchpoint,Format,Interval,Tier,Wait time step\n${rows}\n`) });
  assert.throws(() => parseAssessment(base('A,Meeting,7,,')), /Tab "Cadences", row 2: "Format" must be Written update, Review meeting, Working session, Informal touchpoint, but is "Meeting"/);
  assert.throws(() => parseAssessment(base('A,Written update,0,,')), /"Interval" must be between 1 and 366, but is 0/);
  assert.throws(() => parseAssessment(base('A,Written update,7,4,')), /"Tier" must be between 1 and 3, but is 4/);
  assert.throws(() => parseAssessment(base('A,Written update,7,,Deploy')), /"Wait time step" must be empty or a step of the tab "Wait time", but is "Deploy"/);
  const rows = Array.from({ length: 31 }, (_, i) => `T${i},Written update,7,,`).join('\n');
  assert.throws(() => parseAssessment(base(rows)), /has 31 touchpoints, but the chart shows at most 30/);
});

test('domains: the optional tab is parsed and decision gates in complex or chaotic domains are flagged', async () => {
  const { analyseDomains } = await import('../public/js/analysis/domains.js');
  assert.equal(parseAssessment(tabs()).domains, null);
  assert.equal(parseAssessment({ ...tabs(), domains: tabs().organisation }).domains, null);

  const waitTime = parseCsv('Step,Working,Waiting,Wait type\nTriage,0.5,4,Decision gate\nReview,1,3,Decision gate\nRelease,0.5,2,Queue\n');
  const withDomains = { ...tabs(), waitTime, domains: parseCsv('Step,Domain,Note\ntriage,complex,Unclear problem\nReview,Clear,\n') };
  const assessment = parseAssessment(withDomains);
  assert.deepEqual(assessment.domains.rows.map((r) => [r.step, r.domain]), [['Triage', 'Complex'], ['Review', 'Clear']]);

  const result = analyseDomains(assessment.domains, assessment.waitTime);
  const byName = Object.fromEntries(result.domains.map((d) => [d.domain, d]));
  assert.equal(byName.Complex.steps.length, 1);
  assert.equal(byName.Unclassified.steps.length, assessment.waitTime.steps.length - 2);
  assert.equal(result.classified, 2);
  // Triage is a decision gate in the complex domain. Review is a gate in the clear domain, which is not flagged.
  assert.deepEqual(result.flagged.map((f) => [f.step, f.domain, f.waiting]), [['Triage', 'Complex', 4]]);
  assert.equal(result.flaggedWaiting, 4);
});

test('domains: unknown steps, domains and duplicates are reported with tab and row', () => {
  const base = (rows) => ({ ...tabs(), domains: parseCsv(`Step,Domain\n${rows}\n`) });
  assert.throws(() => parseAssessment(base('Deploy,Complex')), /Tab "Domains", row 2: "Step" must be a step of the tab "Wait time", but is "Deploy"/);
  assert.throws(() => parseAssessment(base('Triage,Simple')), /"Domain" must be Clear, Complicated, Complex, Chaotic, Confused, but is "Simple"/);
  assert.throws(() => parseAssessment(base('Triage,Complex\nTriage,Clear')), /Tab "Domains", row 3: The step "Triage" is listed twice/);
});
