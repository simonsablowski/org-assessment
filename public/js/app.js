import { h } from './dom.js';
import { loadAssessment } from './data-source.js';
import { renderStart } from './views/start.js';
import { renderWaitTime } from './views/waitTime.js';
import { renderDependencies } from './views/dependencies.js';
import { renderStakeholders } from './views/stakeholders.js';
import { renderSkills } from './views/skills.js';
import { renderCadences } from './views/cadences.js';
import { renderDecisions } from './views/decisions.js';
import { renderReport } from './views/report.js';
import { fitCharts } from './fit.js';
import { icon } from './icons.js';
import { VERSION, REPOSITORY } from './version.js';
import { initThemeSwitch } from './theme.js';

const analyses = [
  { path: 'wait-time', label: 'Wait time', title: 'Wait time', icon: 'clock', render: (d) => renderWaitTime(d.waitTime) },
  { path: 'decisions', label: 'Decisions', title: 'Decision', icon: 'decision', render: (d) => renderDecisions(d.decisions), available: (d) => d.decisions !== null },
  { path: 'dependencies', label: 'Dependencies', title: 'Dependency', icon: 'network', render: (d) => renderDependencies(d.teamDependencies) },
  { path: 'skills', label: 'Skills', title: 'Skills', icon: 'pie', render: (d) => renderSkills(d.skills), available: (d) => d.skills !== null },
  { path: 'stakeholders', label: 'Stakeholders', title: 'Stakeholder', icon: 'users', render: (d) => renderStakeholders(d.stakeholderMap) },
  { path: 'cadences', label: 'Cadences', title: 'Cadence', icon: 'calendar', render: (d) => renderCadences(d.cadences, d.waitTime), available: (d) => d.cadences !== null },
];
// The report is the last page. It is built from the analyses that have data.
const isAvailable = (data) => (route) => route.available?.(data) ?? true;
const routes = [
  ...analyses,
  { path: 'report', label: 'Report', icon: 'document', render: (d) => renderReport(d, analyses.filter(isAvailable(d))) },
];

initThemeSwitch(document.querySelector('#theme-switch'));
const nav = document.querySelector('#nav');
const main = document.querySelector('#view');
for (const element of document.querySelectorAll('[data-icon]')) element.prepend(icon(element.dataset.icon));
const versionLink = document.querySelector('#version');
versionLink.textContent = `v${VERSION}`;
document.querySelector('#version-link').href = REPOSITORY;

// Every chart that a view puts on the page is cropped to its content. It is cropped again when the fonts have loaded,
// because the width of the text changes then.
new MutationObserver(() => fitCharts(main)).observe(main, { childList: true, subtree: true });
document.fonts?.ready.then(() => fitCharts(main));
const title = document.querySelector('#title');
const sidebar = document.querySelector('#sidebar');
const menuButton = document.querySelector('#menu-button');
const params = new URLSearchParams(location.search);

function currentRoute(available) {
  const path = location.hash.replace(/^#\/?/, '');
  return available.find((r) => r.path === path) ?? available[0];
}

async function start() {
  let data;
  try {
    data = await loadAssessment(params);
  } catch (error) {
    main.replaceChildren(h('div', { class: 'banner error' }, error.message), h('p', {}, h('a', { href: location.pathname }, 'Back to the start page')));
    return;
  }
  if (!data) {
    main.replaceChildren(renderStart());
    return;
  }
  // Text is measured to fit it into boxes, so the fonts must be loaded first (but never wait long).
  await Promise.race([document.fonts.ready, new Promise((resolve) => setTimeout(resolve, 1500))]);
  title.textContent = data.organisation.name;
  title.title = data.organisation.name;
  document.title = `${data.organisation.name} | Organisational assessment`;
  // The link back to the start page only makes sense when the visitor chose the sheet.
  const startLink = params.has('sheet') ? h('a', { class: 'start-link', href: location.pathname }, 'Open another sheet') : null;

  // On small screens the navigation is hidden behind a menu button.
  const setMenu = (open) => {
    sidebar.classList.toggle('open', open);
    menuButton.setAttribute('aria-expanded', String(open));
  };
  menuButton.hidden = false;
  menuButton.addEventListener('click', () => setMenu(!sidebar.classList.contains('open')));

  const show = () => {
    setMenu(false);
    const available = routes.filter((r) => r.available?.(data) ?? true);
    const route = currentRoute(available);
    nav.replaceChildren(...available.map((r) => h('a', { href: `#/${r.path}`, 'aria-current': r === route ? 'page' : null }, icon(r.icon), r.label)), ...(startLink ? [startLink] : []));
    main.replaceChildren(route.render(data));
  };
  window.addEventListener('hashchange', show);
  show();
}

start();
