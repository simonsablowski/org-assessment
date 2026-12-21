// Stakeholder tiering.
// Score = influence + dependency + alignment risk, where alignment risk = 6 - alignment.
// A higher score means the stakeholder needs more attention.

export function analyseStakeholders(model) {
  const { tier1MinScore, tier2MinScore } = model.tiering;

  const people = model.people.map((person) => {
    const alignmentRisk = 6 - person.alignment;
    const score = person.influence + person.dependency + alignmentRisk;
    const tier = score >= tier1MinScore ? 1 : score >= tier2MinScore ? 2 : 3;
    return { ...person, alignmentRisk, score, tier };
  });

  return {
    people: [...people].sort((a, b) => b.score - a.score),
    byTier: {
      1: people.filter((p) => p.tier === 1),
      2: people.filter((p) => p.tier === 2),
      3: people.filter((p) => p.tier === 3),
    },
  };
}
