import { h } from './dom.js';

// A box of the legend side panel. The rows share the look of the "Levels" box: a light line between the rows and
// the term in the first column. A row is [term, text]. A term that is a string is written in bold, and a node
// (for example a swatch with a name) is used as it is.
const cell = (value, className) => h('td', { class: className ?? null }, ...(Array.isArray(value) ? value : [value]));

export function legendPanel(title, rows, { wrapTerms = false } = {}) {
  return h('div', { class: 'panel' }, h('h3', {}, title),
    h('table', { class: wrapTerms ? 'table legend-table legend-wrap' : 'table legend-table' },
      h('tbody', {}, ...rows.filter(Boolean).map(([term, ...texts]) => h('tr', {},
        cell(typeof term === 'string' ? h('strong', {}, term) : term, 'legend-term'),
        ...texts.map((text) => cell(text)))))));
}
