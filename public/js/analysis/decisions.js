// Decision analysis of one piece of work. Each decision that the work needs during its lifetime has a Cynefin domain,
// a wait in days and a number of approval gates. A decision in the complex or chaotic domain that passes an approval
// gate is flagged: complex decisions need safe-to-fail experiments and chaotic ones need immediate action, so a wait
// for an approval holds the work up without making the decision better.
import { CYNEFIN_DOMAINS, FLAGGED_DOMAINS } from '../defaults.js';

const round = (n) => Math.round(n * 100) / 100;

export function analyseDecisions(model) {
  let day = 0;
  const decisions = model.rows.map((row) => {
    const decision = { ...row, start: round(day), flagged: FLAGGED_DOMAINS.includes(row.domain) && row.approvals > 0 };
    day += row.waiting;
    return decision;
  });
  const totalWaiting = round(day);

  const domains = Object.keys(CYNEFIN_DOMAINS).map((domain) => {
    const own = decisions.filter((d) => d.domain === domain);
    const waiting = round(own.reduce((sum, d) => sum + d.waiting, 0));
    return {
      domain,
      count: own.length,
      waiting,
      approvals: own.reduce((sum, d) => sum + d.approvals, 0),
      share: totalWaiting === 0 ? 0 : waiting / totalWaiting,
      flagged: own.filter((d) => d.flagged).length,
    };
  });

  const flagged = decisions.filter((d) => d.flagged);
  return {
    decisions,
    domains,
    totalWaiting,
    approvals: decisions.reduce((sum, d) => sum + d.approvals, 0),
    flagged,
    flaggedWaiting: round(flagged.reduce((sum, d) => sum + d.waiting, 0)),
  };
}
