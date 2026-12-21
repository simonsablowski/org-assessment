// The only place that knows where the assessment data comes from.
// Every source returns the same object:
//   { organisation, waitTime, teamDependencies, stakeholderMap }
// Which source is used depends on the address:
//   ?sheet=<ID or link>     a Google Sheet that anyone with the link can view
//   ?organisation=<key>     an entry of data/organisations.json (a Google Sheet or a folder of JSON files)
//   (nothing)               no data is loaded and the start page is shown
// Paths are resolved relative to this module, so the app also works from a sub-path such as GitHub Pages.

import { config } from './config.js';
import { extractSheetId, loadSheet } from './sheet/source.js';
import { SheetError } from './sheet/parse.js';

async function loadJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not load ${url.pathname.split('/').slice(-2).join('/')} (HTTP ${response.status})`);
  return response.json();
}

async function loadJsonDirectory(directory) {
  const base = new URL(config.dataDirectory + directory, import.meta.url);
  const [organisation, waitTime, teamDependencies, stakeholderMap] = await Promise.all(
    ['organisation', 'wait-time', 'team-dependencies', 'stakeholder-map'].map((name) => loadJson(new URL(`${name}.json`, base))),
  );
  return { organisation, waitTime, teamDependencies, stakeholderMap };
}

async function loadOrganisation(key) {
  const organisations = await loadJson(new URL(config.organisationsFile, import.meta.url));
  const entry = Object.hasOwn(organisations, key) ? organisations[key] : null;
  if (!entry) throw new SheetError(`There is no organisation "${key}".`);
  return entry.source === 'sheet' ? loadSheet(entry.sheetId) : loadJsonDirectory(entry.directory);
}

// Returns null when the address names no data, so that the start page can be shown.
export async function loadAssessment(params) {
  if (params.has('organisation')) return loadOrganisation(params.get('organisation'));
  if (params.has('sheet')) {
    const sheetId = extractSheetId(params.get('sheet'));
    if (!sheetId) throw new SheetError('That is not a Google Sheet ID or link.');
    return loadSheet(sheetId);
  }
  return null;
}
