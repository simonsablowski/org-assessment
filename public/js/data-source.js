// The only place that knows where the assessment data comes from.
// Every source returns the same object:
//   { organisation, waitTime, teamDependencies, stakeholderMap }
// For the JSON source each part is read from its own file in public/data/.
// Paths are resolved relative to this module, so the app also works from a sub-path such as GitHub Pages.

import { config } from './config.js';

async function loadJson(file) {
  const url = new URL(config.json.directory + file, import.meta.url);
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not load ${file} (HTTP ${response.status})`);
  return response.json();
}

const sources = {
  json: async () => {
    const [organisation, waitTime, teamDependencies, stakeholderMap] = await Promise.all([
      loadJson('organisation.json'),
      loadJson('wait-time.json'),
      loadJson('team-dependencies.json'),
      loadJson('stakeholder-map.json'),
    ]);
    return { organisation, waitTime, teamDependencies, stakeholderMap };
  },

  // Step 2: read the same parts from a Google Sheet.
  sheet: async () => {
    throw new Error('The Google Sheet data source is not implemented yet.');
  },
};

export async function loadAssessment() {
  const load = sources[config.source];
  if (!load) throw new Error(`Unknown data source: ${config.source}`);
  return load();
}
