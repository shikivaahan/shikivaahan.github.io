"""Regenerate the flight experiment with Python 3, NumPy and Pillow.

SI internally; inputs to section() are feet and calibrated knots. Jet parameters:
J. F. Marchman, Aerodynamics and Aircraft Performance, 3rd ed., example 5.3.
The lapse law, speed schedules and throttle response are experiment choices.
"""
import json
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
PUBLIC = ROOT / 'public/flight'
FT, KT, G, R, LAPSE = 0.3048, 1852 / 3600, 9.80665, 287.05287, 0.0065
T0, P0 = 288.15, 101325
RHO0 = P0 / (R*T0)
A0 = np.sqrt(1.4*R*T0)
WS = 35000 * 4.4482216152605 / (530 * FT**2)
CD0, K, TW = 0.013, 0.157, 0.429
TARGETS = np.arange(150, 351, 50)
PARTIAL = np.array([True, False, True, False, True])
MODES = ['pooled', 'maximum', 'matched', 'polar']


def section(feet, cas, thrust_fraction=1, thrust_slope=0):
    """TAS, Mach, excess power, climb rate (SI); constant impact pressure."""
    temp = T0 - LAPSE * feet * FT
    p = P0 * (temp/T0)**(G/(R*LAPSE))
    rho = p/(R*temp)
    impact = P0 * ((1 + 0.2*(cas*KT/A0)**2)**3.5 - 1)
    ratio = impact/p
    mach2 = 5 * ((1 + ratio)**(2/7) - 1)
    v = np.sqrt(1.4 * R * temp * mach2)
    # Differentiate v² along a constant-CAS track, using dp/dh = -rho*g.
    share = 1 - 0.7*R*LAPSE*mach2/G + ratio*(1 + ratio)**(-5/7)
    cl = WS / (0.5*rho*v**2)
    thrust = thrust_fraction * TW * (rho/RHO0) * (1 - thrust_slope*mach2)
    ps = v * (thrust - CD0/cl - K*cl)
    return v, np.sqrt(mach2), ps, ps/share


def polar_weights(v, anchors):
    # Fixed-altitude Ps lies in span(V,V³,1/V) for this drag and thrust law.
    def basis(speed):
        u = speed/150
        return np.stack((u, u**3, 1/u), axis=-1)
    return np.linalg.solve(basis(anchors).T, basis(v).T).T


def compare(feet, cas, fraction=0.8, slope=0):
    v, _, truth, roc = section(feet, cas, thrust_slope=slope)
    nodes, _, full, _ = section(feet, TARGETS, thrust_slope=slope)
    part = section(feet, TARGETS, fraction, slope)[2]
    maximum = np.where(PARTIAL, part, full)
    maximum[0] = max(full[0], part[0])
    pooled = maximum.copy()
    pooled[0] = (full[0]+part[0])/2
    weights = polar_weights(v, nodes[[0, 1, 3]])
    fit = weights @ full[[0, 1, 3]]
    estimates = np.array([np.interp(v, nodes, pts) for pts in (pooled, maximum, full)] + [fit])
    return v/KT, truth/FT, roc/FT, estimates/FT, weights


def digitise():
    # x=91.4 at 150 kt, 2.25 px/kt. y=426 at 10 kft, 315 at 20 kft.
    image = np.asarray(Image.open(PUBLIC/'pooled.png'))
    for feet, y in [(10000, 426), (20000, 315)]:
        bright = (image[y-2:y+3].min(axis=-1) > 245).sum(axis=0) >= 3
        for cas in [200, 250, 300]:
            v, _, _, _ = section(feet, cas)
            tas = np.arange(bright.size)/2.25 + (150-91.4/2.25)
            x = tas[bright & (abs(tas - v/KT) < 30)]
            assert len(x) and np.max(np.diff(x)) < 1
            print('track', feet, cas, 'kt: white edges, ideal CAS', *(round(z, 1) for z in (x.min(), x.max(), v/KT)))
    # Two distinct states at the beginning of a 200-knot file, not on target.
    dt = 205.580276489258 - 205.531036376953
    dh = (79.3429412841797 - 79.3376541137695) * FT
    dv2 = (82.4873504638672**2 - 81.8233642578125**2) * KT**2
    print('excerpt: seconds, vertical, kinetic ft/s', dt, dh/(dt*FT), dv2/(2*G*dt*FT))


def validate():
    # At sea level TAS=CAS; analytic stationary point in Example 5.3.
    cl = 6*CD0/(TW + np.sqrt(TW**2 + 12*K*CD0))
    best = np.sqrt(2*WS/(RHO0*cl))
    v, _, ps, _ = section(0, best/KT)
    np.testing.assert_allclose(v, best)
    print('sea-level peak V and Ps (ft/s)', best/FT, ps/FT)
    assert abs(ps/FT - 212.4) < 0.5
    # Independent finite differences on energy height along the CAS schedule.
    for h in [0, 10000, 20000]:
        v, mach, ps, roc = section(h, TARGETS)
        derivative = (section(h+1, TARGETS)[0]**2 - section(h-1, TARGETS)[0]**2)/(4*FT*G)
        np.testing.assert_allclose(roc*(1+derivative), ps, rtol=1e-8)
        assert max(mach) < 0.8 and min(section(h, TARGETS, 0.8)[2]) > 0
        print(h, 'TAS, Mach, full, partial, climb, fraction kinetic')
        print(np.round(np.array([v/KT, mach, ps/FT, section(h, TARGETS, 0.8)[2]/FT, roc/FT, 1-roc/ps]), 3))
    # Integrate dt = dh / ROC; also compare energy gain to integrated Ps dt.
    for step in [1000, 500, 250, 125]:
        heights = np.arange(0, 20001, step)
        v, _, ps, roc = section(heights, 300)
        time = np.trapezoid(1/roc, heights*FT)
        gain = 20000 + (v[-1]**2 - v[0]**2)/(2*G*FT)
        residual = np.trapezoid(ps/roc, heights) - gain
        print(step, 'ft: time, energy gain, closure (s, ft, ft)', time, gain, residual)
    assert abs(residual) < 0.01


def climb_sensitivity():
    for slope in (0, 0.25):
        for h in range(0, 20001, 1000):
            cas = TARGETS[PARTIAL]
            v, _, full, _ = section(h, cas, 1, slope)
            partial = section(h, cas, .8, slope)[2]
            corrected = partial + (full[0]-partial[0])*v/v[0]
            if not slope:
                np.testing.assert_allclose(corrected, full, atol=1e-10, rtol=0)
            if h == 20000:
                print('overlap correction errors at 20 kft (ft/s)', slope, (corrected-full)/FT)
    cas = np.arange(150, 351)
    for slope in [0, 0.25]:
        _, _, ps, roc = section(20000, cas, thrust_slope=slope)
        print('20 kft: slope, peak Ps speed, peak climb speed, respective rates (ft/s)',
              slope, cas[ps.argmax()], cas[roc.argmax()], roc[ps.argmax()]/FT, roc.max()/FT)
    # Replace L=W with L=W cos(gamma), still ignoring flight-path curvature.
    # s = sin(gamma); fixed-point update for the reduced induced drag.
    for h in [0, 10000, 20000]:
        v, _, ps, roc = section(h, cas)
        rho = RHO0 * (1 - LAPSE*h*FT/T0)**(G/(R*LAPSE)-1)
        cl = WS/(0.5*rho*v**2)
        s = roc/v
        for _ in range(12):
            s = roc/v + (roc/ps)*K*cl*s**2
        corrected = ps + K*cl*v*s**2
        np.testing.assert_allclose(s*v, roc*corrected/ps, rtol=1e-10)
        print(h, 'max corrected angle, max Ps shift (deg, ft/s)',
              np.degrees(np.arcsin(s.max())), (corrected-ps).max()/FT)


def sweep():
    for fraction, slope in [(0.8, 0), (0.9, 0), (0.7, 0), (0.8, 0.25)]:
        errors = []
        for h in range(0, 20001, 1000):
            cas = np.arange(150, 351)
            _, truth, roc, estimates, weights = compare(h, cas, fraction, slope)
            errors.append(estimates - truth)
            if h == 10000:
                print('fraction, slope', fraction, slope, 'peak speeds CAS: truth, climb, estimates',
                      cas[truth.argmax()], cas[roc.argmax()], cas[estimates.argmax(axis=1)])
                if fraction == 0.8 and not slope:
                    print('350 weights and worst error factor', weights[-1], abs(weights[-1]).sum())
                    print('250 weights and worst error factor', weights[100], abs(weights[100]).sum())
                    print('250 estimates', estimates[:, 100], '350 estimates', estimates[:, -1])
        errors = np.array(errors)
        print('mean absolute and largest absolute error, ft/s', np.mean(abs(errors), axis=(0, 2)), np.max(abs(errors), axis=(0, 2)))
        assert abs(errors[:, 3]).max() < 1e-9
    # A speed-dependent change outside the fitted family: extra drag at high Mach.
    h = 20000
    v, m, ps, _ = section(h, TARGETS)
    extra_cd = 0.005 * np.maximum((m - 0.65)/0.15, 0)**2
    rho = RHO0 * (1 - LAPSE*h*FT/T0)**(G/(R*LAPSE)-1)
    changed = ps - 0.5*rho*v**3*extra_cd/WS
    pred = polar_weights(v, v[[0, 1, 3]]) @ changed[[0, 1, 3]]
    print('high Mach stress: true and fitted at 350 kt, ft/s', changed[-1]/FT, pred[-1]/FT)


def render():
    # Banded colour field in TAS coordinates. White outside the two tracks.
    scale = ['#392e65', '#414785', '#35608c', '#29788c', '#218f87', '#2fa47a', '#63bb68', '#a5ce52', '#e5dc52']
    palette = np.array([list(bytes.fromhex(color[1:])) for color in scale], dtype=np.uint8)
    pixels = np.zeros((4, 401, 701, 4), dtype=np.uint8)
    grid = np.linspace(125, 475, pixels.shape[2])
    rows = []
    for j, feet in enumerate(range(0, 20001, 50)):
        tas, truth, roc, estimates, _ = compare(feet, np.arange(150, 351))
        inside = (grid >= tas[0]) & (grid <= tas[-1])
        for mode, curve in enumerate(estimates):
            bands = np.floor(np.interp(grid[inside], tas, curve)/25).astype(int)
            assert bands.min() >= 0 and bands.max() < len(scale)
            pixels[mode, -1-j, inside, :3] = palette[bands]
            pixels[mode, -1-j, inside, 3] = 255
        if feet % 1000 == 0:
            # Sections every 5 kt; include all tested knots and both sets of points.
            partial = section(feet, TARGETS[PARTIAL], 0.8)[2]/FT
            series = np.vstack((tas, truth, roc, estimates))[:, ::5]
            rows.append({'lines': series.round(2).tolist(), 'partial': partial.round(2).tolist()})
    for label, image in zip(MODES, pixels):
        Image.fromarray(image).save(PUBLIC/f'model-{label}.png', optimize=True)
    out = ROOT / 'app/flight/sections.json'
    out.parent.mkdir(exist_ok=True, parents=True)
    out.write_text(json.dumps({'scale':scale, 'rows':rows}, separators=(',', ':')) + '\n', encoding='utf8')


if __name__ == '__main__':
    digitise()
    validate()
    climb_sensitivity()
    sweep()
    render()
