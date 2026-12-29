// parseBExp and all its prerequisites, direct_deps at lf-lean 2c0d52ee.
// The short names are unique in this slice. Remove module paths and (@…).
type Graph = Record<string, string[]>;
export const direct: Graph = {
  parseBExp: ["optionE", "parseAtomicExp", "token", "bexp"],
  ascii: [], SomeE: ["optionE"],
  expect: ["SomeE", "firstExpect", "parser", "token", "unit"],
  firstExpect: ["parser"], isDigit: ["ascii", "bool"], isLowerAlpha: ["ascii", "bool"],
  list_of_string: ["ascii", "string", "list"],
  many_helper: ["SomeE", "parser", "nat"], many: ["many_helper"], optionE: [],
  parseAExp: ["optionE", "parsePrimaryExp", "token", "aexp"],
  parseAtomicExp: ["expect", "optionE", "parseAExp", "token", "BAnd", "BEq", "BLe", "BNot", "BTrue", "aexp", "bexp"],
  parseIdentifier: ["SomeE", "isLowerAlpha", "list_of_string", "optionE", "token", "prod"],
  parseNumber: ["SomeE", "isDigit", "list_of_string", "optionE", "token", "nat", "prod"],
  parsePrimaryExp: ["expect", "many", "optionE", "parseIdentifier", "parseNumber", "token", "AId", "AMinus", "AMult", "ANum", "APlus", "aexp"],
  parser: ["optionE", "token", "list", "prod"], token: [],
  AId: ["aexp", "string"], AMinus: ["aexp"], AMult: ["aexp"], ANum: ["aexp", "nat"], APlus: ["aexp"],
  BAnd: ["bexp"], BEq: ["bexp"], BLe: ["bexp"], BNot: ["bexp"], BTrue: ["bexp"],
  aexp: [], bexp: ["aexp"], string: [], bool: [], list: [], nat: [], prod: [], unit: [],
};

const closure = new Map<string, Set<string>>();
function reachable(task: string) {
  const known = closure.get(task);
  if (known) return known;
  const deps = new Set(direct[task]);
  for (const child of direct[task]) {
    for (const name of reachable(child)) deps.add(name);
  }
  closure.set(task, deps);
  return deps;
}

export const reduced: Graph = Object.fromEntries(Object.entries(direct).map(([task, deps]) => [
  task, deps.filter(d => !deps.some(sibling => reachable(sibling).has(d))),
]));

// First discovery in breadth-first order picks one shortest path, not all ties.
export function routes(graph: Graph) {
  const paths = new Map<string, string[]>();
  const queue = [["parseBExp"]];
  for (const path of queue) {
    for (const next of graph[path[path.length - 1]]) {
      if (paths.has(next)) continue;
      const via = [...path, next];
      paths.set(next, via);
      queue.push(via);
    }
  }
  return paths;
}
