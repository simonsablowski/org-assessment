// Wait time analysis, based on value stream mapping.
// Each step first waits, then is worked on. Lead time is the sum of both.

const round = (n) => Math.round(n * 100) / 100;

export function analyseWaitTime(model) {
  let day = 0;
  const segments = [];
  const waitByType = {};

  for (const step of model.steps) {
    segments.push({ kind: 'waiting', step: step.name, waitType: step.waitType, start: day, length: step.waiting });
    day += step.waiting;
    segments.push({ kind: 'working', step: step.name, start: day, length: step.working });
    day += step.working;
    waitByType[step.waitType] = round((waitByType[step.waitType] ?? 0) + step.waiting);
  }

  const working = round(model.steps.reduce((sum, s) => sum + s.working, 0));
  const waiting = round(model.steps.reduce((sum, s) => sum + s.waiting, 0));
  const leadTime = round(working + waiting);

  const events = (model.events ?? []).map((event) => ({
    ...event,
    lateBy: event.kind === 'deadline' ? round(Math.max(0, leadTime - event.day)) : 0,
  }));

  return {
    segments,
    working,
    waiting,
    leadTime,
    flowEfficiency: leadTime === 0 ? 0 : working / leadTime,
    waitByType,
    events,
  };
}
