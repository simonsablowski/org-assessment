// One visual language for every chart, in the light colours of the course deck.
//   Teal means value (working time, skill level). Orange-red means a problem or a flag and is used sparingly.
//   The pastel entity colours identify teams, domains, tiers, formats and wait types. Greys are context.
// Charts draw filled shapes with a thin outline in a darker tone of the same hue, never black.
//
// Every colour is a CSS variable. The light values are defined in css/styles.css, and the FUI theme replaces them there.
// An exported chart is always drawn with the light values (see export.js).

export const INK = 'var(--c-ink)';
export const MUTED = 'var(--c-muted)';
export const HAIRLINE = 'var(--c-hairline)';
export const SURFACE = 'var(--c-surface)';

export const TEAL = 'var(--c-teal)';
export const TEAL_LIGHT = 'var(--c-teal-light)';
export const TEAL_SOFT = 'var(--c-teal-soft)';

export const PROBLEM = 'var(--c-problem)';
export const PROBLEM_STROKE = 'var(--c-problem-stroke)';
export const PROBLEM_TEXT = 'var(--c-problem-text)';

// Waiting time: boxes and bars.
export const WAIT = 'var(--c-wait)';
export const WAIT_BAR = 'var(--c-wait-bar)';
export const WAIT_STROKE = 'var(--c-wait-stroke)';
export const TEAL_STROKE = 'var(--c-teal-stroke)';
export const LINE = 'var(--c-line)';

// Neutral parts of a chart: grid lines, empty cells, tracks and the text on a teal fill.
export const GRID = 'var(--c-grid)';
export const GRID_SOFT = 'var(--c-grid-soft)';
export const PAPER = 'var(--c-paper)';
export const TRACK = 'var(--c-track)';
export const PANEL_ALT = 'var(--c-panel-alt)';
export const ON_TEAL = 'var(--c-on-teal)';
export const RINGS = ['var(--c-ring-1)', 'var(--c-ring-2)', 'var(--c-ring-3)'];

// Eight colours, because a sheet may have up to sixteen teams and then repeats them.
export const ENTITIES = Array.from({ length: 8 }, (_, i) => `var(--c-entity-${i})`);
export const ENTITY_STROKES = Array.from({ length: 8 }, (_, i) => `var(--c-entity-stroke-${i})`);

// Stakeholder tiers: tier 1 needs the most attention.
export const TIER_FILLS = { 1: 'var(--c-tier-1)', 2: 'var(--c-tier-2)', 3: 'var(--c-tier-3)' };
export const TIER_STROKES = { 1: 'var(--c-tier-stroke-1)', 2: 'var(--c-tier-stroke-2)', 3: 'var(--c-tier-stroke-3)' };

// The outline that belongs to an entity colour.
export const strokeFor = (colour) => ENTITY_STROKES[ENTITIES.indexOf(colour)] ?? 'var(--c-entity-stroke-7)';
