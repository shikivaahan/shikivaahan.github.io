"""Independent binary64 arithmetic experiment, not a build of a third-party library."""
from math import gamma, isfinite
import numpy as np
from scipy.special import eval_legendre, roots_jacobi


def rule(n):
    interior, _ = roots_jacobi(n-2, 1, 1)
    nodes = np.r_[-1., interior, 1.]
    values = eval_legendre(n-1, nodes)
    assert np.isfinite(values).all() and np.all(values != 0)
    top = 2*gamma(n)*gamma(n)
    bottom = (n-1)*gamma(n)*gamma(n+1)
    raw, reduced = top/bottom, 2/(n*(n-1))
    weights = reduced/values**2
    # Check every moment through the degree of exactness, including mass.
    basis = eval_legendre(np.arange(2*n-2)[:,None], nodes)
    moments = basis @ weights
    assert abs(moments[0]-2) < 1e-12 and max(abs(moments[1:])) < 1e-12
    trial = raw/values**2
    print(n,'unreduced factor',raw,'reduced',reduced,'mass',trial.sum(),'vs',weights.sum())
    if n == 98:
        np.testing.assert_allclose(weights,trial,rtol=2e-15)
    if n == 99:
        assert isfinite(top) and not isfinite(bottom)
        assert np.count_nonzero(trial) == 0
        assert max(abs(basis[1:] @ trial)) == 0
    if n == 100:
        assert np.isnan(trial).all()


if __name__ == '__main__':
    for count in (98,99,100):
        rule(count)
