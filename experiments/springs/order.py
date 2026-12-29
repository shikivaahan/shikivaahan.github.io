"""Two unit masses, three unit springs. Python 3. No collisions or damping."""
from math import cos, sin, sqrt


def rk4(state, rhs, h):
    def stage(k, scale):
        return tuple(x + scale*dx for x, dx in zip(state, k))
    a = rhs(*state)
    b = rhs(*stage(a, h/2))
    c = rhs(*stage(b, h/2))
    d = rhs(*stage(c, h))
    return stage([w + 2*x + 2*y + z for w, x, y, z in zip(a,b,c,d)], h/6)


def local(x, v, neighbour, h, exact):
    if not exact:
        return rk4((x, v), lambda q, p: (p, neighbour - 2*q), h)
    a = sqrt(2)*h
    r = x - neighbour/2
    return (neighbour/2 + r*cos(a) + v*sin(a)/sqrt(2), v*cos(a) - sqrt(2)*r*sin(a))


def solve(n, method):
    h = 1/n
    x, v, y, w = 0, 1, 0, 1
    for _ in range(n):
        if method == 'together':
            x, v, y, w = rk4((x,v,y,w), lambda x,v,y,w: (v,y-2*x,w,x-2*y), h)
        else:
            old = x
            x, v = local(x, v, y, h/2 if method == 'sandwich' else h, method == 'exact')
            y, w = local(y, w, old if method == 'snapshot' else x, h, method == 'exact')
            if method == 'sandwich':
                x, v = local(x, v, y, h/2, False)
    energy = (v*v + w*w + x*x + y*y + (x-y)**2)/2
    error = max(abs(x-sin(1)), abs(y-sin(1)), abs(v-cos(1)), abs(w-cos(1)))
    return y-x, energy-1, error


if __name__ == '__main__':
    print('steps, method, separation change, energy change, max state error')
    for n in (4, 8, 16, 32, 64, 128):
        for method in ('sequential', 'exact', 'snapshot', 'sandwich', 'together'):
            gap, drift, error = solve(n, method)
            print(n, method, gap, drift, error)
            if method == 'exact':
                assert abs(drift) < 1e-13 and gap > 0
            if method in ('snapshot', 'together'):
                assert gap == 0
    for method, factor in [('sequential', 2), ('sandwich', 4), ('together', 16)]:
        assert abs(solve(32, method)[2]/solve(64, method)[2]/factor - 1) < .03
