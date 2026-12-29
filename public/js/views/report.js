// The report: every analysis of the organisation on one printable document, for people who do not use the app.
//
// The report is built from the pages themselves. Each page is drawn off screen, every view of it is shown in turn, and the
// chart, the boxes, the tables and the legend panels are copied into the report. The charts of the report are therefore
// exactly the charts of the app. The PDF file is made by the print function of the browser ("Save as PDF"), because the
// app has no server and no libraries.

import { h } from '../dom.js';
import { fitCharts } from '../fit.js';
import { analyseWaitTime } from '../analysis/waitTime.js';
import { analyseDependencies, buildMatrix } from '../analysis/dependencies.js';
import { analyseStakeholders } from '../analysis/stakeholders.js';
import { analyseSkills } from '../analysis/skills.js';
import { analyseDecisions } from '../analysis/decisions.js';
import { analyseCadences } from '../analysis/cadences.js';
import { ANALYSIS_TEXTS, OVERALL_QUESTIONS, SCALES } from '../report-texts.js';

const MAX_CHART_HEIGHT = 440;
const frame = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const days = (n) => plural(Math.round(n * 10) / 10, 'day');
const percent = (share) => `${Math.round(share * 100)}%`;

// ---- capturing the views --------------------------------------------------------------------------------------------

// Draws one page off screen and returns what each of its views shows.
async function capture(route, data) {
  const host = h('div', { class: 'report-capture', 'aria-hidden': 'true' });
  document.body.append(host);
  const page = route.render(data);
  host.append(page);
  await frame();

  const buttons = [...page.querySelectorAll('.toggle button')];
  const views = [];
  for (const button of buttons.length ? buttons : [null]) {
    button?.click();
    await frame();
    fitCharts(host);
    await frame();
    const stack = page.querySelector('.chart-stack').cloneNode(true);
    stack.classList.add('stacked');
    // The tables go below the chart, with the legend, so that the chart and its boxes fit on one page.
    const tables = [...stack.querySelectorAll(':scope > .table-box')].filter((table) => !table.hidden);
    for (const table of stack.querySelectorAll(':scope > .table-box')) table.remove();
    const panels = [...page.querySelectorAll('.side > .panel')].map((panel) => panel.cloneNode(true));
    views.push({ label: button?.textContent ?? null, description: page.querySelector(':scope > p.muted')?.textContent ?? '', stack, tables, panels });
  }
  host.remove();
  return views;
}

// ---- the key findings -----------------------------------------------------------------------------------------------

function findings(data) {
  const out = [];

  const wait = analyseWaitTime(data.waitTime);
  const longest = [...data.waitTime.steps].sort((a, b) => b.waiting - a.waiting)[0];
  const types = Object.entries(wait.waitByType).filter(([type]) => type !== 'uncategorised').sort((a, b) => b[1] - a[1]);
  let text = `A piece of work takes ${days(wait.leadTime)} from start to finish. It is worked on for ${days(wait.working)} and waits for ${days(wait.waiting)}, so the flow efficiency is ${percent(wait.flowEfficiency)}.`;
  if (longest && longest.waiting > 0) text += ` The longest wait is before "${longest.name}" (${days(longest.waiting)}).`;
  if (types.length && wait.waiting > 0) {
    const [type, total] = types[0];
    text += ` The largest share of the waiting, ${percent(total / wait.waiting)}, has the wait type ${data.waitTime.waitTypes[type]?.name ?? type}.`;
  }
  out.push({ label: 'Wait time', text });

  const dependencies = analyseDependencies(data.teamDependencies);
  const matrix = buildMatrix(dependencies);
  const mutual = matrix.cells.flat().filter((cell) => cell?.mutual).length / 2;
  const top = dependencies.teams[0];
  let dependencyText = `The coordination cost of all dependencies is ${dependencies.totalCost}.`;
  if (top) dependencyText += ` ${top.name} carries the highest cost (${top.total}).`;
  if (mutual > 0) dependencyText += ` ${plural(mutual, 'pair')} of teams depend on each other.`;
  out.push({ label: 'Dependencies', text: dependencyText });

  const stakeholders = analyseStakeholders(data.stakeholderMap);
  const tierOne = stakeholders.byTier[1].map((s) => s.name);
  out.push({
    label: 'Stakeholders',
    text: `${plural(stakeholders.stakeholders.length, 'stakeholder')} were assessed. ${tierOne.length ? `${plural(tierOne.length, 'stakeholder')} ${tierOne.length === 1 ? 'is' : 'are'} in tier 1 and need the most attention: ${tierOne.join(', ')}.` : 'No stakeholder is in tier 1.'}`,
  });

  if (data.skills) {
    const skills = analyseSkills(data.skills);
    out.push({
      label: 'Skills',
      text: `${plural(skills.gapCount, 'gap')} between the current and the needed level add up to a total gap of ${skills.totalGap}. ${plural(skills.singlePoints.length, 'single point')} of failure ${skills.singlePoints.length === 1 ? 'was' : 'were'} found.`,
    });
  }

  if (data.decisions) {
    const decisions = analyseDecisions(data.decisions);
    out.push({
      label: 'Decisions',
      text: `${plural(decisions.decisions.length, 'decision')} wait ${days(decisions.totalWaiting)} in total and pass ${plural(decisions.approvals, 'approval gate')}. ${decisions.flagged.length ? `${plural(decisions.flagged.length, 'decision')} ${decisions.flagged.length === 1 ? 'does' : 'do'} not fit the domain and ${decisions.flagged.length === 1 ? 'is' : 'are'} flagged.` : 'No decision is flagged.'}`,
    });
  }

  if (data.cadences) {
    const cadences = analyseCadences(data.cadences, data.waitTime);
    out.push({
      label: 'Cadences',
      text: `${plural(cadences.touchpoints.length, 'touchpoint')} take place, about ${cadences.perMonth} contacts per month. ${cadences.longerThanCycle ? `${plural(cadences.longerThanCycle, 'wait')} ${cadences.longerThanCycle === 1 ? 'is' : 'are'} longer than the cycle of the touchpoint that it waits for.` : 'No wait is longer than the cycle of its touchpoint.'}`,
    });
  }
  return out;
}

// ---- the document ---------------------------------------------------------------------------------------------------

const scaleTable = (title, rows, lead = '') => h('div', { class: 'table-box' }, h('h3', {}, title),
  h('table', { class: 'table' }, h('tbody', {}, ...rows.map(([label, meaning]) => h('tr', {}, h('th', { scope: 'row', class: 'narrow' }, label), h('td', {}, lead + meaning))))));

function viewBlock(view) {
  // The chart is shown at its own size, so that its text has the same size as in the app.
  for (const svg of view.stack.querySelectorAll('svg.chart')) svg.removeAttribute('style');
  const chart = view.stack.querySelector('svg.chart');
  const box = chart?.viewBox.baseVal;
  // A chart is shown at its own size, but never taller than a page leaves room for.
  if (chart && box?.width) chart.style.width = `${Math.round(Math.min(box.width, (box.width / box.height) * MAX_CHART_HEIGHT))}px`;
  return h('div', { class: 'report-view' },
    h('div', { class: 'report-figure' },
      view.label ? h('h3', { class: 'report-view-title' }, view.label) : null,
      view.description ? h('p', { class: 'report-description' }, view.description) : null,
      view.stack),
    ...view.tables,
    view.panels.length ? h('div', { class: 'report-legend' }, h('h4', {}, 'How to read this analysis'), h('div', { class: 'report-panels' }, ...view.panels)) : null);
}

function analysisSection(route, views) {
  const text = ANALYSIS_TEXTS[route.path];
  return h('section', { class: 'report-section' },
    h('h2', {}, `${route.title ?? route.label} analysis`),
    text ? h('div', { class: 'report-purpose' }, h('h3', {}, 'What this analysis shows'), h('p', {}, text.purpose)) : null,
    ...views.map(viewBlock),
    text ? h('div', { class: 'report-questions' }, h('h3', {}, 'Questions for the discussion'), h('ul', {}, ...text.questions.map((q) => h('li', {}, q)))) : null);
}

export async function buildReport(data, routes) {
  const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  document.documentElement.style.setProperty('--report-footer', `"${data.organisation.name.replace(/["\\]/g, '')} | Organisational assessment | ${today}"`);

  const sections = [];
  for (const route of routes) sections.push(analysisSection(route, await capture(route, data)));

  const cover = h('section', { class: 'report-cover' },
    h('p', { class: 'report-kicker' }, 'Organisational assessment'),
    h('h1', {}, data.organisation.name),
    h('p', { class: 'report-initiative' }, `Initiative: ${data.stakeholderMap.initiative}`),
    h('p', { class: 'report-date' }, today),
    h('p', { class: 'report-contact' }, 'Simon Sablowski, contact@simsab.net'));

  const summary = h('section', { class: 'report-section' },
    h('h2', {}, 'Key findings'),
    h('dl', { class: 'report-findings' }, ...findings(data).flatMap((f) => [h('dt', {}, f.label), h('dd', {}, f.text)])),
    h('div', { class: 'report-questions' }, h('h3', {}, 'Questions for the whole assessment'), h('ul', {}, ...OVERALL_QUESTIONS.map((q) => h('li', {}, q)))));

  const appendix = h('section', { class: 'report-section' },
    h('h2', {}, 'Scales and definitions'),
    h('p', { class: 'report-description' }, 'The data of this report was collected with the following scales.'),
    h('div', { class: 'report-scales' },
      scaleTable('Wait types', SCALES.waitTypes, 'The work waits '),
      scaleTable('Dependency frequency (1 to 3)', SCALES.frequency),
      scaleTable('Dependency risk (1 to 3)', SCALES.risk),
      scaleTable('Skill level (0 to 4)', SCALES.skillLevels),
      scaleTable('Stakeholder scores', SCALES.stakeholderAspects),
      scaleTable('Stakeholder influence (1 to 5)', SCALES.influence),
      scaleTable('Stakeholder dependency (1 to 5)', SCALES.dependency),
      scaleTable('Stakeholder alignment (1 to 5)', SCALES.alignment)));

  return [cover, summary, ...sections, appendix];
}

// The page of the report: a short bar with the print button, then the document.
export function renderReport(data, routes) {
  const document_ = h('div', { class: 'report-document' }, h('p', { class: 'muted' }, 'The report is being prepared.'));
  const print = h('button', { type: 'button', class: 'export-button primary' }, 'Save as PDF');
  print.addEventListener('click', () => window.print());
  buildReport(data, routes).then(
    (parts) => document_.replaceChildren(...parts),
    (error) => document_.replaceChildren(h('div', { class: 'banner error' }, `The report could not be built: ${error.message}`)));
  return h('section', { class: 'report' },
    h('div', { class: 'page-head report-bar' }, h('h2', {}, 'Report'), h('div', { class: 'page-tools' }, print)),
    h('p', { class: 'muted report-hint' }, 'This report contains every analysis of the organisation. Choose "Save as PDF" as the destination in the print dialog.'),
    document_);
}
