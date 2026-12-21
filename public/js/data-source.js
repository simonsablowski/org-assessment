// The only place that knows where the assessment data comes from.
// Every source returns the same shape as public/data/sample.json.
// Paths are resolved relative to this module, so the app also works from a sub-path such as GitHub Pages.

import { config } from './config.js';

async function loadJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not load ${url} (HTTP ${response.status})`);
  return response.json();
}

const sources = {
  json: () => loadJson(new URL(config.json.url, import.meta.url)),

  // Step 2: read the same data shape from a Google Sheet.
  sheet: async () => {
    throw new Error('The Google Sheet data source is not implemented yet.');
  },
};

export async function loadAssessment() {
  const load = sources[config.source];
  if (!load) throw new Error(`Unknown data source: ${config.source}`);
  return load();
}
