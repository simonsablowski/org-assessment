import { h } from '../dom.js';
import { exportButtons } from '../export.js';

// Remembered while the visitor moves between pages.
let legendHidden = false;

// The row with the page title and the buttons on its right. When a layout is given, a button hides and shows the legend
// boxes beside the chart, and the chart uses the whole width while they are hidden.
export function pageHead(title, layout) {
  const tools = h('div', { class: 'page-tools' });
  if (layout) {
    const button = h('button', { type: 'button', class: 'export-button' });
    const apply = () => {
      layout.classList.toggle('legend-hidden', legendHidden);
      button.textContent = legendHidden ? 'Show legend' : 'Hide legend';
      button.setAttribute('aria-pressed', String(legendHidden));
    };
    button.addEventListener('click', () => {
      legendHidden = !legendHidden;
      apply();
    });
    apply();
    tools.append(button);
  }
  tools.append(exportButtons());
  return h('div', { class: 'page-head' }, h('h2', {}, title), tools);
}

// One sentence below the title (or the toggle) that says what the chart shows.
export const describe = (text) => h('p', { class: 'muted' }, text);
