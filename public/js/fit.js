// Crops the drawing area of a chart to its content, so that every chart has the same small space around it
// whatever margins its view reserved. A chart is always shown at its drawn size, so that its text has the same size
// (12, 14 or 18 px) on every page. A page that is too narrow scrolls the chart sideways.

const PAD = { top: 2, left: 2, right: 6, bottom: 6 };

export function fitChart(svg) {
  let box;
  try { box = svg.getBBox(); } catch { return; }
  if (!box.width || !box.height) return;

  const x = box.x - PAD.left;
  const y = box.y - PAD.top;
  const width = box.width + PAD.left + PAD.right;
  const height = box.height + PAD.top + PAD.bottom;
  svg.setAttribute('viewBox', `${x} ${y} ${width} ${height}`);

  svg.style.minWidth = svg.style.maxWidth = `${Math.round(width)}px`;
  // The boxes below the chart (if any) are as wide as the chart.
  arrange(svg.closest('.chart-stack'));
}

// The summary boxes stand beside the chart when the chart and a 240 px column fit next to each other, and below it otherwise.
export function arrange(stack) {
  const svg = stack?.querySelector('svg.chart');
  if (!svg) return;
  const chartWidth = parseFloat(svg.style.minWidth) || svg.getBoundingClientRect().width;
  stack.classList.toggle('stacked', chartWidth + 24 + 240 > stack.clientWidth);
}

window.addEventListener('resize', () => document.querySelectorAll('.chart-stack').forEach(arrange));

export const fitCharts = (root) => root.querySelectorAll('svg.chart').forEach(fitChart);
