// Skills analysis.
// Every row says how strong a team is in a skill (current) and how strong it needs to be (needed), both from 0 to 4.
// The five levels use the wording of the course slide on skills mapping.
// The gap is needed minus current, and only counts when it is positive. People is optional: the number of people
// in the team who have the skill. A skill that only one person in the whole organisation has is a single point of failure.

export const SKILL_LEVELS = ['No clue', 'Knows the theory', 'Some experience', 'Can work autonomously', 'Can mentor others'];

export function analyseSkills(model) {
  const teams = [...new Set(model.rows.map((row) => row.team))];
  const names = [...new Set(model.rows.map((row) => row.skill))];

  const skills = names.map((name) => {
    const cells = new Map();
    for (const row of model.rows.filter((r) => r.skill === name)) {
      const cell = cells.get(row.team) ?? { current: 0, needed: 0, people: null };
      cell.current = Math.max(cell.current, row.current);
      cell.needed = Math.max(cell.needed, row.needed);
      if (row.people !== null) cell.people = (cell.people ?? 0) + row.people;
      cells.set(row.team, cell);
    }
    for (const cell of cells.values()) cell.gap = Math.max(0, cell.needed - cell.current);

    const known = [...cells.values()].filter((cell) => cell.people !== null);
    // Only when every team reports its people can the total be trusted.
    const people = known.length === cells.size ? known.reduce((sum, cell) => sum + cell.people, 0) : null;
    return {
      name,
      cells,
      gap: [...cells.values()].reduce((sum, cell) => sum + cell.gap, 0),
      people,
      singlePoint: people === 1,
    };
  });

  // Largest gap first, then single points of failure, then the order of the sheet.
  const order = new Map(names.map((name, i) => [name, i]));
  skills.sort((a, b) => b.gap - a.gap || Number(b.singlePoint) - Number(a.singlePoint) || order.get(a.name) - order.get(b.name));

  return {
    teams,
    skills,
    totalGap: skills.reduce((sum, skill) => sum + skill.gap, 0),
    gapCount: skills.reduce((sum, skill) => sum + [...skill.cells.values()].filter((cell) => cell.gap > 0).length, 0),
    singlePoints: skills.filter((skill) => skill.singlePoint).map((skill) => skill.name),
  };
}
