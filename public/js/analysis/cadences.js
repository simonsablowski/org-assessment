// Cadence analysis.
// A cadence is a planned, regular set of touchpoints with stakeholders, differentiated by tier.
// Every touchpoint has a format, an interval in days and optionally a stakeholder tier (1 to 3) and the wait time step
// that waits for it. A wait for a touchpoint that meets every N days lasts N / 2 days on average and N days at most.

export const HORIZON_DAYS = 91; // 13 weeks, the period shown on the timeline
const round = (n) => Math.round(n * 10) / 10;

export function analyseCadences(model, waitTime) {
  const touchpoints = model.rows.map((row) => ({
    ...row,
    // Days on which the touchpoint takes place within the horizon.
    days: Array.from({ length: Math.floor(HORIZON_DAYS / row.interval) }, (_, i) => (i + 1) * row.interval),
    perMonth: round(30 / row.interval),
  }));
  // Tier 1 first, then by interval, so that the most intensive touchpoints come first within a tier.
  touchpoints.sort((a, b) => (a.tier ?? 4) - (b.tier ?? 4) || a.interval - b.interval || a.row - b.row);

  const tiers = [1, 2, 3, null].map((tier) => {
    const rows = touchpoints.filter((t) => t.tier === tier);
    return {
      tier,
      count: rows.length,
      perMonth: round(rows.reduce((sum, t) => sum + t.perMonth, 0)),
      formats: Object.fromEntries(model.formats.map((format) => [format, rows.filter((t) => t.format === format).length])),
    };
  }).filter((tier) => tier.count > 0);

  // Waits that are linked to a touchpoint.
  const steps = new Map((waitTime?.steps ?? []).map((step) => [step.name.toLowerCase(), step]));
  const waits = touchpoints.filter((t) => t.step !== null && steps.has(t.step.toLowerCase())).map((t) => {
    const waiting = steps.get(t.step.toLowerCase()).waiting;
    return { touchpoint: t, step: t.step, waiting, expected: t.interval / 2, maximum: t.interval, longerThanCycle: waiting > t.interval };
  });

  return {
    touchpoints,
    tiers,
    waits,
    perMonth: round(touchpoints.reduce((sum, t) => sum + t.perMonth, 0)),
    longest: Math.max(...touchpoints.map((t) => t.interval)),
    longerThanCycle: waits.filter((w) => w.longerThanCycle).length,
  };
}
