// Dependency analysis with coordination cost estimates.
// A dependency means that `team` depends on `dependsOn`.
// Cost of one dependency = frequency x risk. Total cost is the sum of all dependencies.

export function analyseDependencies(model) {
  const names = new Map(model.teams.map((team) => [team.id, team.name]));
  const dependencies = model.dependencies.map((dependency) => {
    if (!names.has(dependency.team) || !names.has(dependency.dependsOn)) {
      throw new Error(`Dependency refers to an unknown team: ${dependency.team} -> ${dependency.dependsOn}`);
    }
    return { ...dependency, cost: dependency.frequency * dependency.risk };
  });

  const byTeam = new Map(
    model.teams.map((team) => [team.id, { id: team.id, name: team.name, outgoing: 0, incoming: 0, total: 0 }]),
  );
  for (const dependency of dependencies) {
    byTeam.get(dependency.team).outgoing += dependency.cost;
    byTeam.get(dependency.dependsOn).incoming += dependency.cost;
    byTeam.get(dependency.team).total += dependency.cost;
    byTeam.get(dependency.dependsOn).total += dependency.cost;
  }

  const byType = {};
  for (const dependency of dependencies) byType[dependency.type] = (byType[dependency.type] ?? 0) + dependency.cost;

  return {
    dependencies,
    totalCost: dependencies.reduce((sum, dependency) => sum + dependency.cost, 0),
    byType,
    teams: [...byTeam.values()].sort((a, b) => b.total - a.total),
  };
}
