"""Python 3 + NumPy. No input: solve an exact Kepler example.
Optional CSV: Julian date (UT1 approximation), radius km, geocentric
latitude and east longitude in degrees, one header row. No data download.
"""
import sys
from itertools import combinations
import numpy as np


def track():
    # Sample an ellipse every 48 degrees of mean anomaly, starting at pericentre.
    mean = np.deg2rad(48 * np.arange(10))
    e = .2
    E = mean.copy()
    for _ in range(8):
        E -= (E - e * np.sin(E) - mean) / (1 - e * np.cos(E))
    np.testing.assert_allclose(E - e * np.sin(E), mean, atol=1e-14)
    return np.column_stack((np.cos(E) - e, np.sqrt(1 - e**2) * np.sin(E), np.zeros_like(E)))


def from_csv(path):
    jd, r, lat, lon = np.loadtxt(path, delimiter=',', skiprows=1).T
    T = (jd - 2451545) / 36525
    seconds = 67310.54841 + (876600 * 3600 + 8640184.812866) * T + .093104 * T**2 - 6.2e-6 * T**3
    b, l = np.deg2rad(lat), np.deg2rad(lon) + (seconds % 86400) * (2*np.pi/86400)
    return r[:, None] * np.column_stack((np.cos(b)*np.cos(l), np.cos(b)*np.sin(l), np.sin(b)))


def fit(points):
    radii = np.linalg.norm(points, axis=1)
    unit = points / radii[:, None]
    _, _, axes = np.linalg.svd(unit, full_matrices=False)
    x, y, normal = axes
    print('max distance from plane:', np.max(np.abs(points @ normal)))
    # Directions in the fitted plane. A basis rotation does not affect e.
    angle = np.arctan2(unit @ y, unit @ x)
    B = np.column_stack((np.ones(len(angle)), np.cos(angle), np.sin(angle)))
    (c, d, f), _, rank, _ = np.linalg.lstsq(B, 1/radii, rcond=None)
    assert rank == 3 and c > 0
    e = np.hypot(d, f) / c
    assert e < 1
    a = 1 / (c * (1 - e**2))
    print('a, e:', a, e)
    print('successive angular gaps (degrees):', np.abs(np.rad2deg(np.diff(np.unwrap(angle)))))
    print('largest radial discrepancy:', np.max(np.abs(radii - 1/(B @ [c, d, f]))))
    best = worst = None
    for indices in combinations(range(len(points)), 3):
        i = list(indices)
        design = B[i]
        if np.linalg.matrix_rank(design) < 3:
            continue
        coeff = np.linalg.solve(design, 1/radii[i])
        trial = (np.linalg.cond(design), tuple(j+1 for j in i), max(abs(radii - 1/(B@coeff))))
        if best is None or trial < best:
            best = trial
        if worst is None or trial > worst:
            worst = trial
        if trial[1] == (1, 4, 7):
            print('chosen triple:', trial)
    print('condition, indices, radial discrepancy for best/worst nonsingular triples:', best, worst)
    return a, e


if __name__ == '__main__':
    if len(sys.argv) > 1:
        fit(from_csv(sys.argv[1]))
    else:
        points = track()
        np.testing.assert_allclose(fit(points), [1, .2], atol=1e-12)
        np.testing.assert_allclose(fit(3*points[::-1]), [3, .2], atol=1e-12)
        # Hold the assigned angles fixed as in the discarded estimator.
        theta = np.arange(10) * (2*np.pi/10)
        unit = np.column_stack((np.cos(theta), np.sin(theta)))
        for size, ecc in [(1, 0), (3, .9)]:
            r = size * (1-ecc**2) / (1+ecc*np.cos(theta))
            prediction = unit * r[:, None]
            np.testing.assert_allclose(prediction / np.linalg.norm(prediction, axis=1)[:, None], unit, atol=1e-15)
