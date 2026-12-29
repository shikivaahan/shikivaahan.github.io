"""Python 3, NumPy and SciPy. Ideal circular year. Latitudes here in [0, tilt]."""
import numpy as np
from scipy.optimize import brentq

TILT = np.deg2rad(23.44)
YEAR = 365.2422


def daily(phi, delta):
    H = np.arccos(-np.tan(phi)*np.tan(delta))
    return 1361/np.pi * (H*np.sin(phi)*np.sin(delta) + np.cos(phi)*np.cos(delta)*np.sin(H))


def slope(phi, delta):
    H = np.arccos(-np.tan(phi)*np.tan(delta))
    return np.sin(phi)*np.cos(delta)*H - np.cos(phi)*np.sin(delta)*np.sin(H)


def peak_count(phi, lag, samples):
    # Midpoints avoid preferentially sampling solstices. Solve for the periodic
    # anomaly directly: remove the mean and filter the remaining harmonics.
    longitude = 2*np.pi*(np.arange(samples)+.5)/samples
    delta = np.arcsin(np.sin(TILT)*np.sin(longitude))
    frequency = 2*np.pi*np.arange(samples//2+1)/YEAR
    forcing = daily(phi, delta)
    response = np.fft.irfft(np.fft.rfft(forcing-forcing.mean())/(1+1j*frequency*lag), n=samples)
    return np.count_nonzero((response > np.roll(response, 1)) & (response >= np.roll(response, -1)))


def merger(lag, samples):
    lo, hi = 0, TILT
    # Check the assumed single transition on a coarse latitude grid first.
    counts = [peak_count(p, lag, samples) for p in np.linspace(lo, hi, 25)]
    assert set(counts) == {1, 2} and counts == sorted(counts, reverse=True)
    for _ in range(18):
        mid = (lo + hi)/2
        if peak_count(mid, lag, samples) == 2:
            lo = mid
        else:
            hi = mid
    return np.rad2deg((lo+hi)/2)


if __name__ == '__main__':
    critical = brentq(lambda p: slope(p, TILT), 0, TILT)
    print('daily merger latitude', np.rad2deg(critical))
    print('latitude, days apart, peak minus June solstice (W/m²)')
    for latitude in (0, 5, 10, 12, 14, 15, 20):
        p = np.deg2rad(latitude)
        d = brentq(lambda d: slope(p, d), 0, TILT) if p < critical else TILT
        separation = YEAR/np.pi * np.arccos(np.sin(d)/np.sin(TILT))
        print(latitude, separation, daily(p,d) - daily(p,TILT))
    print('response time in days, transition in degrees at two resolutions')
    for lag in (10, 30, 60, 100):
        coarse, fine = [merger(lag, n) for n in (3600, 14400)]
        print(lag, coarse, fine)
        assert abs(coarse-fine) < .002
