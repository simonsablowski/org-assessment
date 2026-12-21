// Automatic placement of teams for the dependency diagram.
//
// Teams are placed on a circle. What matters is the order around the circle: a dependency is a straight line
// between two teams, and two lines cross when their ends alternate around the circle. The order is chosen so that
// (1) as few lines as possible cross and (2) teams with costly dependencies sit close together.
// For up to EXACT_LIMIT teams all orders are tried; for more teams a local search starts from two good orders.
// The result only depends on the input, so the same sheet always gives the same diagram.

const EXACT_LIMIT = 8;
const CROSSING_PENALTY = 10000;

// Straight dependencies between two teams in both directions count as one connection with the summed cost.
function connections(names, dependencies) {
  const index = new Map(names.map((name, i) => [name, i]));
  const weights = new Map();
  for (const dependency of dependencies) {
    const a = index.get(dependency.team);
    const b = index.get(dependency.dependsOn);
    if (a === undefined || b === undefined || a === b) continue;
    const key = a < b ? `${a}|${b}` : `${b}|${a}`;
    weights.set(key, (weights.get(key) ?? 0) + dependency.frequency * dependency.risk);
  }
  return [...weights].map(([key, weight]) => ({ a: Number(key.split('|')[0]), b: Number(key.split('|')[1]), weight }));
}

// slotOf[i] is the position of team i on the circle.
export function countCrossings(slotOf, edges) {
  const chords = edges.map(({ a, b }) => [Math.min(slotOf[a], slotOf[b]), Math.max(slotOf[a], slotOf[b])]);
  let crossings = 0;
  for (let i = 0; i < chords.length; i++) {
    for (let j = i + 1; j < chords.length; j++) {
      const [a1, b1] = chords[i];
      const [a2, b2] = chords[j];
      if ((a1 < a2 && a2 < b1 && b1 < b2) || (a2 < a1 && a1 < b2 && b2 < b1)) crossings++;
    }
  }
  return crossings;
}

function cost(slotOf, edges, n) {
  let distance = 0;
  for (const { a, b, weight } of edges) {
    const gap = Math.abs(slotOf[a] - slotOf[b]);
    distance += weight * Math.min(gap, n - gap);
  }
  return countCrossings(slotOf, edges) * CROSSING_PENALTY + distance;
}

function slotsFromOrder(order) {
  const slotOf = [];
  order.forEach((team, slot) => { slotOf[team] = slot; });
  return slotOf;
}

// Teams in breadth-first order from the team with the highest total cost, so that connected teams are neighbours.
function connectedOrder(n, edges) {
  const neighbours = Array.from({ length: n }, () => []);
  const total = new Array(n).fill(0);
  for (const { a, b, weight } of edges) {
    neighbours[a].push({ team: b, weight });
    neighbours[b].push({ team: a, weight });
    total[a] += weight;
    total[b] += weight;
  }
  const seen = new Set();
  const order = [];
  const roots = [...Array(n).keys()].sort((x, y) => total[y] - total[x] || x - y);
  for (const root of roots) {
    if (seen.has(root)) continue;
    seen.add(root);
    const queue = [root];
    while (queue.length > 0) {
      const team = queue.shift();
      order.push(team);
      for (const next of neighbours[team].sort((x, y) => y.weight - x.weight || x.team - y.team)) {
        if (!seen.has(next.team)) {
          seen.add(next.team);
          queue.push(next.team);
        }
      }
    }
  }
  return order;
}

function* permutations(items) {
  if (items.length <= 1) {
    yield items;
    return;
  }
  for (let i = 0; i < items.length; i++) {
    const rest = [...items.slice(0, i), ...items.slice(i + 1)];
    for (const tail of permutations(rest)) yield [items[i], ...tail];
  }
}

function improve(order, edges, n) {
  let best = cost(slotsFromOrder(order), edges, n);
  for (let improved = true; improved;) {
    improved = false;
    let bestSwap = null;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const trial = [...order];
        [trial[i], trial[j]] = [trial[j], trial[i]];
        const value = cost(slotsFromOrder(trial), edges, n);
        if (value < best) {
          best = value;
          bestSwap = trial;
        }
      }
    }
    if (bestSwap) {
      order = bestSwap;
      improved = true;
    }
  }
  return { order, value: best };
}

// Returns { slotOf, crossings }: the position on the circle of every team and the number of crossing lines.
export function arrange(names, dependencies) {
  const n = names.length;
  const edges = connections(names, dependencies);
  let order;

  if (n <= 2 || edges.length === 0) {
    order = [...Array(n).keys()];
  } else if (n <= EXACT_LIMIT) {
    // The first team stays in the first position: turning the circle does not change the result.
    let best = Infinity;
    for (const rest of permutations([...Array(n - 1).keys()].map((i) => i + 1))) {
      const candidate = [0, ...rest];
      const value = cost(slotsFromOrder(candidate), edges, n);
      if (value < best) {
        best = value;
        order = candidate;
      }
    }
  } else {
    const starts = [[...Array(n).keys()], connectedOrder(n, edges)];
    const results = starts.map((start) => improve(start, edges, n));
    order = results.reduce((best, result) => (result.value < best.value ? result : best)).order;
  }

  const slotOf = slotsFromOrder(order);
  return { slotOf, crossings: countCrossings(slotOf, edges) };
}

// Positions in percent of the diagram area, in the order of `names`.
export function layoutTeams(names, dependencies) {
  const n = names.length;
  if (n === 1) return [{ x: 50, y: 50 }];
  const { slotOf } = arrange(names, dependencies);
  const round = (value) => Math.round(value * 100) / 100;
  return names.map((_, i) => {
    // Two teams sit left and right; otherwise the first slot is at the top.
    const degrees = n === 2 ? 180 - 180 * slotOf[i] : -90 + (360 / n) * slotOf[i];
    const radians = (degrees * Math.PI) / 180;
    return { x: round(50 + 42 * Math.cos(radians)), y: round(50 + 42 * Math.sin(radians)) };
  });
}
