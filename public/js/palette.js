// One visual language for every chart, in the light colours of the course deck.
//   Teal means value (working time, skill level). Orange-red means a problem or a flag and is used sparingly.
//   The pastel entity colours identify teams, domains, tiers, formats and wait types. Greys are context.
// Charts draw filled shapes with a thin outline in a darker tone of the same hue, never black.

export const INK = '#272727';
export const MUTED = '#5f6b6e';
export const HAIRLINE = '#e3eaec';
export const SURFACE = '#f3f7f8';

export const TEAL = '#0f5f6e';
export const TEAL_LIGHT = '#b5d3d8';
export const TEAL_SOFT = '#e6f1f3';

export const PROBLEM = '#fcd6d4';
export const PROBLEM_STROKE = '#d9605b';
export const PROBLEM_TEXT = '#a8403c';

// Waiting time: boxes and bars.
export const WAIT = '#e7e7e7';
export const WAIT_BAR = '#c9c9c9';
export const WAIT_STROKE = '#a8a8a8';
export const TEAL_STROKE = '#0a4651';
export const LINE = '#8a979b';

// Eight light colours, because a sheet may have up to sixteen teams and then repeats them.
export const ENTITIES = ['#d4eaf8', '#d8eed0', '#e4d8f0', '#fcedbe', '#fcd6d4', '#d9f0ee', '#f6dcc6', '#e7e7e7'];
export const ENTITY_STROKES = ['#86b4dc', '#9cc58f', '#b49fd0', '#d9b95a', '#d98a8a', '#7fbfb8', '#d9a36f', '#aaaaaa'];

// The outline that belongs to an entity colour.
export const strokeFor = (colour) => ENTITY_STROKES[ENTITIES.indexOf(colour)] ?? '#aaaaaa';
