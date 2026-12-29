import OrbitPlate from './OrbitPlate';

const ink = 'var(--ink)', blue = 'var(--blue)', rust = '#a24421';

function Springs() {
  function coil(start: number, end: number) {
    const pitch = (end - start - 12) / 8;
    return `M${start} 0h6 ` + `c-4 -13 ${pitch/2-4} -13 ${pitch/2} 0 c4 13 ${pitch/2+4} 13 ${pitch/2} 0 `.repeat(8) + 'h6';
  }
  return <>
    <defs>
      <linearGradient id="steel" x1="0" x2="0.3" y1="0" y2="1">
        <stop stopColor="#dce9ff" /><stop offset=".45" stopColor="#8aafeb" /><stop offset="1" stopColor="#5275b1" />
      </linearGradient>
    </defs>
    {[-14, 14].map((d, i) => <g key={d} transform={`translate(0 ${24 + 48*i})`}>
      <path d="M10 15H310" stroke="#b1bfd3" />
      <path d="M10 -18V17M310 -18V17" stroke={ink} strokeWidth="3" />
      <path d="M105 -21v42M215 -21v42" stroke="var(--muted)" strokeDasharray="2 3" />
      {[10, 120+d, 230+d].map((start, j) =>
        <path key={j} d={coil(start, [90+d, 200+d, 310][j])} fill="none" stroke={j === 1 ? rust : ink} strokeWidth="1.7" />)}
      {[105,215].map(x => <g key={x} transform={`translate(${x+d} 0)`}>
        <rect x="-15" y="-15" width="30" height="30" rx="3" stroke={ink} fill="url(#steel)" />
        <path d="M-12 -12H12M-12 11H12" stroke="white" opacity=".6" />
        <circle r="3" fill={ink} />
      </g>)}
    </g>)}
  </>;
}

function Rounding() {
  return <>
    <path stroke={ink} strokeWidth="1.6" d="M16 51H304M40 43v16M160 43v16M280 43v16" />
    <path stroke={blue} strokeWidth="2" fill="none" d="M100 51Q72 7 40 43m0-10v10h10" />
    <circle cx="100" cy="51" r="5" fill={rust} />
    <g textAnchor="middle" fontSize="17" fill={ink}>
      <text x="130" y="23" fill={rust}>−15/16</text>
      <text x="40" y="82" fill={blue}>−1</text><text x="160" y="82">−7/8</text><text x="280" y="82">−3/4</text>
    </g>
  </>;
}

function Daylight() {
  // At the June solstice, viewed along the equator with north up.
  const tilt = 23.44 * Math.PI / 180;
  const phi = 20 * Math.PI / 180;
  const curves = [tilt, -tilt].map(delta => Array.from({ length: 97 }, (_, i) => {
    const projection = Math.sin(phi)*Math.sin(delta) + Math.cos(phi)*Math.cos(delta)*Math.cos(Math.PI*(i/48 - 1));
    return `${136 + i*1.83},${85 - 68*Math.max(0, projection)}`;
  }).join(' '));
  return <>
    <g transform="translate(46 48)">
      <circle r="40" fill="#23477d" />
      <g transform="rotate(-23.44)">
        <path d="M0 -40A40 40 0 0 1 0 40Z" fill="#f9d593" />
        {[-22,-11,0,11,22].map(v => <path key={v} d={`M85 ${v}H${Math.sqrt(1600-v*v)}`} stroke="#b26124" />)}
      </g>
      {[14,28,40].map(rx => <ellipse key={rx} rx={rx} ry="40" fill="none" stroke="white" strokeOpacity=".55" />)}
      <path d="M0 -47V47M-40 0H40" stroke={ink} strokeDasharray="2 2" />
      <path d={`M${-40*Math.cos(phi)} ${-40*Math.sin(phi)}h${80*Math.cos(phi)}`} stroke="white" />
      <circle cx={40*Math.cos(phi)} cy={-40*Math.sin(phi)} r="4" fill={rust} stroke="white" />
    </g>
    {curves.map((points,i) => <polyline key={i} points={points} stroke={i ? blue : rust} fill={i ? blue : '#dda14b'} fillOpacity=".21" strokeWidth="2" />)}
    <path d="M136 85H312M224 9V85" stroke={ink} strokeDasharray="2 3" />
  </>;
}

function Rays() {
  return <g transform="translate(187 48) scale(1.2)">
    <ellipse cx="-27" rx="45" ry="36" stroke={blue} strokeWidth="2" fill="none" />
    <circle r="27" stroke={rust} strokeDasharray="3 3" fill="none" />
    {Array.from({ length: 10 }, (_, i) => {
      const distance = 45 * .64 / (1 + .6 * Math.cos(i * Math.PI / 5));
      return <g key={i} transform={`rotate(${36 * i})`}>
        <path d={`M0 0H${Math.max(27, distance)}`} stroke={ink} />
        <circle cx={distance} r="3" fill={blue} /><circle cx="27" r="2" fill={rust} />
      </g>;
    })}
  </g>;
}

const studies = {
  verification: [Rounding, 'The product −15/16 falls halfway between two representable values and rounds to −1.'],
  numerics: [Springs, 'Both masses move right together. The middle spring keeps its length.'],
  measurements: [Rays, 'Ten rays from one focus intersect an ellipse and a circle at different distances.'],
  seasons: [Daylight, 'A field at 20° north. The area under the June power curve is larger than the area under the December curve.'],
} as const;

export default function StudyPlate({ subject }: { subject: keyof typeof studies | 'space' }) {
  if (subject === 'space') return <OrbitPlate />;
  const [Drawing, label] = studies[subject];
  return <svg viewBox="0 0 320 96" role="img" aria-label={label}><Drawing /></svg>;
}
