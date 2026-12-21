import { h } from './dom.js';
import { loadAssessment } from './data-source.js';
import { renderStart } from './views/start.js';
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
const organisation = document.querySelector('#organisation');
const params = new URLSearchParams(location.search);

function currentRoute() {
  const path = location.hash.replace(/^#\/?/, '');
  return routes.find((r) => r.path === path) ?? routes[0];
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
  organisation.textContent = data.organisation.name;
  // The link back to the start page only makes sense when the visitor chose the sheet.
  const startLink = params.has('sheet') ? h('a', { class: 'start-link', href: location.pathname }, 'Open another sheet') : null;

  const show = () => {
    const route = currentRoute();
    nav.replaceChildren(...routes.map((r) => h('a', { href: `#/${r.path}`, 'aria-current': r === route ? 'page' : null }, r.label)), ...(startLink ? [startLink] : []));
    main.replaceChildren(route.render(data));
  };
  window.addEventListener('hashchange', show);
  show();
}

start();
