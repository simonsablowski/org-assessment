// Stakeholder tiering.
// Score = decision power (influence) + our need (dependency) + resistance (alignmentRisk), where resistance = 6 - support (alignment).
// A higher score means the stakeholder needs more attention.

export function analyseStakeholders(model) {
  const { tier1MinScore, tier2MinScore } = model.tiering;

  const stakeholders = model.stakeholders.map((stakeholder) => {
    const alignmentRisk = 6 - stakeholder.alignment;
    const score = stakeholder.influence + stakeholder.dependency + alignmentRisk;
    const tier = score >= tier1MinScore ? 1 : score >= tier2MinScore ? 2 : 3;
    return { ...stakeholder, alignmentRisk, score, tier };
  });

  return {
    stakeholders: [...stakeholders].sort((a, b) => b.score - a.score),
    byTier: {
      1: stakeholders.filter((s) => s.tier === 1),
      2: stakeholders.filter((s) => s.tier === 2),
      3: stakeholders.filter((s) => s.tier === 3),
    },
  };
}
