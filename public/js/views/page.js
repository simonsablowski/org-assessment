import { h } from '../dom.js';
import { exportButtons } from '../export.js';

// The layout whose legend drawer is open (there is at most one).
let openLayout = null;
let openButton = null;

function closeDrawer() {
  if (!openLayout) return;
  openLayout.classList.remove('legend-open');
  openButton?.setAttribute('aria-expanded', 'false');
  openLayout = null;
  openButton = null;
}

document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeDrawer(); });
document.addEventListener('click', (event) => {
  if (openLayout && !openLayout.querySelector('.side').contains(event.target) && !openButton.contains(event.target)) closeDrawer();
});

// The row with the page title and the buttons on its right. When a layout is given, a "Legend" button slides the legend
// boxes in from the right edge, and a close button, the Escape key or a click outside closes them again.
export function pageHead(title, layout) {
  const tools = h('div', { class: 'page-tools' });
  if (layout) {
    const button = h('button', { type: 'button', class: 'export-button', 'aria-expanded': 'false' }, 'Legend');
    const close = h('button', { type: 'button', class: 'drawer-close', 'aria-label': 'Close legend' }, '\u00d7');
    close.addEventListener('click', closeDrawer);
    layout.append(close);
    button.addEventListener('click', () => {
      const wasOpen = openLayout === layout;
      closeDrawer();
      if (wasOpen) return;
      layout.classList.add('legend-open');
      button.setAttribute('aria-expanded', 'true');
      openLayout = layout;
      openButton = button;
    });
    tools.append(button);
  }
  tools.append(exportButtons());
  return h('div', { class: 'page-head' }, h('h2', {}, title), tools);
}

// One sentence below the title (or the toggle) that says what the chart shows.
export const describe = (text) => h('p', { class: 'muted' }, text);
