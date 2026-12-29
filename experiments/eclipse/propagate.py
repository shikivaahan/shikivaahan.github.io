"""Python 3.13, numpy 2.2.6, leo-dynamics 0.1.0. All dynamical quantities SI."""
import json
from pathlib import Path

import leo_dynamics as leo
import numpy as np

EARTH = leo.Earth()
MU, R = EARTH.mu_m3_s2, EARTH.equatorial_radius_m
DAY, AU = 86400, 149597870700.0
PRESSURE = 1361 / 299792458
BEST = np.degrees(np.arcsin(1 / np.sqrt(3)))
YEAR_RATE = 2 * np.pi / (365.2422 * DAY)
OBLIQUITY = np.radians(23.44)


def sun(t, phase=0):
    angle = YEAR_RATE * t + phase
    return AU * np.column_stack((np.cos(angle), np.sin(angle) * np.cos(OBLIQUITY),
                                 np.sin(angle) * np.sin(OBLIQUITY)))


def run(height=800, days=14, ratio=10, specular=0.7, density=1, tilt=BEST,
        roll=0, node=0, eclipse='conical', step=15, sample=30, ideal=False,
        rotation=7.292115e-5, spin=None, offset=0):
    """At node=0 the front normal starts tilted *against* the velocity.
    ideal selects a one-period, fixed-Sun point-mass benchmark without drag.
    spin (rpm) enables all three torques on an ideal uniform square lamina.
    """
    a = R + height * 1000
    inc, angle, gamma, omega = np.radians([98.2, tilt, roll, node])
    radial = np.array([np.cos(omega), np.sin(omega), 0.])
    tangent = np.array([-np.sin(omega)*np.cos(inc), np.cos(omega)*np.cos(inc), np.sin(inc)])
    n = (np.cos(angle)*radial - np.sin(angle)*tangent)*np.cos(gamma) + np.cross(radial, tangent)*np.sin(gamma)
    # Identity initial quaternion: define the principal axes directly in this frame.
    lever = offset * np.cross(n, radial) / np.linalg.norm(np.cross(n, radial)) if offset else np.zeros(3)
    area = 10 * ratio
    craft = leo.Spacecraft(mass_kg=10, inertia_kg_m2=10*area/12 * (np.eye(3) + np.outer(n, n)),
        surfaces=[leo.Surface(area_m2=area, normal_body=sign*n, center_of_pressure_body_m=lever,
                              optical=leo.OpticalProperties(specular=specular)) for sign in (1, -1)])
    state = leo.State(position_m=a*radial, velocity_m_s=np.sqrt(MU/a)*tangent,
                      omega_body_rad_s=(spin or 0)*2*np.pi/60*n)
    torque = spin is not None
    model = leo.DynamicsModel(gravity='point_mass' if ideal else 'j2', gravity_gradient=torque,
        srp=leo.Contribution(True, torque), drag=leo.Contribution(not ideal, torque), drag_law='flat_plate')
    if ideal:
        source = leo.SunEphemeris.constant([AU, 0, 0])
        times = np.linspace(0, 2*np.pi*np.sqrt(a**3/MU), 3001)
    else:
        knots = np.arange(days + 2, dtype=float)*DAY
        source = leo.SunEphemeris.tabulated(et_seconds=knots, position_m=sun(knots),
                                           velocity_m_s=YEAR_RATE*sun(knots, np.pi/2))
        times = np.arange(0, days*DAY+1, sample, dtype=float)
    env = leo.Environment(sun=source, eclipse=eclipse, atmosphere=leo.ExponentialAtmosphere(scale=density),
                          atmosphere_rotation_rad_s=[0, 0, rotation])
    trajectory = leo.propagate(initial=state, spacecraft=craft, model=model, environment=env,
        times_s=times, options=leo.SolverOptions(max_step_s=step, max_attempts=3000000))
    return trajectory, n


def energy(traj, j2=True):
    r, v = traj.position_m, traj.velocity_m_s
    d = np.linalg.norm(r, axis=1)
    E = np.einsum('ij,ij->i', v, v)/2 - MU/d
    if j2:
        E += MU/d * EARTH.j2 * (R/d)**2 * (3*(r[:, 2]/d)**2 - 1)/2
    return E - E[0]


def history(height=800, sample=30, **kwargs):
    traj, normal = run(height=height, sample=sample, **kwargs)
    scale = 2*(R + height*1000)**2/MU/1000
    km = energy(traj)*scale
    altitude = (np.linalg.norm(traj.position_m, axis=1) - R)/1000
    per_day = DAY//sample
    bounds = np.lib.stride_tricks.sliding_window_view(altitude, per_day+1)[::per_day]
    # Days 1..N: energy at day end, lowest and highest sampled radius during day.
    series = np.column_stack((km[per_day::per_day], bounds.min(axis=1), bounds.max(axis=1)))
    return series


def benchmark():
    a = R + 700000
    delta = np.arcsin(R/a)
    L = np.pi - delta
    for tilt in (BEST, -BEST, 0):
        p = np.radians(tilt)
        A = 2*PRESSURE*10*np.cos(p)**2
        expected = 2*R*A*np.sin(p)
        expected_ae = a**3/MU*A*np.hypot(np.sin(p)*(3*L+np.sin(2*L)/2),
                                        np.cos(p)*(3*L-np.sin(2*L)/2))
        traj, _ = run(height=700, tilt=tilt, ideal=True, specular=1, step=2, eclipse='cylindrical')
        elements = traj.orbital_elements()
        measured = energy(traj, j2=False)[-1]
        actual_ae = elements['eccentricity'][-1]*elements['semi_major_axis_m'][-1]
        print('one orbit: tilt, expected/actual J/kg, expected/actual ae (m)', tilt, expected, measured, expected_ae, actual_ae)
        assert abs(measured-expected) < 0.6 and abs(actual_ae-expected_ae) < 0.5
    for h in (700, 800):
        rho = leo.ExponentialAtmosphere().density_kg_m3(h*1000)
        loss = 2*rho*2.2*10*MU
        work = 4*PRESSURE*10*R*2/(3*np.sqrt(3))
        print('km, drag, ideal work, specular threshold, net m (70%)', h, loss, work,
              loss/work, (0.7*work-loss)*2*(R+h*1000)**2/MU)


def torque_test():
    for spin in (0, 0.5, 2):
        for offset in (0, 0.01):
            traj, n = run(days=1, spin=spin, offset=offset, sample=10)
            q = traj.quaternion_wxyz
            # Angle between original and rotated n, independent of quaternion sign.
            cone = 2*np.arcsin(np.minimum(1, np.linalg.norm(np.cross(q[:, 1:], n), axis=1)))
            print('rpm, lever (m), max axis motion (deg), work J/kg', spin, offset,
                  np.degrees(np.max(cone)), energy(traj)[-1])


def campaign():
    cases = {
        'reference': dict(days=75), 'continuous': dict(days=75, eclipse='none'),
        'vacuum': dict(days=75, density=0), 'mirror': dict(days=75, specular=1),
        'lower': dict(height=700), 'lowerMirror': dict(height=700, specular=1),
        'double': dict(density=2), 'quadruple': dict(density=4),
        'halfArea': dict(ratio=5), 'doubleArea': dict(ratio=20),
        'roll': dict(roll=30), 'opposite': dict(tilt=-BEST), 'terminator': dict(node=90),
        'still': dict(rotation=0), 'cylinder': dict(eclipse='cylindrical'),
    }
    data = {}
    for name, config in cases.items():
        values = history(**config)
        print(name, 'day 14, final, peak day, peak km, min altitude', values[13], values[-1],
              values[:, 0].argmax()+1, values[:, 0].max(), values[:, 1].min(), flush=True)
        data[name] = values
    fine = history(days=75, step=7.5, sample=15)
    diff = np.max(np.abs(fine - data['reference']), axis=0)
    print('75-day refinement, largest daily difference (km)', diff)
    assert diff[0] < 0.05 and max(diff[1:]) < 0.2
    target = Path(__file__).resolve().parents[2] / 'app/eclipse/days.json'
    target.parent.mkdir(exist_ok=True)
    chart = {name: values.round(4).tolist() for name, values in data.items()}
    target.write_text(json.dumps(chart, separators=(',', ':'), allow_nan=False)+'\n', encoding='utf-8')


if __name__ == '__main__':
    benchmark()
    torque_test()
    campaign()
