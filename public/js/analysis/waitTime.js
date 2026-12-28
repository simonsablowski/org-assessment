// Wait time analysis, based on value stream mapping.
// Each step first waits, then is worked on. Lead time is the sum of both.
// Each wait can be categorised as cadence, decision gate or queue. A wait without a category is "uncategorised".

const round = (n) => Math.round(n * 100) / 100;
export const UNCATEGORISED = 'uncategorised';

export function analyseWaitTime(model) {
  let day = 0;
  const segments = [];
  const waitByType = {};

  for (const step of model.steps) {
    const type = step.waitType ?? UNCATEGORISED;
    segments.push({ kind: 'waiting', step: step.name, waitType: type, start: day, length: step.waiting });
    day += step.waiting;
    segments.push({ kind: 'working', step: step.name, start: day, length: step.working });
    day += step.working;
    waitByType[type] = round((waitByType[type] ?? 0) + step.waiting);
  }

  const working = round(model.steps.reduce((sum, s) => sum + s.working, 0));
  const waiting = round(model.steps.reduce((sum, s) => sum + s.waiting, 0));
  const leadTime = round(working + waiting);

  // Percent complete and accurate: the share of items that need no rework at a step. Steps without a value are ignored.
  // The rolled value is the share of items that pass all steps with a value without rework.
  const rated = model.steps.filter((s) => typeof s.completeAccurate === 'number');
  const completeAccurate = rated.length === 0 ? null : {
    steps: rated.length,
    rolled: round(rated.reduce((product, s) => product * (s.completeAccurate / 100), 1) * 100),
    lowest: rated.reduce((low, s) => (s.completeAccurate < low.completeAccurate ? s : low)),
  };

  return {
    segments,
    completeAccurate,
    working,
    waiting,
    leadTime,
    flowEfficiency: leadTime === 0 ? 0 : working / leadTime,
    waitByType,
  };
}
