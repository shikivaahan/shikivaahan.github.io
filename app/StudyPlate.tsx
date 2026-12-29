import OrbitPlate from './OrbitPlate';

const ink = 'var(--ink)', blue = 'var(--blue)', rust = '#a24421';

function Springs() {
  return <>
    {[0, 18].map((d, i) => <g key={d} transform={`translate(0 ${25 + 46 * i})`}>
      {[12, 116 + d, 228 + d].map((start, j) => {
        const end = [92 + d, 204 + d, 308][j];
        return <polyline key={j} fill="none" stroke={j === 1 ? rust : ink} strokeWidth="2"
          points={Array.from({ length: 17 }, (_, n) => `${start + n * (end - start) / 16},${n === 0 || n === 16 ? 0 : n % 2 ? 7 : -7}`).join(' ')} />;
      })}
      {[104, 216].map(x => <rect key={x} x={x + d - 12} y="-12" width="24" height="24" fill={blue} />)}
    </g>)}
    <path stroke={ink} strokeWidth="4" d="M12 6v84M308 6v84" />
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
  // Daily mean at the equator and at 20° N, March to September equinox.
  return <>
    <path d="M8 84H312M160 5V90" stroke="var(--muted)" strokeDasharray="3 4" />
    {[0, 20].map(latitude => {
      const phi = latitude * Math.PI / 180;
      return <polyline key={latitude} stroke={latitude ? rust : blue} strokeWidth="3" fill="none" points={Array.from({ length: 81 }, (_, i) => {
        const delta = Math.asin(Math.sin(23.44 * Math.PI / 180) * Math.sin(i * Math.PI / 80));
        const h = Math.acos(-Math.tan(phi) * Math.tan(delta));
        const mean = 1361 / Math.PI * (h * Math.sin(phi) * Math.sin(delta) + Math.cos(phi) * Math.cos(delta) * Math.sin(h));
        return `${8 + 3.8 * i},${84 - .92 * (mean - 390)}`;
      }).join(' ')} />;
    })}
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
  seasons: [Daylight, 'Daily mean sunlight from March to September: a June low at the equator and a June high at 20° north.'],
} as const;

export default function StudyPlate({ subject }: { subject: keyof typeof studies | 'space' }) {
  if (subject === 'space') return <OrbitPlate />;
  const [Drawing, label] = studies[subject];
  return <svg viewBox="0 0 320 96" role="img" aria-label={label}><Drawing /></svg>;
}
