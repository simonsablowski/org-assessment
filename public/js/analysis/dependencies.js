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

// The same dependencies as a matrix. Rows are the teams that depend, columns the teams they depend on, so a cell
// holds the cost of everything that its row team needs from its column team. Teams are ordered by total cost.
// A cell is "mutual" when the opposite cell is filled as well, which means that the two teams depend on each other.
export function buildMatrix(result) {
  const teams = result.teams.map(({ id, name }) => ({ id, name }));
  const index = new Map(teams.map((team, i) => [team.id, i]));
  const cells = teams.map(() => teams.map(() => null));

  for (const dependency of result.dependencies) {
    const row = index.get(dependency.team);
    const column = index.get(dependency.dependsOn);
    if (row === column) continue;
    const cell = (cells[row][column] ??= { cost: 0, items: [], mutual: false });
    cell.cost += dependency.cost;
    cell.items.push(dependency);
  }
  for (let row = 0; row < teams.length; row++) {
    for (let column = 0; column < teams.length; column++) {
      if (cells[row][column] && cells[column][row]) cells[row][column].mutual = true;
    }
  }

  const sum = (values) => values.reduce((total, cell) => total + (cell?.cost ?? 0), 0);
  return {
    teams,
    cells,
    maxCost: Math.max(0, ...cells.flat().map((cell) => cell?.cost ?? 0)),
    rowTotals: cells.map((row) => sum(row)),
    columnTotals: teams.map((_, column) => sum(cells.map((row) => row[column]))),
    mutualPairs: cells.flat().filter((cell) => cell?.mutual).length / 2,
  };
}
