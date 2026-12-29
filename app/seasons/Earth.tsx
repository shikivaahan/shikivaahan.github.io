import { useId, type PointerEvent } from 'react';
import { fieldAt, orbit, pole, tilt, year } from './solar';
import map from './arctic.webp';
import { reserveOrbit } from '../orbitGesture';
import styles from './Sun.module.css';

const rad = Math.PI / 180;
const ticks = Array.from({ length: 24 }, (_, i) => i * 15);

// In coordinates with the Sun on the right, its depth sets the signed
// semiminor axis of the projected great circle separating day and night.
function shadow(r: number, depth: number) {
  return `M0 ${-r} A${r} ${r} 0 0 0 0 ${r} A${r * Math.abs(depth)} ${r} 0 0 ${depth > 0 ? 1 : 0} 0 ${-r}Z`;
}

function drag(event: PointerEvent<SVGSVGElement>, factor: number, set: (x: number, y: number) => void) {
  const svg = event.currentTarget;
  if (!event.isPrimary || event.button > 0) return;
  if (event.type === 'pointerdown') svg.setPointerCapture(event.pointerId);
  if (!svg.hasPointerCapture(event.pointerId)) return;
  const matrix = svg.getScreenCTM();
  if (!matrix) return;
  const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
  if (Math.hypot(p.x, p.y / factor) > 32) set(p.x, p.y / factor);
}

export function Arctic({ latitude, delta, hour, seek }: {
  latitude: number; delta: number; hour: number; seek: (v: number) => void;
}) {
  const id = useId();
  const r = 126;
  const track = r * Math.cos(latitude * rad);
  const field = fieldAt(latitude, hour);
  const z = Math.sin(delta * rad);
  const touch = (e: PointerEvent<SVGSVGElement>) => drag(e, 1, (x, y) => seek(.5 - Math.atan2(y, x) / (2 * Math.PI)));
  return <svg viewBox="-164 -161 361 322" className={styles.turn} role="img" aria-label={`Looking down the north axis. The field is ${field.x * Math.cos(delta * rad) + field.z * z > 0 ? 'in sunlight' : 'in darkness'}.`} onPointerDown={touch} onPointerMove={touch}>
    <defs>
      <clipPath id={`${id}-earth`}><circle r={r} /></clipPath>
      <radialGradient id={`${id}-shade`} cx="85%" cy="50%" r="82%">
        <stop stopColor="#ffe4a5" stopOpacity=".17"/><stop offset=".57" stopColor="#163354" stopOpacity=".19"/><stop offset="1" stopColor="#102352" stopOpacity=".7"/>
      </radialGradient>
      <radialGradient id={`${id}-limb`}><stop offset=".91" stopColor="#042251" stopOpacity="0"/><stop offset=".987" stopColor="#0c3158" stopOpacity=".32"/><stop offset="1" stopColor="#8cbce5" stopOpacity=".58"/></radialGradient>
    </defs>
    <g stroke="#bc7522" strokeWidth="1.2" fill="none">
      {[-90,-60,-30,0,30,60,90].map(y => <path key={y} d={`M195 ${y} H${Math.sqrt(r*r-y*y)} M169 ${y-3}l-6 3 6 3`}/>)}
    </g>
    <g clipPath={`url(#${id}-earth)`}>
      <circle r={r} fill="#507ca2"/>
      <g transform={`rotate(${180 - hour * 15})`}>
        <image href={map.src} x={-r} y={-r} width={2*r} height={2*r}/>
        <g stroke="#17365d" strokeWidth=".7" opacity=".58" fill="none">
          {ticks.map(angle => <path key={angle} transform={`rotate(${angle})`} d={`M0 0H${r}`}/>)}
          {[15,30,45,60,75].map(angle => <circle key={angle} r={r*Math.cos(angle*rad)}/>)}
        </g>
      </g>
      <circle r={r} fill={`url(#${id}-shade)`}/>
      <path d={shadow(r,z)} fill="#061637" opacity=".83" stroke="#233253" strokeWidth=".75"/>
      <circle r={r} fill={`url(#${id}-limb)`}/>
    </g>
    <circle r={r} fill="none" stroke="#183465"/>
    <circle r={track} fill="none" stroke="#08264b" strokeWidth="2.5"/>
    <circle r={track} fill="none" stroke="white" strokeWidth="1.25" strokeDasharray="3 3"/>
    {ticks.map((angle, i) => <path key={angle} d={`M131 0h${i%6 ? 4 : 9}`} transform={`rotate(${angle})`} stroke="#506580"/>)}
    <g textAnchor="middle" fontSize="14" fill="var(--ink)">
      <text y="-145">18</text><text y="156">06</text><text x="-151" y="5">00</text>
      <text x="151" y="5" stroke="white" strokeWidth="5" paintOrder="stroke">12</text>
      <text x="171" y="-108" fill="var(--sun)">Sun</text>
    </g>
    <circle r="3" fill="white" stroke="#102352"/>
    <text y="-9" fontSize="13" textAnchor="middle" fill="white" stroke="#102352" strokeWidth="3" paintOrder="stroke">N</text>
    <g transform={`translate(${field.x*r} ${field.y*r}) rotate(${180 - hour*15})`}>
      <path d="M-12 0H14" stroke="#061637" strokeWidth="4"/><path d="M-12 0H14" stroke="white" strokeWidth="1.5"/>
      <circle r="7.5" fill="#102352" stroke="white" strokeWidth="2"/><circle r="4" fill="#ffb528"/>
    </g>
    <circle r={track} fill="none" stroke="transparent" strokeWidth="46" ref={reserveOrbit}/>
  </svg>;
}

// True section through the local vertical and the current Sun. Parallel rays
// from every point of the field meet the measuring bar at right angles.
export function Field({ elevation }: { elevation: number }) {
  const sky = useId();
  const cos = Math.cos(elevation * rad), sin = Math.sin(elevation * rad);
  const x = 96 * cos, y = -96 * sin;
  const end = (u: number) => `${x+u*sin*sin} ${y+u*cos*sin}`;
  return <svg className={styles.section} viewBox="-74 -137 232 169" role="img" aria-label={`Side view. Sun ${Math.abs(elevation).toFixed(1)} degrees ${sin < 0 ? 'below' : 'above'} the horizon.`}>
    <defs><clipPath id={sky}><rect x="-74" y="-137" width="232" height="137"/></clipPath></defs>
    <path d="M-70 0H151M0 0V-121M0 -96A96 96 0 0 1 96 0" stroke="var(--muted)" strokeDasharray="3 3" fill="none"/>
    <text x="-13" y="-117" textAnchor="end" fontSize="12" fill="var(--muted)">Vertical</text>
    {sin > 1e-10 ? <>
      <path d={`M-42 0L${end(-42)}L${end(42)}L42 0Z`} fill="#ffcd60" opacity=".52"/>
      {[-42,-21,0,21,42].map(u => <path key={u} d={`M${u} 0L${end(u)}`} stroke="#bd721b" strokeWidth="1"/>)}
      <g transform={`translate(${x} ${y}) rotate(${-elevation})`}>
        <path d="M-30 -4l-6 4 6 4" stroke="#944017" strokeWidth="1.8" fill="none"/>
        <path d={`M0 ${-42*sin}V${42*sin}`} stroke="var(--sun)" strokeWidth="3.5"/>
      </g>
    </> : <text x="62" y="-30" fontSize="12" textAnchor="middle" fill="var(--muted)">{sin < -1e-10 ? 'Sun below horizon' : 'Sun on horizon'}</text>}
    <circle cx={113*cos} cy={-113*sin} clipPath={`url(#${sky})`} r="8" fill="#ffbd35" stroke="#b56b1b"/>
    <path d="M-42 0H42" stroke="var(--blue)" strokeWidth="5"/>
    <circle r="4" fill="#ffb528" stroke="#102352" strokeWidth="1.5"/>
    <text y="19" fontSize="12" textAnchor="middle" fill="var(--blue)">Field</text>
  </svg>;
}

const squash = orbit(year/4).y;
const axis = Math.atan2(pole.x, -pole.y) / rad;
const axisLength = Math.hypot(pole.x,pole.y);

export function Orrery({ date, seek }: { date: number; seek: (v: number) => void }) {
  const id = useId();
  const earth = orbit(date);
  const a = 143;
  const r = 30;
  const touch = (e: PointerEvent<SVGSVGElement>) => drag(e, squash, (x,y) => seek(.5 + Math.atan2(y,-x) / (2*Math.PI)));
  return <svg className={styles.turn} viewBox="-207 -146 414 282" role="img" aria-label="A circular orbit seen obliquely. Earth’s north pole keeps its direction as the illuminated hemisphere turns to face the Sun." onPointerDown={touch} onPointerMove={touch}>
    <defs>
      <radialGradient id={`${id}-sun`}><stop stopColor="#fff5c0"/><stop offset=".84" stopColor="#ffce54"/><stop offset="1" stopColor="#ee9d19"/></radialGradient>
      <radialGradient id={`${id}-water`} cx="65%" cy="42%" r="63%"><stop stopColor="#cbe6ef"/><stop offset=".85" stopColor="#659cc2"/><stop offset="1" stopColor="#214c82"/></radialGradient>
    </defs>
    <ellipse rx={a} ry={a*squash} stroke="#899ab2" fill="none"/>
    {ticks.map(angle => <circle key={angle} cx={a*Math.cos(angle*rad)} cy={a*squash*Math.sin(angle*rad)} r={angle%90 ? 1.6 : 3} fill="#5a708e"/>)}
    <g textAnchor="middle" fontSize="14" fill="var(--muted)">
      <text x="-176" y="81">June</text><text x="177" y="81">Dec</text>
      <text x="-110" y="-118">March</text><text x="95" y="124">Sept</text>
    </g>
    <path d={`M0 0L${earth.x*a} ${earth.y*a}`} stroke="#c28b30" strokeWidth="1.5"/>
    <circle r="26" fill="none" stroke="#ecc379"/><circle r="23" fill={`url(#${id}-sun)`}/>
    <g transform={`translate(${a*earth.x} ${a*earth.y})`}>
      <g transform={`rotate(${axis})`}>
        <path d="M0 -40V41" stroke="#193659" strokeWidth="1.6"/>
        <text x="8" y="-34" textAnchor="start" fill="var(--ink)" fontSize="13" stroke="white" strokeWidth="3" paintOrder="stroke">N</text>
      </g>
      <circle r={r} fill={`url(#${id}-water)`}/>
      <path d={shadow(r,-earth.z)} transform={`rotate(${Math.atan2(-earth.y,-earth.x)/rad})`} fill="#0d2147" opacity=".93"/>
      <g transform={`rotate(${axis})`}>
        <path d={`M${-r} 0A${r} ${r*pole.z} 0 0 0 ${r} 0`} stroke="white" fill="none"/>
        <path d={`M0 -40V${-r*axisLength}`} stroke="#22345d" strokeWidth="1.6"/>
        <circle cy={-r*axisLength} r="2.6" fill="white" stroke="#102352"/>
      </g>
    </g>
    <ellipse rx={a} ry={a*squash} fill="none" stroke="transparent" strokeWidth="48" ref={reserveOrbit}/>
  </svg>;
}

// A close-up of the noon limb in the plane containing the Sun and spin
// axis. North is up here, unlike in the oblique orbital view.
export function Meridian({ latitude, delta, set }: {
  latitude: number; delta: number; set: (latitude: number) => void;
}) {
  const field = fieldAt(latitude,12);
  const r = 126;
  const touch = (e: PointerEvent<SVGSVGElement>) => drag(e, 1, (_,y) => {
    const angle = Math.asin(Math.min(1, Math.max(0,-y/r))) / rad;
    set(Math.min(tilt, Math.round(angle*50)/50));
  });
  return <svg className={styles.turn} viewBox="39 -74 164 148" onPointerDown={touch} onPointerMove={touch} role="img" aria-label={`Noon meridian. The Sun is ${Math.abs(delta-latitude).toFixed(2)} degrees from the field’s vertical.`}>
    <circle r={r} fill="#dce9f3" stroke="#335886"/>
    <path d="M39 0H146" stroke="#446189" strokeDasharray="3 3"/>
    {[15,30,-15,-30].map(v => <path key={v} d={`M39 ${r*Math.sin(v*rad)}H${r*Math.cos(v*rad)}`} stroke="#aec2d8"/>)}
    <text x="45" y="15" fontSize="12" fill="#354d73">Equator</text>
    <path d={`M39 ${-field.z*r}H${field.x*r}`} stroke="var(--blue)" strokeWidth="1.75"/>
    <g transform={`rotate(${-latitude})`}>
      <path d="M126 -9V9M126 0H181" stroke="var(--blue)" strokeWidth="2"/>
      <circle cx={r} r="6.5" fill="#ffb528" stroke="#102352" strokeWidth="2"/>
    </g>
    <g transform={`rotate(${-delta})`}>
      <path d="M126 0H184M150 -4l-8 4 8 4" stroke="var(--sun)" strokeWidth="2" fill="none"/>
      <circle cx={r} r="3.5" fill="var(--sun)" stroke="white" strokeWidth="1.3"/>
    </g>
  </svg>;
}
