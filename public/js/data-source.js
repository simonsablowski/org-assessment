// The only place that knows where the assessment data comes from.
// Every source returns the same object:
//   { organisation, waitTime, teamDependencies, stakeholderMap }
// Which source is used depends on the address:
//   ?sheet=<ID or link>     a Google Sheet that anyone with the link can view
//   ?organisation=<key>     an entry of data/organisations.json, which names a Google Sheet
//   (nothing)               no data is loaded and the start page is shown
// Paths are resolved relative to this module, so the app also works from a sub-path such as GitHub Pages.

import { config } from './config.js';
import { extractSheetId, loadSheet } from './sheet/source.js';
import { SheetError } from './sheet/parse.js';

async function loadOrganisations() {
  const url = new URL(config.organisationsFile, import.meta.url);
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not load the list of organisations (HTTP ${response.status})`);
  return response.json();
}

async function loadOrganisation(key) {
  const organisations = await loadOrganisations();
  const entry = Object.hasOwn(organisations, key) ? organisations[key] : null;
  if (!entry) throw new SheetError(`There is no organisation "${key}".`);
  return loadSheet(entry.sheetId);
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
