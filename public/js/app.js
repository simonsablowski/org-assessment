import { h } from './dom.js';
import { loadAssessment } from './data-source.js';
import { renderWaitTime, renderWaitTypes } from './views/waitTime.js';
import { renderDependencies } from './views/dependencies.js';
import { renderStakeholders } from './views/stakeholders.js';

const routes = [
  { path: 'wait-time', label: 'Wait time analysis', render: (d) => renderWaitTime(d.waitTime) },
  { path: 'wait-types', label: 'Wait types', render: (d) => renderWaitTypes(d.waitTime) },
  { path: 'dependencies', label: 'Dependency analysis', render: (d) => renderDependencies(d.teamDependencies) },
  { path: 'stakeholders', label: 'Stakeholder map', render: (d) => renderStakeholders(d.stakeholderMap) },
];

const nav = document.querySelector('#nav');
const main = document.querySelector('#view');

function currentRoute() {
  const path = location.hash.replace(/^#\/?/, '');
  return routes.find((r) => r.path === path) ?? routes[0];
}

async function start() {
  let data;
  try {
    data = await loadAssessment();
  } catch (error) {
    main.replaceChildren(h('div', { class: 'banner error' }, `The data could not be loaded. ${error.message}`));
    return;
  }
  document.querySelector('#organisation').textContent = data.organisation.name;

  const show = () => {
    const route = currentRoute();
    nav.replaceChildren(...routes.map((r) => h('a', { href: `#/${r.path}`, 'aria-current': r === route ? 'page' : null }, r.label)));
    main.replaceChildren(route.render(data));
  };
  window.addEventListener('hashchange', show);
  show();
}

start();
