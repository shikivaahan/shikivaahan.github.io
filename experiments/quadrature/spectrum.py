"""Quadratic element heat decay on [0,1]; Python 3.10+, numpy and scipy."""
import csv
from pathlib import Path
import numpy as np
from scipy.linalg import eigh

ROOT = Path(__file__).resolve().parents[2]
D = np.array([[-3.,4.,-1.],[-1.,0.,1.],[1.,-4.,3.]])/2


def spectrum(n, w, mass_scale=1., stiffness_scale=1.):
    h = 1/n
    weights = np.diag([w, 2-2*w, w])
    mass = np.zeros((2*n+1, 2*n+1))
    stiffness = np.zeros_like(mass)
    for j in range(n):
        s = slice(2*j, 2*j+3)
        mass[s,s] += mass_scale * h/2 * weights
        stiffness[s,s] += stiffness_scale * 2/h * D.T @ weights @ D
    return eigh(stiffness[1:-1,1:-1], mass[1:-1,1:-1], eigvals_only=True)


def dispersion(n,w):
    # Independent reduction: a sine sampled on vertices and another at midpoints.
    # The highest-frequency midpoint pattern has no vertex counterpart.
    result = [16*w/(1-w)]
    for j in range(1,n):
        c = np.cos(np.pi*j/n)
        a = (8*w+2+(8*w-2)*c)/w
        d = 16*w/(1-w)
        off = -16*w*np.cos(np.pi*j/(2*n))/np.sqrt(w*(1-w))
        gap = np.hypot(a-d,2*off)
        result.extend([(a+d-gap)/2,(a+d+gap)/2])
    return np.sort(result)*n*n


if __name__ == '__main__':
    with (ROOT/'public/quadrature/spectrum.csv').open('w',newline='') as f:
        out = csv.writer(f, lineterminator='\n')
        out.writerow(['elements','endpoint_weight','lambda_min','lambda_max','abs_error_first','order','euler_limit_over_h2'])
        for w in (1/3,1/2,3/5):
            prev = None
            for n in (1,2,4,8,16,32,64):
                lam = spectrum(n,w)
                np.testing.assert_allclose(lam,dispersion(n,w),rtol=2e-10)
                np.testing.assert_allclose(lam,spectrum(n,w,2,2),rtol=2e-10)
                np.testing.assert_allclose(lam/2,spectrum(n,w,2,1),rtol=2e-10)
                err = abs(lam[0]-np.pi**2)
                row = [n,w,lam[0],lam[-1],err,np.log2(prev/err) if prev else '',2*n*n/lam[-1]]
                out.writerow(row)
                print(','.join(f'{v:.8g}' if v!='' else '-' for v in row))
                prev = err
