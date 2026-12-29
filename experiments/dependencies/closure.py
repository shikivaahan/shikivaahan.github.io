"""Python 3.10+. Audit the public lf-lean metadata, not the proof certificates.
Run with no arguments to fetch the two pinned JSON files, or pass a local
lf-lean directory at the same revision as the only argument.
"""
from collections import Counter
from graphlib import TopologicalSorter
import json
from pathlib import Path
import sys
from urllib.request import urlopen

REV = '2c0d52ee93e808c9e09fb6852b43fe080adef8bb'


def load(name):
    if len(sys.argv) > 1:
        return json.loads((Path(sys.argv[1])/name).read_text(encoding='utf8'))
    url = f'https://raw.githubusercontent.com/theorem-labs/lf-lean/{REV}/{name}'
    with urlopen(url, timeout=30) as response:
        return json.load(response)


def closure(nodes, field):
    links = {k: set(row[field]) for k, row in nodes.items()}
    reachable = {}
    for k in TopologicalSorter(links).static_order():
        reachable[k] = links[k].union(*(reachable[p] for p in links[k]))
    return reachable


if __name__ == '__main__':
    graph = load('problem-deps.json')
    results = load('problem-results.json')
    assert graph.keys() == results.keys()
    print('tasks, result memberships', len(graph), sum(map(len, results.values())))
    direct = closure(graph, 'direct_deps')
    reduced = closure(graph, 'reduced_deps')
    assert direct == reduced == {k: set(row['all_deps']) for k, row in graph.items()}
    for field in ('direct_deps', 'reduced_deps', 'all_deps'):
        print(field, sum(len(row[field]) for row in graph.values()))
    for k, row in graph.items():
        if row['short_name'].endswith(('.parseBExp', '.ceval')):
            print(row['short_name'], [graph[d]['short_name'] for d in row['direct_deps']],
                  'reduced', [graph[d]['short_name'] for d in row['reduced_deps']], 'all', len(direct[k]))
    hard = {k for k, r in graph.items() if r['difficulty'] == 'extreme'}
    affected = {k: {v for v, reqs in direct.items() if k in reqs} for k in hard}
    for k in sorted(hard):
        print(graph[k]['short_name'], 'dependents', len(affected[k]))
    tally = Counter(len(direct[k] & hard) for k in graph.keys() - hard)
    print('non-extreme tasks by number of extreme ancestors', sorted(tally.items()))
    print('distinct non-extreme dependents', len(set.union(*affected.values()) - hard))
