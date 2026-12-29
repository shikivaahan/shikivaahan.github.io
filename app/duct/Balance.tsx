"use client";
import { useState } from "react";

export default function Balance() {
  const [fast, setFast] = useState(false);
  const [step, setStep] = useState(3);
  const inlet = fast ? 2 : 0.5;
  const outlet = inlet + (1 - inlet) * step / 5;
  const temperature = (1 + 0.2 * inlet ** 2) / (1 + 0.2 * outlet ** 2);
  const speed = outlet / inlet * Math.sqrt(temperature);
  const pressure = temperature / speed;
  // Forces in newtons, with p1 A = 100 N. Infer integrated wall shear.
  const push = 100 * (1 - pressure);
  const net = 140 * inlet ** 2 * (speed - 1);
  const x = (force: number) => 214 + force * 0.87;
  return <figure>
    <label className="flex flex-wrap items-center gap-2">Inlet
      <select value={Number(fast)} onChange={e => setFast(e.target.value === '1')}>
        <option value="0">Mach 0.5 · subsonic</option>
        <option value="1">Mach 2 · supersonic</option>
      </select>
    </label>
    <label className="mt-3 block">Outlet Mach number: {outlet.toFixed(1)}
      <input type="range" min="0" max="5" value={step} aria-valuetext={`Mach ${outlet.toFixed(1)}`} onChange={e => setStep(+e.target.value)} />
    </label>
    <svg viewBox="0 0 320 206" className="mx-auto block w-full max-w-md" role="img" aria-label={`Gas moving right. Total force ${net.toFixed(1)} newtons. Bars from left to right are positive.`}>
      <path d="M214 6V202" stroke="#8292a4" strokeDasharray="3 3" />
      {[['Inlet pressure',0,100],['Outlet pressure',100,push],['Wall friction',push,net],['Net force',0,net]].map(([label,a,b], i) => {
        const width = x(+b)-x(+a);
        const tip = Math.sign(width) * Math.min(7, Math.abs(width));
        const y = 36 + i*50;
        return <g key={label}>
          <text x="8" y={y-15}>{label}: {(+b-+a).toFixed(1)} N</text>
          <path d={`M${x(+a)} ${y}H${x(+b)-tip}`} strokeWidth="6" stroke={width>0?'#214eb0':'#a24421'} />
          {width !== 0 && <path d={`M${x(+b)} ${y}l${-tip} -7v14Z`} fill={width>0?'#214eb0':'#a24421'} />}
        </g>;
      })}
    </svg>
    <strong>Exit speed: {(100*speed).toFixed(1)}% of inlet speed</strong>
    <div>Exit temperature: {(100*temperature).toFixed(1)}% of inlet temperature (kelvin)</div>
    <div>Recoverable pressure: {(100*pressure/temperature**3.5).toFixed(1)}% of inlet stagnation pressure</div>
    <figcaption>Flow to the right. Add the first three arrows tip to tail, starting on the dotted line. Each case uses 100 kPa at entry and a 10 cm² section. The slider chooses an exit state, not a length. No shock inside the selected section.</figcaption>
  </figure>;
}
