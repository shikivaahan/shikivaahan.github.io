"use client";

import { useRef, useState } from 'react';
import { usePlayback } from '../usePlayback';
import { climbClock, sampleClimb } from './clock';
import { rows } from './sections.json';

const full = climbClock(rows, false);
const reduced = climbClock(rows, true);
const duration = full[full.length - 1].time;
const blue = 'var(--blue)', rust = '#a24421';
const y = (feet: number) => 206 - feet * 0.0088;
const clock = (seconds: number) => 38 + seconds * 0.19;
const map = (knots: number) => 238 + (knots - 150) * 2;
const fullPath = full.map(p => `${clock(p.time)},${y(p.altitude)}`).join(' ');
const minuteMarks = [full, reduced].map((track, i) =>
  Array.from({ length: Math.floor(track[track.length - 1].time / 60) }, (_, minute) => {
    const p = sampleClimb(track, 'time', 60 * (minute + 1));
    return <path key={`${i}-${minute}`} d={`M${map(p.tas)} ${y(p.altitude)}h${i ? 8 : -8}`} stroke={i ? rust : blue} strokeWidth="1.7" />;
  })
);
const reducedPath = reduced.map(p => `${clock(p.time)},${y(p.altitude)}`).join(' ');
const mapPath = full.map(p => `${map(p.tas)},${y(p.altitude)}`).join(' ');

export default function ClimbReplay() {
  const figure = useRef<HTMLElement>(null);
  const { progress, playing, play, pause, seek } = usePlayback(figure, 14, { poster: full[10].time / duration });
  const [matched, setMatched] = useState(true);
  const a = sampleClimb(full, 'time', progress * duration);
  const b = matched ? sampleClimb(reduced, 'altitude', a.altitude) : sampleClimb(reduced, 'time', a.time);
  const seconds = Math.round(a.time);
  return <figure ref={figure} data-animation="climb-clocks">
    <strong>Two climbs at 150 KCAS</strong>
    <div className="mt-2 flex flex-wrap gap-x-5" role="group" aria-label="Compare flights at">
      {[true, false].map(same => <label key={String(same)} className="flex min-h-11 items-center gap-2">
        <input type="radio" name="climb-alignment" checked={matched === same} onChange={() => setMatched(same)} />
        {same ? 'Same altitude' : 'Same elapsed time'}
      </label>)}
    </div>
    <svg viewBox="0 0 366 239" className="mx-auto block w-full max-w-xl" role="img" aria-label="Altitude in thousands of feet against time and true airspeed. The full-thrust climb reaches each height earlier, but both follow the same curve on the speed map.">
      <text x="4" y="15">Altitude (1,000 ft)</text>
      {[0, 5, 10, 15, 20].map(h => <g key={h}>
        <text x="24" y={y(h * 1000) + 5} textAnchor="end">{h}</text>
        <path d={`M38 ${y(h * 1000)}H346`} stroke="var(--line)" />
      </g>)}
      <g textAnchor="middle">
        <text x="174" y="15">Time (s)</text>
        <text x="292" y="15">TAS (kt)</text>
        {[0, 200, 400, 600, 800].map(t => <text key={t} x={clock(t)} y="228">{t}</text>)}
        {[150, 175, 200].map(v => <text key={v} x={map(v)} y="228">{v}</text>)}
      </g>
      <g fill="none" strokeWidth="2.4">
        <polyline points={fullPath} stroke={blue} />
        <polyline points={reducedPath} stroke={rust} strokeDasharray="5 3" />
        {minuteMarks}
        <polyline points={mapPath} stroke="var(--ink)" />
      </g>
      {[a, b].map((p, i) => <g key={i} stroke={i ? rust : blue}>
        <path d={`M${clock(p.time)} 206V${y(p.altitude)}H${map(p.tas)}`} fill="none" strokeDasharray="3 3" />
        {[clock(p.time), map(p.tas)].map(x => <circle key={x} cx={x} cy={y(p.altitude)} r={i ? 7 : 4} fill={i ? 'none' : blue} strokeWidth="2" />)}
      </g>)}
    </svg>
    <div className="flex items-center gap-4">
      <button type="button" className="min-w-20 rounded border px-3" onClick={playing ? pause : play}>{playing ? 'Pause' : progress === 1 ? 'Replay' : 'Play'}</button>
      <label className="grow">Full-thrust clock: {seconds} s
        <input type="range" min={0} max={1000} value={Math.round(progress * 1000)} aria-valuetext={`${seconds} seconds`} onChange={e => seek(+e.target.value / 1000)} />
      </label>
    </div>
    <div className="grid grid-cols-2 gap-3">
      {[a, b].map((p, i) => <div key={i}>
        <strong style={{ color: i ? rust : blue }}>{i ? '80% · ring' : 'Full · dot'}</strong><br />
        {p.time.toFixed(0)} s · {p.altitude.toFixed(0)} ft<br />
        {p.tas.toFixed(1)} kt TAS<br />
        Power: {p.power.toFixed(1)} ft/s
      </div>)}
    </div>
    <figcaption>{matched ? `The ring reaches the dot’s position ${(b.time - a.time).toFixed(0)} s later. The map hides a power difference of ${(a.power - b.power).toFixed(1)} ft/s.` : `After ${seconds} s the full-thrust jet is ${(a.altitude - b.altitude).toFixed(0)} ft higher. The speed gap of ${(a.tas - b.tas).toFixed(1)} kt is between flights, not a change within either flight.`} Playback follows the full-thrust climb to 20,000 ft in 14 seconds.</figcaption>
  </figure>;
}
