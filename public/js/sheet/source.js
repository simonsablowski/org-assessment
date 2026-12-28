// Reads the four tabs of a Google Sheet that anyone with the link can view, using Google's CSV export.
// This works from the browser without a backend. Parsing happens in parse.js.

import { parseCsv } from './csv.js';
import { parseAssessment, SheetError, TABS, OPTIONAL_TABS } from './parse.js';

// Accepts a sheet ID or a link such as https://docs.google.com/spreadsheets/d/<ID>/edit.
export function extractSheetId(input) {
  const text = String(input ?? '').trim();
  const fromLink = text.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
  if (fromLink) return fromLink[1];
  return /^[a-zA-Z0-9_-]{20,}$/.test(text) ? text : null;
}

const CANNOT_READ = 'The Google Sheet could not be read. Check the ID and that the sheet is shared so that anyone with the link can view it.';

async function fetchTab(sheetId, tab) {
  const url = `https://docs.google.com/spreadsheets/d/${encodeURIComponent(sheetId)}/gviz/tq?tqx=out:csv&headers=1&sheet=${encodeURIComponent(tab)}`;
  let response;
  try {
    response = await fetch(url);
  } catch {
    throw new SheetError(CANNOT_READ);
  }
  if (!response.ok) throw new SheetError(CANNOT_READ);
  return parseCsv(await response.text());
}

export async function loadSheet(sheetId) {
  const entries = await Promise.all(Object.entries(TABS).map(async ([key, tab]) => [key, await fetchTab(sheetId, tab)]));
  // Optional tabs never stop the assessment from loading; a tab that cannot be read counts as missing.
  const optional = await Promise.all(Object.entries(OPTIONAL_TABS).map(async ([key, tab]) => [key, await fetchTab(sheetId, tab).catch(() => null)]));
  return parseAssessment(Object.fromEntries([...entries, ...optional]));
}
