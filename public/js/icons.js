import { s } from './dom.js';

// Outline icons for the navigation (24 x 24 drawing units, drawn with the text colour).
const PATHS = {
  clock: [['circle', { cx: 12, cy: 12, r: 9 }], ['path', { d: 'M12 7v5l3 2' }]],
  network: [['circle', { cx: 6, cy: 7, r: 2.5 }], ['circle', { cx: 18, cy: 7, r: 2.5 }], ['circle', { cx: 12, cy: 18, r: 2.5 }], ['path', { d: 'M8.5 7h7M7.3 9.3l3.5 6.5M16.7 9.3l-3.5 6.5' }]],
  users: [['circle', { cx: 9, cy: 8, r: 3.5 }], ['path', { d: 'M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6' }], ['path', { d: 'M16 4.8a3.5 3.5 0 0 1 0 6.4M18.5 14.4c1.9.8 3 2.7 3 5.6' }]],
  pie: [['path', { d: 'M12 3a9 9 0 1 0 9 9h-9z' }], ['path', { d: 'M15 3.5A9 9 0 0 1 20.5 9H15z' }]],
  decision: [['circle', { cx: 6, cy: 5, r: 2.5 }], ['circle', { cx: 18, cy: 19, r: 2.5 }], ['circle', { cx: 18, cy: 5, r: 2.5 }], ['path', { d: 'M6 7.5V12a3 3 0 0 0 3 3h6.5M18 7.5v4' }]],
  tag: [['path', { d: 'M3 4h8l10 10-8 8L3 12z' }], ['circle', { cx: 7.5, cy: 8.5, r: 1.2 }]],
  copyright: [['circle', { cx: 12, cy: 12, r: 9 }], ['path', { d: 'M14.8 9.5a3.5 3.5 0 1 0 0 5' }]],
  mail: [['rect', { x: 3, y: 5, width: 18, height: 14, rx: 2 }], ['path', { d: 'M3 7l9 6 9-6' }]],
  globe: [['circle', { cx: 12, cy: 12, r: 9 }], ['path', { d: 'M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9' }]],
  document: [['path', { d: 'M6 3h8l5 5v13H6z' }], ['path', { d: 'M14 3v5h5M9 13h7M9 17h7' }]],
  calendar: [['rect', { x: 4, y: 5, width: 16, height: 15, rx: 2 }], ['path', { d: 'M4 10h16M8 3v4M16 3v4M8 14h2M14 14h2' }]],
};

export function icon(name) {
  return s('svg', { class: 'nav-icon', viewBox: '0 0 24 24', 'aria-hidden': 'true', focusable: 'false' },
    ...PATHS[name].map(([tag, attrs]) => s(tag, attrs)));
}
