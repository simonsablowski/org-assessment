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

test('sheet: the optional "Complete and accurate" column is read and analysed', () => {
  const withValues = tabs();
  withValues.waitTime = parseCsv('Step,Working (days),Waiting (days),Wait type,Complete and accurate (%)\nA,1,2,,90\nB,1,1,,"80 %"\nC,1,1,,\n');
  const steps = parseAssessment(withValues).waitTime.steps;
  assert.deepEqual(steps.map((s) => s.completeAccurate), [90, 80, undefined]);

  const result = analyseWaitTime(parseAssessment(withValues).waitTime);
  assert.equal(result.completeAccurate.steps, 2);
  assert.equal(result.completeAccurate.rolled, 72);
  assert.equal(result.completeAccurate.lowest.name, 'B');

  // Sheets without the column keep working.
  assert.equal(analyseWaitTime(parseAssessment(tabs()).waitTime).completeAccurate, null);

  const bad = tabs();
  bad.waitTime = parseCsv('Step,Working,Waiting,Wait type,Complete and accurate\nA,1,2,,120\n');
  assert.throws(() => parseAssessment(bad), /"Complete and accurate" must be between 0 and 100, but is 120/);
});
