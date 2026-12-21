// Dependency analysis with coordination cost estimates.
// Cost of one dependency = frequency x risk. Total cost is the sum of all dependencies.

export function analyseDependencies(model) {
  const names = new Map(model.teams.map((team) => [team.id, team.name]));
  const links = model.links.map((link) => {
    if (!names.has(link.from) || !names.has(link.to)) {
      throw new Error(`Dependency refers to an unknown team: ${link.from} -> ${link.to}`);
    }
    return { ...link, cost: link.frequency * link.risk };
  });

  const byTeam = new Map(
    model.teams.map((team) => [team.id, { id: team.id, name: team.name, outgoing: 0, incoming: 0, total: 0 }]),
  );
  for (const link of links) {
    byTeam.get(link.from).outgoing += link.cost;
    byTeam.get(link.to).incoming += link.cost;
    byTeam.get(link.from).total += link.cost;
    byTeam.get(link.to).total += link.cost;
  }

  const byType = {};
  for (const link of links) byType[link.type] = (byType[link.type] ?? 0) + link.cost;

  return {
    links,
    totalCost: links.reduce((sum, link) => sum + link.cost, 0),
    byType,
    teams: [...byTeam.values()].sort((a, b) => b.total - a.total),
  };
}
