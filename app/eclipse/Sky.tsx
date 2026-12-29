import { memo } from "react";
import { entry, rad } from "./lap";

export const orbit = 132;
const earth = orbit * Math.sin(entry * rad);
const latitudes = Array.from({ length: 17 }, (_, i) => {
  const lat = (i - 8) * Math.PI / 18;
  return <path key={i} d={`M${-100 * Math.cos(lat)} ${100 * Math.sin(lat)}h${200 * Math.cos(lat)}`} />;
});
const longitudes = Array.from({ length: 8 }, (_, i) =>
  <ellipse key={i} rx={100 * Math.sin((i + 1) * Math.PI / 18)} ry="100" />);

// An engraved atlas, not a rotating surface map. The terminator and both
// grazing rays use the same Sun direction and radius as the work integral.
export const Sky = memo(function Sky({ shadow }: { shadow: boolean }) {
  return <g>
    <defs>
      <linearGradient id="sun-sea" x1="0" x2="1">
        <stop stopColor="#163868" /><stop offset=".45" stopColor="#11254e" />
        <stop offset=".51" stopColor="#183d76" /><stop offset=".78" stopColor="#245caa" /><stop offset="1" stopColor="#80c8e4" />
      </linearGradient>
      <linearGradient id="sun-land" x1="0" x2="1">
        <stop stopColor="#315481" /><stop offset=".5" stopColor="#244476" />
        <stop offset=".55" stopColor="#3565a1" /><stop offset=".8" stopColor="#5293ba" /><stop offset="1" stopColor="#a6d4d0" />
      </linearGradient>
      <linearGradient id="sun-edge"><stop stopColor="#285797" /><stop offset=".5" stopColor="#95c8ff" /><stop offset="1" stopColor="#fff4be" /></linearGradient>
      <radialGradient id="sun-atmosphere" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="100">
        <stop offset=".84" stopColor="#b7e8ff" stopOpacity="0" /><stop offset=".98" stopColor="#b7e8ff" stopOpacity=".28" /><stop offset="1" stopColor="#fff5cc" stopOpacity=".9" />
      </radialGradient>
      <linearGradient id="sun-beam" gradientUnits="userSpaceOnUse" x1="-222" x2="222"><stop stopColor="#ffe7a1" stopOpacity=".08" /><stop offset=".84" stopColor="#ffe7a1" stopOpacity=".48" /><stop offset="1" stopColor="#ffe7a1" stopOpacity="0" /></linearGradient>
      <clipPath id="sea-disc"><circle r="100" /></clipPath>
    </defs>
    {shadow && <path d={`M-220 ${-earth}H0V${earth}H-220Z`} fill="#050f26" />}
    {Array.from({ length: 21 }, (_, i) => {
      const y = (i - 10) * earth / 8;
      const tangent = Math.abs(i - 10) >= 8;
      return <g key={i}>
        <path d={`M-222 ${y}H222`} stroke="url(#sun-beam)" strokeWidth=".9" />
        {!tangent && shadow && <path d={`M-222 ${y}H0`} stroke="#050f26" strokeWidth="2.5" />}
        {Math.abs(i - 10) === 8 && shadow && <path d={`M-213 ${y}H180`} stroke="#ffe5a4" opacity=".7" />}
      </g>;
    })}
    <g fill="none" stroke="#ffe7a3" strokeWidth="1.6">
      {[-5, -2, 2, 5].map(i => <path key={i} d={`M187 ${earth * i / 8}h-22l6 -4m-6 4 6 4`} />)}
    </g>
    <g transform={`scale(${earth / 100})`}>
      <circle r="100" fill="url(#sun-sea)" />
      <g clipPath="url(#sea-disc)">
        <path fill="url(#sun-land)" fillRule="evenodd" d="M-102 -92L-60 -80 -52 -77 -48 -79 -31 -74 -36 -67 -30 -61 -40 -58 -51 -53 -48 -45 -62 -43 -68 -36 -75 -31 -72 -23 -70 -14 -64 -10 -55 -13 -45 -8 -41 -4 -39 -5 -33 0 -22 4 -19 8 -22 15 -28 19 -31 30 -40 37 -44 47 -48 48 -53 61 -56 67 -53 73 -49 79 -56 77 -63 67 -65 54 -66 40 -74 29 -80 20 -80 10 -74 -1 -78 -6 -84 -12 -100 -19ZM-45 -85L-12 -95 -2 -91 -5 -84 -15 -82 -21 -75 -28 -73 -32 -79ZM10 -44L29 -47 32 -43 42 -39 53 -37 57 -32 61 -23 67 -14 74 -11 69 -3 63 2 59 10 60 16 56 23 51 26 49 35 42 45 34 47 30 41 29 32 25 23 25 15 22 11 23 3 18 -1 8 -4 -1 -3 -8 -9 -10 -17 -7 -26 2 -34 5 -42ZM6 -49L5 -56 14 -56 10 -62 19 -66 26 -65 32 -70 25 -72 27 -80 38 -86 46 -84 39 -76 44 -73 50 -79 56 -81 76 -88 103 -66 106 -22 95 -15 93 -7 90 -12 89 -20 84 -23 78 -29 73 -21 68 -18 61 -28 57 -38 51 -46 44 -46 42 -52 36 -51 31 -48 26 -55 23 -58 22 -55 25 -50 20 -52 16 -56 14 -51ZM-1 -62L1 -70 6 -63 4 -60ZM62 24L66 17 68 21 65 30 61 34Z" />
        <g stroke="#e1f5ff" strokeLinecap="round" fill="none" opacity=".22">
          <path d="M-103 -24Q-68 -50 -35 -32T11 -26M-26 68Q-9 59 22 64T69 56M43 -68Q64 -62 86 -65M-37 -66Q-6 -74 18 -67M53 -9Q73 -7 87 -22" strokeWidth="2" />
          <path d="M-96 -29Q-70 -48 -39 -35T-4 -25M-35 68Q-15 56 19 61T71 52M-16 73Q13 65 29 69T71 61M54 -71Q70 -62 87 -68M43 -5Q68 2 93 -21M-29 33Q-9 24 9 37" />
        </g>
        <path d="M-100 -100H0V100H-100Z" fill="#061734" opacity=".42" />
        <g opacity=".25" stroke="#a2d0ef" fill="none" strokeWidth=".55">{longitudes}{latitudes}</g>
        <path d="M0 -100V100" stroke="#badfff" strokeWidth=".7" opacity=".55" />
        <path d="M0 -100A100 100 0 0 1 0 100Z" fill="url(#sun-atmosphere)" />
      </g>
      <circle r="100" fill="none" stroke="url(#sun-edge)" strokeWidth="1.25" />
    </g>
  </g>;
});
