// Decision classification by Cynefin domain. A domain is assigned per wait time step. A decision gate in the complex or
// chaotic domain is flagged: complex decisions need safe-to-fail experiments and chaotic ones need immediate action,
// so a wait for an approval holds the work up without making the decision better.
import { CYNEFIN_DOMAINS, FLAGGED_DOMAINS } from '../defaults.js';
import { UNCATEGORISED } from './waitTime.js';

const round = (n) => Math.round(n * 100) / 100;
export const UNCLASSIFIED = 'Unclassified';

export function analyseDomains(model, waitTime) {
  const domainByStep = new Map(model.rows.map((row) => [row.step, row]));
  const order = [...Object.keys(CYNEFIN_DOMAINS), UNCLASSIFIED];
  const groups = new Map(order.map((domain) => [domain, { domain, steps: [], waiting: 0, working: 0, byType: {}, flagged: [] }]));

  for (const step of waitTime.steps) {
    const entry = domainByStep.get(step.name);
    const group = groups.get(entry ? entry.domain : UNCLASSIFIED);
    const type = step.waitType ?? UNCATEGORISED;
    group.steps.push({ name: step.name, waiting: step.waiting, working: step.working, waitType: type, note: entry?.note ?? '' });
    group.waiting = round(group.waiting + step.waiting);
    group.working = round(group.working + step.working);
    group.byType[type] = round((group.byType[type] ?? 0) + step.waiting);
    if (type === 'decision' && FLAGGED_DOMAINS.includes(group.domain) && step.waiting > 0) {
      group.flagged.push({ step: step.name, domain: group.domain, waiting: step.waiting });
    }
  }

  const domains = [...groups.values()];
  const flagged = domains.flatMap((group) => group.flagged);
  const totalWaiting = round(waitTime.steps.reduce((sum, step) => sum + step.waiting, 0));
  return {
    domains,
    flagged,
    flaggedWaiting: round(flagged.reduce((sum, item) => sum + item.waiting, 0)),
    classified: model.rows.length,
    unclassified: groups.get(UNCLASSIFIED).steps.length,
    totalWaiting,
  };
}
