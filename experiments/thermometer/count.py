"""One-snapshot Ising likelihood. Python 3.10+, standard library, no downloads.

IBM-Z-Datathon-Ising-Model, commit 3988ae58ac9d4fef87e003ea038d12432f4d908f:
Dataset/labelled_graph/edges_list_labelled_soccer.csv, source and target only.
Number vertices from 0 on first encounter, reading source before target.
This is also the undirected edge set of the raw graph at commit 31719f9.
"""

from collections import Counter
from itertools import combinations
from math import comb, exp, fsum, log


EDGES = [
    (0, 1), (1, 1), (1, 2), (1, 3), (1, 4), (1, 5), (3, 6), (3, 7),
    (3, 8), (3, 9), (3, 10), (7, 11), (9, 12), (13, 14), (13, 15),
    (13, 16), (14, 17), (14, 18), (14, 19), (14, 20), (14, 21), (14, 22),
    (14, 23), (14, 24), (14, 25), (14, 26), (15, 27), (15, 28), (15, 29),
    (15, 30), (19, 31), (19, 32), (19, 30), (21, 33), (21, 34), (21, 35),
    (21, 36), (21, 37), (22, 38), (24, 39), (24, 40), (24, 41), (24, 42),
    (24, 43), (25, 44), (26, 40), (31, 39), (31, 45), (32, 46), (34, 47),
    (34, 48), (35, 49), (39, 49), (39, 50), (40, 51), (41, 49), (27, 52),
    (29, 49), (50, 51), (52, 53), (54, 55), (54, 56),
]


def cycle_masks(edges):
    """Assign a bit to each fundamental cycle. Mark the edges in each cycle."""
    paths = {}
    masks = [0] * len(edges)
    components = 0
    cycles = 0
    for index, (u, v) in enumerate(edges):
        # In this file each connected component grows from its first edge.
        if u not in paths:
            assert v not in paths
            paths[u] = set()
            components += 1
        if v not in paths:
            paths[v] = paths[u] | {index}
        else:
            for edge in (paths[u] ^ paths[v]) | {index}:
                masks[edge] |= 1 << cycles
            cycles += 1
    assert (components, cycles, len(paths)) == (3, 7, 57)
    return masks, components


def multiplicities(edges):
    masks, components = cycle_masks(edges)
    # Count disagreement sets by size and cycle parities. Each valid set
    # admits exactly two choices of the root spin per component.
    ways = Counter({(0, 0): 1 << components})
    for mask in masks:
        updated = ways.copy()  # endpoints agree
        for (size, parity), count in ways.items():
            updated[size + 1, parity ^ mask] += count
        ways = updated
    counts = [ways[k, 0] for k in range(len(edges) + 1)]
    # Under uniform independent spins, individual edge indicators are fair
    # and distinct pairs independent, even on cycles of length three.
    n = len(edges)
    assert sum(counts) == 2**57
    assert sum((2*k - n)**2 * a for k, a in enumerate(counts)) == n * 2**57
    return counts


def probabilities(counts, temperature):
    weights = [a * exp(-2*k / temperature) for k, a in enumerate(counts)]
    total = fsum(weights)
    return [w / total for w in weights]


def invert(counts, increasing_stat, target):
    low, high = 0.01, 10.0
    assert increasing_stat(probabilities(counts, low)) < target
    assert increasing_stat(probabilities(counts, high)) > target
    for _ in range(60):
        mid = (low + high) / 2
        if increasing_stat(probabilities(counts, mid)) < target:
            low = mid
        else:
            high = mid
    return (low + high) / 2


def main():
    edges = [(u, v) for u, v in EDGES if u != v]
    counts = multiplicities(edges)
    print('States with 0 to 4 disagreements:', counts[:5])
    print('Independent edges estimate:', 2 / log(58 / 3))
    fit = invert(counts, lambda p: fsum(k * pk for k, pk in enumerate(p)), 3)
    lower = invert(counts, lambda p: fsum(p[3:]), 0.025)
    upper = invert(counts, lambda p: fsum(p[4:]), 0.975)
    print('MLE and central 95% interval:', fit, lower, upper)
    p = probabilities(counts, 100 / 99)
    print('P(D <= 3) at notebook setting:', fsum(p[:4]))

    # Count all states at least as aligned as the stored one directly,
    # with no cycle machinery. Double for the two choices of majority sign.
    aligned = []
    for k in range(4):
        cuts = Counter()
        for minority in combinations(range(57), k):
            cuts[sum((u in minority) != (v in minority) for u, v in edges)] += 1
        assert sum(cuts.values()) == comb(57, k)
        aligned.append(2 * cuts[3])
    print('D = 3, by minority size 0 to 3:', aligned)
    print('Conditional alignment probability:', sum(aligned) / counts[3])


if __name__ == '__main__':
    main()
