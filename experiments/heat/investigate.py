"""Run with Python 3, numpy, scipy and mpmath. No network or plotting dependencies.

Normal runs use the saved binary64 samples so the library sine needn't match.
--capture replaces those samples with results from the current machine.
--publish writes the pulse profiles and modal audit used by the article.
"""
import argparse
import csv
import json
import math
from pathlib import Path

import mpmath as mp
import numpy as np
from scipy.signal import lfilter

OUT = Path(__file__).resolve().parents[2] / 'public' / 'heat'
GRIDS = (10, 20, 40, 80, 160)
mp.mp.dps = 85


def sample(n):
    x = np.linspace(0, 1, n + 1)
    a, b = np.pi * x, 3 * np.pi * x
    precise = np.vectorize(lambda t: float(mp.sin(t)))
    states = [sin(a) + 0.5 * sin(b) for sin in (np.sin, precise)]
    states.append(np.array([math.sin(math.pi*j/n) + 0.5*math.sin(3*math.pi*j/n)
                            for j in range(n + 1)]))
    for u in states:
        u[0] = u[-1] = 0
    return np.array(states)


def ratio(n):
    h = 1/n
    steps = round(0.1 / (0.625*h*h))
    assert 0.625*h*h == 0.1/steps
    assert (0.1/steps)/(h*h) == math.nextafter(0.625, 0)
    return steps, (0.1/steps)/(h*h)


def march(initial, sigma, steps, reverse=False):
    u = initial.copy()
    right, middle, left = u[2:], u[1:-1], u[:-2]
    if reverse:
        right, left = left, right
    yield u.copy()
    with np.errstate(over='raise', invalid='raise'):
        for _ in range(steps):
            try:
                middle += sigma*(right - 2*middle + left)
            except FloatingPointError:
                return
            yield u.copy()


def basis(n, k):
    return np.sin(np.pi/n*np.outer(k, np.arange(1, n)))


def target(n):
    return np.array([1, 0.5])*np.exp(-0.1*np.pi**2*np.array([1, 9])) @ basis(n, [1, 3])


def maximum(error):
    return np.max(np.abs(error))


def final(u, sigma, reverse=False):
    n = len(u)-1
    steps, _ = ratio(n)
    for i, state in enumerate(march(u, sigma, steps, reverse)):
        pass
    return maximum(state[1:-1] - target(n)) if i == steps else f'overflow at {i+1}'


def audit(initial, sigma, label):
    # Work at high precision *after* each binary64 step. Record the error
    # projected on all unstable modes, without subtracting a rounded PDE field.
    n = 40
    m, _ = ratio(n)
    states = list(march(initial, sigma, m))
    unstable = list(range(29, n))
    modes = mp.matrix([[2*mp.sinpi(mp.mpf(k*j)/n)/n for j in range(1, n)]
                       for k in unstable])
    g = [1 - 4*mp.mpf(sigma)*mp.sinpi(mp.mpf(k)/(2*n))**2 for k in unstable]
    assert min(map(abs, g)) > 1
    coefficients = []
    for i, u in enumerate(states):
        c = list(modes * mp.matrix(u[1:-1].tolist()))
        coefficients.append(c)
        yield [label, i, *map(float, c)]
    c = np.array(coefficients, dtype=float)
    energy = c[-1]**2 / np.sum(c[-1]**2)
    stripes = c @ basis(n, unstable)
    onset = np.flatnonzero(np.max(abs(stripes), axis=1) >= 0.01)[0]
    print(label, 'onset', onset, 'dominant at onset', unstable[np.argmax(abs(c[onset]))],
          'last 4 energies', energy[-4:])
    # Independent check: project the actual per-step stencil defects,
    # rather than taking the difference of two modal coefficients.
    net_updates = [mp.mpf(0) for _ in range(3)]
    for i in range(1, m+1):
        a = list(map(mp.mpf, states[i-1]))
        defect = [mp.mpf(states[i][j])-a[j]-mp.mpf(sigma)*(a[j+1]-2*a[j]+a[j-1])
                  for j in range(1, n)]
        for idx in (-1, -2, -3):
            net_updates[idx] += mp.fdot(modes[len(unstable)+idx, :], defect) / g[idx]**i
    for idx in (-1, -2, -3):
        gain = g[idx]
        seed = coefficients[0][idx]
        net = net_updates[idx]
        effective = coefficients[-1][idx]/gain**m
        assert abs(seed + net - effective) < mp.mpf('1e-76')
        print('  k', unstable[idx], 'G, initial, updates, effective, final',
              *[f'{float(v):.6g}' for v in (gain, seed, net, effective, c[-1, idx])])
    assert maximum(stripes[-1] - states[-1][1:-1]) < maximum(stripes[-1])*1e-12
    assert abs(c[-1,-1]/c[-2,-1] - float(g[-1])) < 1e-12


def precision(bits):
    n, m = 40, 256
    with mp.workprec(bits):
        u = [mp.sinpi(mp.mpf(j)/n) + mp.sinpi(mp.mpf(3*j)/n)/2 for j in range(n+1)]
        sigma = mp.mpf(5)/8
        onset = None
        for i in range(1, m+1):
            u = [0] + [u[j] + sigma*(u[j+1]-2*u[j]+u[j-1]) for j in range(1,n)] + [0]
            if onset is None and max(map(abs, u)) > 2:
                onset = i
    return onset, maximum(np.array(list(map(float,u[1:-1]))) - target(n))


def smooth(n, steps, theta):
    z = 4*n*n*(0.1/steps)*np.sin(np.pi*np.array([1,3])/(2*n))**2
    # Avoid cancellation on small steps; the coarse CN numerator can be negative.
    numerator = 1-(1-theta)*z
    if np.all(numerator > 0):
        amp = np.exp(steps*(np.log1p(-(1-theta)*z)-np.log1p(theta*z)))
    else:
        amp = (numerator/(1+theta*z))**steps
    return (amp*np.array([1,0.5])) @ basis(n, [1,3])


def convergence():
    for name, theta, count in [('FE .4',0,lambda n:n*n//4), ('two modes .625',0,lambda n:4*n*n//25),
                               ('FE 1/6',0,lambda n:3*n*n//5), ('BE .4',1,lambda n:n*n//4),
                               ('BE h/4',1,lambda n:2*n//5), ('CN h/4',0.5,lambda n:2*n//5)]:
        errors = [maximum(smooth(n,count(n),theta) - target(n)) for n in GRIDS]
        assert np.all(np.diff(errors) < 0)
        print(name, *[f'{v:.8g}' for v in errors], 'order', math.log2(errors[-2]/errors[-1]))
        if name.startswith('FE'):
            n = 160
            steps = count(n)
            assert abs(final_stable(n, steps)-errors[-1]) < 2e-13


def final_stable(n, steps):
    u = np.pad(np.array([1, 0.5]) @ basis(n,[1,3]), 1)
    for state in march(u, 0.1*n*n/steps, steps):
        pass
    return maximum(state[1:-1] - target(n))


def relaxation(tol):
    n, m = 160, 6400
    b = np.array([1, 0.5]) @ basis(n,[1,3])
    s = 0.4
    d = 1+2*s
    for _ in range(m):
        u = np.zeros_like(b)
        limit = tol*maximum(b)
        for _ in range(100):
            # One forward Gauss-Seidel sweep as a first-order recurrence.
            rhs = b.copy()
            rhs[:-1] += s*u[1:]
            u = lfilter([1/d], [1,-s/d], rhs)
            r = d*u - b
            r[1:] -= s*u[:-1]
            r[:-1] -= s*u[1:]
            if maximum(r) < limit:
                break
        else:
            raise ArithmeticError('Gauss-Seidel did not converge')
        b = u
    error = b-target(n)
    direct = smooth(n, m, 1)
    print(tol, 'PDE, signed centre, algebraic centre', maximum(error), error[79], b[79]-direct[79])
    assert maximum(b-direct) < m*tol*1.1


def pulse(edge):
    n, time = 100, 0.02
    k = np.arange(1,n)
    s = basis(n,k)
    initial = np.zeros(n-1)
    initial[39:60] = 1
    initial[39] = initial[59] = edge
    c = 2/n*(s @ initial)
    z = 4*n*n*np.sin(k*np.pi/(2*n))**2 * time/4
    cn = (1-z/2)/(1+z/2)
    gains = {'grid':np.exp(-4*z), 'tiny':(1-z/5000)**20000,
             'limit':(1-z/100)**400, 'safe':(1-z/125)**500,
             'backward':(1+z)**-4, 'crank':cn**4, 'startup':(1+z/2)**-2*cn**3}
    # Check the five large-step solves against directly assembled matrices.
    d = 50*(2*np.eye(n-1)-np.eye(n-1,k=1)-np.eye(n-1,k=-1))
    eye = np.eye(n-1)
    fields = {name:(c*g) @ s for name,g in gains.items()}
    for name, method in [('backward','BBBB'),('crank','CCCC'),('startup','HHCCC')]:
        u = initial
        for step in method:
            u = np.linalg.solve(eye + (1 if step=='B' else 0.5)*d,
                                (eye - 0.5*d)@u if step=='C' else u)
        assert maximum(u-fields[name]) < 1e-13
    # Independent continuous comparison: integrate the sine basis over the box.
    q = np.pi*k
    fields['continuum'] = ((2/q)*(np.cos(0.4*q)-np.cos(0.6*q))*np.exp(-time*q*q)) @ s
    print('pulse edge', edge, 'mode 99', c[-1], 'retained', gains['limit'][-1])
    for name,v in fields.items():
        print(name, 'centre, max vs grid, max vs continuum', v[49], maximum(v-fields['grid']), maximum(v-fields['continuum']))
    peak = c*(gains['backward']-gains['grid'])*s[:,49]
    print('BE excess at centre k 1,3,5 and total',peak[:5:2],sum(peak))
    return {name:np.pad(v,1).round(12).tolist() for name,v in fields.items()}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--capture',action='store_true')
    parser.add_argument('--publish',action='store_true')
    args = parser.parse_args()
    if args.capture or args.publish:
        OUT.mkdir(exist_ok=True, parents=True)
    samples = OUT/'samples.json'
    if args.capture:
        samples.write_text(json.dumps({n:sample(n).tolist() for n in GRIDS},separators=(',',':'))+'\n')
    archive = json.loads(samples.read_text())
    for n in GRIDS:
        a,b,c = np.array(archive[str(n)])
        _, s = ratio(n)
        print(n, 'sigma', s, 'different nodes',np.count_nonzero(a-b), 'max change',maximum(a-b))
        print('console, high accuracy sine, scalar',final(a,s),final(b,s),final(c,0.625))
        if n == 40:
            print('literal, reversed, scalar adjusted, scalar literal reversed',
                  final(a,0.625),final(a,s,True),final(c,s),final(c,0.625,True))
            print('changed nodes',np.flatnonzero(a-b))
            for j in np.flatnonzero(a-b):
                v = a.copy()
                v[j] = b[j]
                print('change only', j,final(v,s))
            rows = [row for label, u, p in [('console',a,s),('sine',b,s),('scalar',c,0.625)]
                    for row in audit(u,p,label)]
            if args.publish:
                with (OUT/'projections.csv').open('w',newline='') as stream:
                    writer = csv.writer(stream,lineterminator='\n')
                    writer.writerow(['run','step',*[f'k{k}' for k in range(29,40)]])
                    writer.writerows(rows)
    for bits in (24,53,113,160,200):
        print('precision',bits,*precision(bits))
    convergence()
    for tol in (1e-10,1e-12):
        relaxation(tol)
    data = [pulse(1), pulse(0.5)]
    if args.publish:
        (OUT/'pulse.json').write_text(json.dumps(data,separators=(',',':'))+'\n')


if __name__ == '__main__':
    main()
