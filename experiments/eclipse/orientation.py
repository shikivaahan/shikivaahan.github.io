"""Change deployment, not the attitude during a flight. Other inputs as in propagate.py."""
from propagate import BEST, history

if __name__ == '__main__':
    print('initial tilt (degrees), ascending node (degrees), day-14 energy length (km), lowest altitude (km)')
    for node in (0, 180):
        # Keep pitch defined relative to the new radial and transverse axes.
        for tilt in (0, 15, 20, 25, 30, BEST, 40, 45, 50, 60):
            h = history(tilt=tilt, node=node)
            print(f'{tilt:6.2f} {node:3d} {h[-1,0]:8.3f} {h[:,1].min():8.3f}')
