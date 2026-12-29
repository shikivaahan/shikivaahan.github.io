"""Check energy closure and separate density sampling from changing light.
Run alongside propagate.py. No dependence on the generated figure data.
"""
import numpy as np
import leo_dynamics as leo
from propagate import AU, DAY, MU, PRESSURE, R, energy, run, sun


def dot(a, b):
    return np.einsum('ij,ij->i', a, b)


def ledger(height, specular, days, sample):
    path, n = run(height=height, specular=specular, days=days, sample=sample)
    t = np.arange(0, days*DAY+1, sample)
    r, v = path.position_m, path.velocity_m_s
    d = np.linalg.norm(r, axis=1)
    E = energy(path)
    # Independent power reconstruction at saved states, not integrator stages.
    wind = v - np.cross([0, 0, 7.292115e-5], r)
    atm = leo.ExponentialAtmosphere()
    rho = np.fromiter(map(atm.density_kg_m3, d-R), float, len(t))
    drag_factor = -0.5*2.2*10*np.abs(wind @ n)*dot(v, wind)
    ray = sun(t) - r
    dist = np.linalg.norm(ray, axis=1)
    ray /= dist[:, None]
    inc = ray @ n
    full = -PRESSURE*10*(AU/dist)**2*np.abs(inc)*(
        (1-specular)*dot(ray, v) + 2*specular*inc*(v @ n))
    # For this short independent check use the simulator's sampled transmission.
    # Longer arcs infer optical work by subtraction; no resampling of contacts.
    if days == 1:
        srp = path.analyze().work['power_w']/10
        lit = np.divide(srp, full, out=np.zeros_like(srp), where=np.abs(full)>1e-12)
        assert lit.min() >= -1e-7 and lit.max() <= 1.0000001
        errors = []
        for stride in (30, 10, 2, 1):
            reconstructed = np.trapezoid((srp + rho*drag_factor)[::stride], dx=stride*sample)
            errors.append(reconstructed-E[-1])
        print('one day J/kg: full on track, gated on track, drag, energy, residuals',
              np.trapezoid(full, dx=sample), np.trapezoid(srp, dx=sample),
              np.trapezoid(rho*drag_factor, dx=sample), E[-1], errors)
        assert abs(errors[-1]) < 1
        return
    span = DAY//sample
    for start, end in [(0, 1), (days-1, days)] if days == 14 else [(0, 14), (days-14, days)]:
        sl = slice(start*span, end*span+1)
        def mean_daily(power):
            return np.trapezoid(power[sl], dx=sample)/(end-start)
        total = (E[end*span]-E[start*span])/(end-start)
        drag = mean_daily(rho*drag_factor)
        frozen = mean_daily(drag_factor)*atm.density_kg_m3(height*1000)
        print(height, 'days', start, end, 'J/kg/day: optical, drag, frozen drag, net, normal incidence endpoints',
              total-drag, drag, frozen, total, inc[sl][[0, -1]])


if __name__ == '__main__':
    ledger(800, 0.7, 1, 1)
    for cadence in (30, 15):
        ledger(700, 1, 14, cadence)
        ledger(800, 0.7, 75, cadence)
