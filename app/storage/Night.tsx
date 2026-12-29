"use client";

import { useId, useState } from "react";
import { discharge, hours, profiles } from "./model";

const time = (hour: number) => 43 + 245 * hour / hours;
const power = (watts: number) => 111 - watts / 4;
const rating = (watts: number) => 43 + 240 * (watts - 100) / 400;
const store = (kWh: number) => 213 - 184 * (kWh - 30) / 80;
const blue = "var(--blue)", ink = "var(--ink)", rust = "#9c401d";

export default function Night() {
  const id = useId();
  const [profile, setProfile] = useState<keyof typeof profiles>("Short");
  const [stack, setStack] = useState(300);
  const [capacity, setCapacity] = useState(70);
  const { spans, missedKWh, remainingKWh, requiredKWh, requiredW, demandKWh } = discharge(profile, stack, capacity);
  const charge = (kWh: number) => 213 - 67 * kWh / capacity;
  const x = rating(requiredW), y = store(requiredKWh);
  const cutoff = spans.find(s => s.stop < s.end)?.stop;
  return (
    <figure>
      <fieldset className="flex flex-wrap items-center gap-x-5">
        <legend className="sr-only">Load profile</legend>
        {Object.keys(profiles).map(name => (
          <label key={name} className="flex min-h-11 cursor-pointer items-center gap-2">
            <input type="radio" name={id} checked={profile === name}
              onChange={() => setProfile(name as keyof typeof profiles)} />{name}
          </label>
        ))}
        <span className="text-[var(--muted)]">{demandKWh.toFixed(2)} kWh requested</span>
      </fieldset>
      <div className="my-3 grid gap-x-6 sm:grid-cols-2">
        <label>Stack rating <strong className="float-right">{stack} W</strong>
          <input type="range" min={100} max={500} step={10} value={stack} aria-valuetext={`${stack} watts`}
            onChange={e => setStack(e.target.valueAsNumber)} />
        </label>
        <label>Usable tank energy <strong className="float-right">{capacity} kWh</strong>
          <input type="range" min={30} max={110} step={1} value={capacity} aria-valuetext={`${capacity} kilowatt-hours`}
            onChange={e => setCapacity(e.target.valueAsNumber)} />
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <svg viewBox="-7 0 313 254" className="w-full text-[13px]" fill={ink} role="img" aria-label="Useful power delivered in blue, unmet demand hatched, and remaining fraction of usable energy over the night.">
            <defs>
              <pattern id={id} width="6" height="6" patternUnits="userSpaceOnUse">
                <path d="M-1 1L1 -1M0 6L6 0M5 7L7 5" stroke={rust} strokeWidth="1.6" />
              </pattern>
            </defs>
            <text x="43" y="16" fill={blue}>Delivered (W)</text>
            <rect x="177" y="5" width="15" height="12" fill={`url(#${id})`} />
            <text x="198" y="16" fill={rust}>Unmet (W)</text>
            {[0, 84, 168, 252, 336].map(t => <g key={t}>
              <path d={`M${time(t)} 26V111M${time(t)} 146V213`} stroke="var(--line)" />
              <text x={time(t)} y="232" textAnchor="middle">{t}</text>
            </g>)}
            {[0, 150, 330].map(w => <text key={w} x="35" y={power(w) + 4} textAnchor="end">{w}</text>)}
            <text x="43" y="135">Usable energy remaining</text>
            <text x="35" y="151" textAnchor="end">100%</text>
            <text x="35" y="217" textAnchor="end">0%</text>
            <path d="M43 111H288M43 213H288" stroke="var(--muted)" />
            {spans.map(s => <g key={s.start}>
              <rect x={time(s.start)} y={power(s.load)} width={time(s.end) - time(s.start)} height={s.load / 4} fill={`url(#${id})`} />
              <rect x={time(s.start)} y={power(s.output)} width={time(s.stop) - time(s.start)} height={s.output / 4} fill={blue} />
              <path d={`M${time(s.start)} ${charge(s.before)}L${time(s.stop)} ${charge(s.after)}H${time(s.end)}`} fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
            </g>)}
            {cutoff !== undefined && <path d={`M${time(cutoff)} 26V213`} stroke={rust} strokeDasharray="4 3" />}
            <text x="165" y="246" textAnchor="middle">Hours since sunset</text>
          </svg>
        </div>
        <svg viewBox="-7 0 313 254" className="w-full text-[13px]" fill={ink} role="img" aria-label={`The dot is the selected design. Full service requires at least ${requiredW} W and ${requiredKWh} kWh.`}>
          <text x="43" y="16">Usable tank energy (kWh)</text>
          <path d="M43 29V213H283" fill="none" stroke="var(--muted)" />
          <path d={`M${x} 29H283V${y}H${x}Z`} fill="#c6dafb" />
          <path d={`M${x} 29V${y}H283`} fill="none" stroke={blue} strokeWidth="2" />
          <path d={`M43 ${y}H${x}V213`} fill="none" stroke={blue} strokeDasharray="3 3" />
          {[30, requiredKWh, 110].map(v => <text key={v} x="36" y={store(v) + 4} fill={v === requiredKWh ? blue : ink} textAnchor="end">{v}</text>)}
          {[100, requiredW, 500].map(w => <text key={w} x={rating(w)} y="232" fill={w === requiredW ? blue : ink} textAnchor="middle">{w}</text>)}
          <path d={`M43 ${store(capacity)}H${rating(stack)}V213`} fill="none" stroke={ink} strokeOpacity=".5" />
          <circle cx={rating(stack)} cy={store(capacity)} r="6" stroke="white" strokeWidth="2" />
          <text x="165" y="246" textAnchor="middle">Stack rating (W)</text>
        </svg>
      </div>
      <div className="mt-4" role="status">
        <strong>{missedKWh ? `${missedKWh.toFixed(2)} kWh unmet.` : "All demand met."}</strong>{" "}
        {cutoff !== undefined ? `Usable energy runs out at hour ${cutoff.toFixed(1)}.` : `${remainingKWh.toFixed(2)} kWh left at sunrise.`}{" "}
        Full service needs at least {requiredW} W and {requiredKWh} kWh.
      </div>
      <figcaption>The dot marks your battery. In the shaded corner it can meet every request on time. The two limits include conversion, pumping and heating. Only missed useful work counts towards unmet energy.</figcaption>
    </figure>
  );
}
