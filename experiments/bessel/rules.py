"""Python 3, SciPy and mpmath. Isolate the accumulation rules from root finding."""
from math import cos, sin, pi, fsum
import mpmath as mp
from scipy.special import roots_legendre


def gaussian(n, x, reverse=False):
    nodes, weights = roots_legendre(n)
    if reverse:
        nodes, weights = nodes[::-1], weights[::-1]
    prefix = 0
    values, altered = [], []
    for t, w in zip(nodes, weights):
        angle = pi * (1+t) / 2
        prefix += w * angle
        values.append(w * cos(angle - x*sin(angle)))
        altered.append(w * cos(prefix - x*sin(prefix)))
    return fsum(values)/2, fsum(altered)/2


def trapezoid(n, x):
    return mp.fsum(mp.cos(mp.pi*j/n - x*mp.sin(mp.pi*j/n)) for j in range(1, n)) / n


if __name__ == '__main__':
    mp.mp.dps = 60
    x = 10
    target = mp.besselj(1, x)
    print('N, absolute trapezoid and Simpson errors at x=10')
    for n in (4, 8, 16, 32):
        fine = trapezoid(n, x)
        simpson = (4*fine - trapezoid(n//2, x))/3
        reference = mp.quad(lambda t: mp.cos(t - x*mp.sin(t)), [0, mp.pi])/mp.pi
        assert abs(reference-target) < mp.mpf('1e-55')
        print(n, mp.nstr(abs(fine-target), 9), mp.nstr(abs(simpson-target), 9))
    limit = mp.quad(lambda q: mp.cos(mp.pi*q*q), [0, 1])
    print('N, ordinary, increasing prefix, decreasing prefix at x=0')
    for n in (2, 8, 32, 128, 512, 1024):
        ordinary, forward = gaussian(n, 0)
        other, backward = gaussian(n, 0, True)
        assert abs(ordinary) < 1e-14 and ordinary == other
        print(n, ordinary, forward, backward)
    print('limiting magnitudes', mp.nstr(limit, 12))
    assert abs(forward-limit) < .002 and abs(backward+limit) < .002
