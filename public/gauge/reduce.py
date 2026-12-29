"""NACA 0015 reduction. Python 3 + NumPy >=2.0. Run: python reduce.py
Writes curves.json alongside this script. All head readings are along the scale, mm.
"""
import json
from math import erf, sqrt
from pathlib import Path

import numpy as np

# Trial 4 surface readings. Clockwise, starting near the lower trailing edge.
hole = [1, 3, 5, 7, 9, 11, 13, 15, 16, 14, 12, 10, 8, 6, 4, 2]
x = np.array([.958,.858,.713,.525,.152,.065,.020,.003,0,.0087,.028,.090,.303,.593,.742,.888])
y = np.array([-.0094,-.02815,-.0469,-.06565,-.06565,-.0469,-.02815,-.0094,0,.01875,.0375,.05625,.075,.05625,.0375,.01875])
start = np.array([219,218,218,218,220,218,218,218,218,218,218,218,217,218,218,219])
end = np.array([222,236,263,278,310,286,219,119,87,196,251,322,301,275,249,231])
# Wake rake as paired with this surface run in the calculation.
tube = np.array([1,3,5,7,8,9,10,11,12,13,14,15,16,17,18,20,22,24])
z = 2.54 * (tube - 1)
rest = np.array([182,182,181,180,180,180,180,180,180,180,180,180,179,179,179,179,178,178])
run = np.array([42.5,42,42,42,42,42.5,46,50,54,56,54.5,51,47,44,41,40,40,38])
chord = 152.4
q = 54.61 * 9.81


def gain(angle):
    return .789 * 9.81 * np.sin(np.deg2rad(angle)) / q


def fold(p, edge=None):
    """Integrate each branch at its own stations. Hold last aft tap to y=0 by default."""
    front, rear = [], []
    for ids, branch in ((range(4,13), front), ([0,1,2,3,12,13,14,15], rear)):
        branch.extend(sorted((abs(y[i]), p[i]) for i in ids))
    rear.insert(0, (0., p[0] if edge is None else edge))
    a, b = (np.trapezoid(*np.array(branch).T[::-1]) for branch in (front, rear))
    return 2*(a-b)


def contour(p):
    # Two straight panels to a common sharp edge; hold the last aft pressure there.
    closed = np.r_[p,p[0],p[0]]
    return np.trapezoid(closed,np.r_[y,0,y[0]]), -np.trapezoid(closed,np.r_[x,1,x[0]])


def source_panels(X, Y):
    """Unit freestream, clockwise nodes, analytic integrals of constant panel sources."""
    dx, dy = np.diff(X), np.diff(Y)
    length = np.hypot(dx,dy)
    tx, ty = dx/length, dy/length
    rx = (X[:-1]+dx/2)[:,None] - X[:-1]
    ry = (Y[:-1]+dy/2)[:,None] - Y[:-1]
    a, b = rx*tx + ry*ty, ry*tx - rx*ty
    u = np.log((a*a + b*b)/((a-length)**2 + b*b))/(4*np.pi)
    v = np.arctan2(b*length,a*(a-length)+b*b)/(2*np.pi)
    np.fill_diagonal(u,0.)
    np.fill_diagonal(v,.5)  # outside limit
    U, V = u*tx - v*ty, u*ty + v*tx
    normal = tx[:,None]*V - ty[:,None]*U
    sigma = np.linalg.solve(normal, ty)
    assert np.max(abs(normal@sigma - ty)) < 1e-10
    speed = tx*(1+U@sigma) + ty*(V@sigma)
    return 1-speed**2


def control(n):
    # PDAS four-digit thickness with last coefficient changed to close the edge.
    phi = np.linspace(-np.pi,np.pi,n+1)
    X = (1-np.cos(phi))/2
    Y = np.sign(phi)*.15*(1.4845*np.sqrt(X)+X*(-.63+X*(-1.758+X*(1.4215-.518*X))))
    Y[[0,-1]] = 0.
    p = source_panels(X,Y)
    assert np.max(abs(p-p[::-1])) < 1e-8
    full = p@np.diff(Y)
    half = n//2
    xs = np.r_[0,(X[half:-1]+X[half+1:])/2]
    ps = np.r_[1,p[half:]]
    sample = np.interp(x,xs,ps)
    print(n, 'full, folded, separate (axial, normal)', full, fold(sample), contour(sample))
    return full, sample


def wake(d, reference, position=z):
    r = np.sqrt(d/reference)
    return 2/chord * np.trapezoid(r*(1-r),position)


def main():
    a = np.linspace(0,-2*np.pi,65)
    circle = source_panels(np.cos(a),np.sin(a))
    assert np.max(abs(circle - (1-4*np.sin((a[1:]+a[:-1])/2)**2))) < 1e-10
    errors = [control(n) for n in (100,200,400,800,1600)]
    full, sample = errors[-1]
    assert abs(full) < abs(errors[-2][0]) < .0005
    assert abs(fold(sample)-fold(errors[-2][1])) < .0001
    cp = (start-end)*gain(30)
    assert np.isclose(cp[8],.946337667093939) and np.isclose(cp[6],-.00722395165720549)
    weights = np.array([fold(row) for row in np.eye(len(x))])
    # The shared maximum-thickness tap cancels between equal final intervals.
    assert weights[12] == 0 and abs(weights.sum()) < 1e-14
    assert np.isclose(abs(weights).sum(),.3-2*(.075-.06565))
    assert np.isclose(cp@weights,fold(cp)) and np.allclose(contour(cp+1),contour(cp))
    print('q and gain', q, gain(30))
    print('surface', cp, 'weights', weights)
    print('folded, edge=0, separate',fold(cp),fold(cp,0),contour(cp))
    front = [8,7,9,6,10,5,11,4,12]
    f = 2*np.trapezoid(cp[front],abs(y[front]))
    print('front and aft contributions',f,fold(cp)-f)
    print('control taps',sample)
    print('normal reading radius',2*gain(30)*sum(abs(contour(row)[1]) for row in np.eye(len(x))))
    print('pressure N/m',fold(cp)*q*chord/1000)
    print('tilt only',fold(cp)*gain(np.array([29,31]))/gain(30))
    bounds = [fold((start-end+s*2*np.sign(weights))*gain(30+s)) for s in (-1,1)]
    print('pressure envelope',bounds)
    # December expression, in the original array order without sorting.
    i = [0,1,2,3,13,14,15]
    print('early expression',2*(np.trapezoid(cp[4:12],abs(y[4:12]))-np.trapezoid(cp[i],abs(y[i]))))
    d = rest-run
    outer = np.array([0,1,2,-3,-2,-1])
    mean = d[outer].mean()
    old_z = z.copy()
    old_z[8] = 27.49
    print('max, old position',wake(d,d.max()),wake(d,d.max(),old_z))
    print('outer mean, inferred tilt, wake',mean,np.rad2deg(np.arcsin(54.61/(mean*.789))),wake(d,mean))
    print('outer q and allowable min',mean*gain(33)*q,(mean-2)*gain(32)*q)
    print('outer at 30 degrees',mean*gain(30)*q)
    offset = mean - 1/gain(33)
    print('datum offset, centre before and after',offset,sqrt(min(d)/mean),sqrt((min(d)-offset)/(mean-offset)))
    # Integrate the historical normal-density overlays, not a new regression.
    pressure_fit = .07*erf(.075/(sqrt(2)*.0246)) - .3*.15
    wake_fit = .00092/(chord/1000)*sum(erf(t/(sqrt(2)*.0065)) for t in (.0305,.0295))
    print('overlay integrals',pressure_fit,wake_fit)
    for angle in (30,32,33,34):
        print('upstream',angle,wake(d,1/gain(angle)))
    # Exact box extremes with a shared six-tube mean. Bound the reference derivative
    # below and each direct term above, after multiplication by the mean head.
    rmin, rmax = np.sqrt((d.min()-2)/(mean+2)),np.sqrt((d.max()+2)/(mean-2))
    assert rmin > .5 and np.ptp(z)*rmin*(2*rmin-1)/len(outer) > np.diff(z).max()*(2-1/rmax)
    delta = np.full_like(d,-2)
    delta[outer] = 2
    limits = [wake(d+s*delta,mean+s*2) for s in (-1,1)]
    print('wake bounds, friction bounds',limits,np.array(limits)-bounds[::-1])
    print('shared shift', [wake(d+s,mean+s) for s in (-2,2)])
    print('deficit at centre, minimum', mean-d.min(), mean-d.min()-4)
    print('max possible wake with peak normalisation (loose)',wake(d-2,d.max()+2))
    print('upper friction fraction at positive drag',1-bounds[0]/limits[1])
    # Invert the wake integral for the head needed to match a specified drag.
    # Take the root closest to undisturbed flow outside the wake.
    a = 2/chord * np.trapezoid(d,z)
    b = 2/chord * np.trapezoid(np.sqrt(d),z)
    matches = []
    for target in (fold(cp),.0286):
        head = max(np.roots([a,-b,target]))**-2
        assert np.isclose(wake(d,head),target)
        matches.append(head)
        print('target, required reference head',target,head)
    data = dict(hole=hole, x=x.tolist(), y=y.tolist(), measured=cp.round(9).tolist(),
                ideal=sample.round(9).tolist(), z=z.round(2).tolist(), head=d.tolist(),
                outer=mean, upstream=round(1/gain(33),8),chord=chord,
                matchPressure=matches[0],matchReport=matches[1])
    Path(__file__).with_name('curves.json').write_text(json.dumps(data,indent=2)+'\n',encoding='utf-8')


if __name__ == '__main__':
    main()
