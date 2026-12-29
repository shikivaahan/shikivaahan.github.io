// Equatorial section, Sun in the orbital plane. Parallel rays graze Earth
// at y = ±R and cut the 700 km reference circle at x = sqrt(a² − R²).
const a = 152;
const r = a * 6378 / 7078;
const edge = Math.sqrt(a * a - r * r);
const angle = Math.asin(r / a) * 180 / Math.PI;

export default function OrbitPlate() {
  return (
    <svg className="orbit-plate" viewBox="-260 -188 550 376" role="img" aria-label="At 700 km, sunlight from the right reaches 64.3% of the circular orbit. The dashed arc lies in Earth’s shadow. The little mirror keeps its tilt.">
      <defs>
        <radialGradient id="day" cx="0" cy=".5" r=".63">
          <stop stopColor="#fff1c5" />
          <stop offset=".08" stopColor="#99d1ff" />
          <stop offset=".55" stopColor="#3866bf" />
          <stop offset="1" stopColor="#183569" />
        </radialGradient>
        <linearGradient id="rays" gradientUnits="userSpaceOnUse" x1="-290" x2="-120">
          <stop stopColor="#ffe6ac" stopOpacity="0" />
          <stop offset="1" stopColor="#ffe6ac" stopOpacity=".8" />
        </linearGradient>
      </defs>
      <g transform="scale(-1 1)">
      <path fill="#091938" d={`M0 ${-r}H300V${r}H0Z`} />
      {Array.from({ length: 15 }, (_, i) => {
        const y = (i - 7) * r / 7;
        const end = i === 0 || i === 14 ? 300 : -Math.sqrt(r * r - y * y);
        return <path key={i} stroke="url(#rays)" d={`M-290 ${y}H${end}`} />;
      })}
      <g stroke="#ffe6ac" fill="none" strokeWidth="2">
        {[-4, 0, 4].map(i => <path key={i} d={`M-228 ${i * r / 7 - 5}l7 5-7 5`} />)}
      </g>
      <circle r={r} fill="url(#day)" />
      <path d={`M0 ${-r}a${r} ${r} 0 0 1 0 ${2 * r}Z`} fill="#11264d" />
      <g stroke="#b6d8ff" opacity=".24" fill="none">
        {[.24, .47, .68, .85, .96].map(f => <ellipse key={f} rx={r * f} ry={r} />)}
        {Array.from({ length: 11 }, (_, i) => {
          const lat = (i - 5) * Math.PI / 12;
          return <path key={i} d={`M${-r * Math.cos(lat)} ${r * Math.sin(lat)}h${2 * r * Math.cos(lat)}`} />;
        })}
        <circle r={r} />
      </g>
      <path d={`M0 ${-r}V${r}`} stroke="#c6e6ff" opacity=".55" />
      <g fill="none" strokeWidth="3">
        <path d={`M${edge} ${r}A152 152 0 1 1 ${edge} ${-r}`} stroke="#ffe6ac" />
        <path d={`M${edge} ${-r}A152 152 0 0 1 ${edge} ${r}`} stroke="#a3bee9" strokeDasharray="4 6" />
      </g>
      {[-1, 1].map(sign => <circle key={sign} cx={edge} cy={sign * r} r="5" fill="#fff" />)}
      </g>
      <g className="preview-orbit">
        <g transform={`translate(${a} 0)`}>
          <g className="preview-mirror">
            <circle r="12" stroke="#e9f2ff" strokeWidth="1.5" fill="#102352" />
            <path d="M5 -8.66L-5 8.66" strokeWidth="4" stroke="#ffdf95" />
            <path d="M6 -8L-4 9.32" strokeWidth="1.5" stroke="white" />
          </g>
        </g>
      </g>
      <g fill="#fff" fontSize="18" fontWeight="510" textAnchor="middle">
        <text y="6">Earth</text>
        <text x="224" y="-18" fill="#ffe6ac" stroke="#102352" strokeWidth="6" paintOrder="stroke">Sunlight</text>
        <text x="-209" y="-9">Shadow</text>
        <text x="-209" y="15" fill="#bad4ff">{(2 * angle).toFixed(1)}°</text>
      </g>
    </svg>
  );
}
