// Skills map analysis.
// Every row says how strong a team is in a skill (current) and how strong it needs to be (needed), both from 0 to 4.
// Levels 1 to 4 follow the four-point scale of the course (Novice, Practitioner, Expert, Master/Teacher); 0 means that
// nobody in the team has the skill.
// The gap is needed minus current, and only counts when it is positive. People is optional: the number of people
// in the team who have the skill. A skill that only one person in the whole organisation has is a single point of failure.

export const SKILL_LEVELS = ['None', 'Novice', 'Practitioner', 'Expert', 'Master/Teacher'];

export const SKILL_LEVEL_TEXT = [
  'Nobody in the team has the skill.',
  'Is learning the skill and works with guidance.',
  'Applies the skill independently in everyday work.',
  'Handles complex and unusual cases and is the person others ask.',
  'Sets the standard and can teach the skill to others.',
];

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
