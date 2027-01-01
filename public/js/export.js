// Saves the chart that is shown on the page as a PNG image, for slides and course material.
//
// The exported image must look like the page: styles come from the style sheet, so they are copied onto every element,
// the background is white, and the font (Nunito) is embedded, because an image opened elsewhere cannot load web fonts.

import { h, s } from './dom.js';

const STYLE_PROPERTIES = [
  'fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-dasharray', 'stroke-linecap', 'stroke-opacity', 'paint-order',
  'opacity', 'rx', 'ry', 'font-family', 'font-size', 'font-weight', 'text-anchor', 'dominant-baseline',
];
const PNG_SCALE = 2;
const MARGIN = 28;

export const slug = (text) =>
  String(text ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export const fileName = (organisation, analysis, extension) =>
  `${[slug(organisation), slug(analysis)].filter(Boolean).join('-') || 'chart'}.${extension}`;

// ---- fonts ----------------------------------------------------------------------------------------------------------

let fontCss;

const toBase64 = (buffer) => {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
};

// The @font-face rules of Nunito (Latin letters) with the font files embedded as data URLs.
// Returns an empty string when the fonts cannot be loaded, so the export still works with a fallback font.
async function embeddedFontCss() {
  if (fontCss !== undefined) return fontCss;
  try {
    const link = document.querySelector('link[rel="stylesheet"][href*="fonts.googleapis.com/css"]');
    if (!link) return (fontCss = '');
    const css = await (await fetch(link.href)).text();
    const rules = [...css.matchAll(/\/\*\s*([\w-]+)\s*\*\/\s*(@font-face\s*\{[^}]*\})/g)]
      .filter(([, subset, rule]) => subset === 'latin' && /font-family:\s*'Nunito'/.test(rule))
      .map(([, , rule]) => rule);
    const embedded = await Promise.all(rules.map(async (rule) => {
      const url = rule.match(/url\(([^)]+)\)/)[1].replace(/['"]/g, '');
      const data = toBase64(await (await fetch(url)).arrayBuffer());
      return rule.replace(/url\([^)]+\)/, `url(data:font/woff2;base64,${data})`);
    }));
    fontCss = embedded.join('\n');
  } catch {
    fontCss = '';
  }
  return fontCss;
}

// ---- image ----------------------------------------------------------------------------------------------------------

// A standalone SVG document of the chart: { markup, width, height }.
export async function chartToSvg(source) {
  // The image is cropped to the drawing plus an even margin, so that it has no empty or missing space at the sides.
  const content = source.getBBox();
  const box = { x: content.x - MARGIN, y: content.y - MARGIN, width: content.width + 2 * MARGIN, height: content.height + 2 * MARGIN };
  const clone = source.cloneNode(true);

  // An exported chart keeps a light look and the white background in every theme, so that it can be used in slides.
  // The dark FUI theme is switched off while the styles are read. This happens synchronously, so the page is never painted without it.
  const root = document.documentElement;
  const theme = root.dataset.theme;
  if (theme === 'fui') delete root.dataset.theme;
  try {
    const from = [source, ...source.querySelectorAll('*')];
    const to = [clone, ...clone.querySelectorAll('*')];
    from.forEach((element, i) => {
      const computed = getComputedStyle(element);
      for (const property of STYLE_PROPERTIES) to[i].style.setProperty(property, computed.getPropertyValue(property));
    });
  } finally {
    if (theme === 'fui') root.dataset.theme = theme;
  }

  clone.querySelectorAll('.fui-only').forEach((element) => element.remove());
  clone.removeAttribute('class');
  clone.style.removeProperty('min-width');
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('viewBox', `${box.x} ${box.y} ${box.width} ${box.height}`);
  clone.setAttribute('width', box.width);
  clone.setAttribute('height', box.height);

  const ns = 'http://www.w3.org/2000/svg';
  const background = document.createElementNS(ns, 'rect');
  for (const [name, value] of Object.entries({ x: box.x, y: box.y, width: box.width, height: box.height, fill: '#ffffff' })) background.setAttribute(name, value);
  clone.prepend(background);

  const fonts = await embeddedFontCss();
  if (fonts) {
    const style = document.createElementNS(ns, 'style');
    style.textContent = fonts;
    clone.prepend(style);
  }
  return { markup: new XMLSerializer().serializeToString(clone), width: box.width, height: box.height };
}

async function svgToPng({ markup, width, height }) {
  const url = URL.createObjectURL(new Blob([markup], { type: 'image/svg+xml;charset=utf-8' }));
  try {
    const image = new Image();
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = () => reject(new Error('The chart could not be converted to an image.'));
      image.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width * PNG_SCALE);
    canvas.height = Math.round(height * PNG_SCALE);
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
    return await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  } finally {
    URL.revokeObjectURL(url);
  }
}

function download(blob, name) {
  const url = URL.createObjectURL(blob);
  const link = h('a', { href: url, download: name });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

// ---- buttons --------------------------------------------------------------------------------------------------------

// A button that saves the chart currently shown on the page as a PNG image. The chart is looked up at the moment of the click,
// because the wait time page replaces its chart when the view is switched.
export function exportButtons() {
  const status = h('span', { class: 'export-status', role: 'status' });

  const run = (extension) => async (event) => {
    const button = event.currentTarget;
    const chart = document.querySelector('#view svg.chart');
    if (!chart) return;
    button.disabled = true;
    status.textContent = '';
    try {
      const image = await chartToSvg(chart);
      const blob = extension === 'svg' ? new Blob([image.markup], { type: 'image/svg+xml' }) : await svgToPng(image);
      const organisation = document.querySelector('#title')?.textContent;
      download(blob, fileName(organisation, chart.dataset.exportName, extension));
    } catch (error) {
      status.textContent = error.message;
    } finally {
      button.disabled = false;
    }
  };

  const button = h('button', { type: 'button', class: 'export-button', title: 'Save the chart as a PNG image' });
  button.addEventListener('click', run('png'));
  const icon = s('svg', { class: 'export-icon', viewBox: '0 0 16 16', 'aria-hidden': 'true' }, s('path', { d: 'M8 2v8m0 0L5 7m3 3 3-3M3 13h10' }));
  button.append(icon, 'Save chart as PNG');
  return h('div', { class: 'export' }, button, status);
}
