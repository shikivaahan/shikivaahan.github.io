"use client";

import { useState } from "react";
import { declination, peaks, response, sun, tilt, year } from "./solar";
import styles from "./Sun.module.css";

const warm = "var(--sun)";
const blue = "var(--blue)";
const quarters = ["Dec", "Mar", "Jun", "Sep", "Dec"];
const latitudeText = (v: number) => v === 0 ? "Equator" : `${Math.abs(v)}° ${v > 0 ? "N" : "S"}`;
const signed = (v: number) => `${v > 0 ? "+" : ""}${v}`;
const times = (offset: number) => offset ? [-offset, offset] : [0];
const separation = (offset: number) => offset ? `${(2 * offset).toFixed(1)} days apart` : "One peak in June";

function Latitude({ value, set }: { value: number; set: (v: number) => void }) {
  return <label>
    <span className={styles.row}>Field latitude <strong className={styles.blue}>{latitudeText(value)}</strong></span>
    <input type="range" min={0} max={tilt} step={0.02} value={value} aria-valuetext={latitudeText(value)} onChange={e => set(+e.target.value)} />
  </label>;
}

// Orthographic view perpendicular to the noon meridian. The Sun is on the right.
function Earth({ latitude, delta }: { latitude: number; delta: number }) {
  const x = 79 * Math.cos(latitude * Math.PI / 180);
  const y = -79 * Math.sin(latitude * Math.PI / 180);
  return <svg className={styles.globe} viewBox="-96 -116 302 240" role="img" aria-label={`Earth at noon. Field at ${latitudeText(latitude)}. Sun overhead at ${latitudeText(delta)}. Beam is ${Math.abs(delta - latitude).toFixed(2)} degrees from vertical.`}>
    <circle r="79" fill="#dae3f4" />
    <g transform={`rotate(${-delta})`}>
      <path d="M0 -79A79 79 0 0 1 0 79Z" fill="#fff2d9" />
      {[-42,-28,-14,0,14,28,42].map(h => {
        const start = Math.sqrt(79 ** 2 - h ** 2);
        return <path key={h} d={`M${start} ${h}H151 m-27 -3l-6 3 6 3`} fill="none" stroke={warm} opacity=".55" />;
      })}
      <path d="M0 -79V79" stroke="var(--muted)" />
      <circle cx="79" r="4" fill={warm} />
    </g>
    <g stroke="var(--ink)" strokeWidth=".65" fill="none">
      <circle r="79" />
      {[24,46,66].map(rx => <ellipse key={rx} rx={rx} ry="79" opacity=".38" />)}
      {[-60,-30,30,60].map(h => <path key={h} opacity=".38" d={`M${-Math.sqrt(79 ** 2 - h ** 2)} ${h}H${Math.sqrt(79 ** 2 - h ** 2)}`} />)}
      <path d="M0 -94V94M-79 0H79" strokeDasharray="3 2" />
    </g>
    <text x="0" y="-98" textAnchor="middle" fill="var(--ink)">N</text>
    <text x="-68" y="17" fontSize="13" fill="var(--ink)">Equator</text>
    <g transform={`translate(${x} ${y})`}>
      <path d={`M${-2*x} 0H0`} stroke={blue} strokeWidth="1.6" />
      <circle cx={-2*x} r="3.5" stroke={blue} fill="var(--wash)" />
      <path d="M0 -15V15M0 0H94" transform={`rotate(${-latitude})`} stroke={blue} strokeWidth="1.75" />
      <path d="M0 0H112M20 -4L12 0L20 4" transform={`rotate(${-delta})`} stroke={warm} strokeWidth="2.25" fill="none" />
      <circle r="5" fill={blue} stroke="white" strokeWidth="1.5" />
    </g>
    <text x="199" y="117" textAnchor="end" fontSize="14" fill={warm}>Sunlight from right</text>
  </svg>;
}

type Curve = { values: number[]; color: string; dashed?: boolean; fill?: boolean; marks?: [number,number][] };
const sample = (f: (u: number) => number) => Array.from({ length: 257 }, (_, i) => f(i / 256));

// HTML labels and extrema stay at reading size as the graph changes aspect ratio.
function Plot({ curves, low, high, labels, title, difference = false }: {
  curves: Curve[]; low: number; high: number; labels: string[]; title: string; difference?: boolean;
}) {
  const y = (v: number) => 100 * (high - v) / (high - low);
  const ticks = low < 0 && high > 0 ? [high,0,low] : [high,low];
  const paths = curves.map(c => c.values.map((v, i) => `${i ? 'L' : 'M'}${i} ${y(v).toFixed(3)}`).join(''));
  return <div className={styles.plot} role="img" aria-label={title}>
    <svg viewBox="0 0 256 100" preserveAspectRatio="none" aria-hidden="true">
      {ticks.map(v => <path key={v} d={`M0 ${y(v)}h256`} stroke={v === 0 ? "var(--muted)" : "var(--line)"} />)}
      <path d="M128 0V100" stroke="var(--muted)" strokeDasharray="2 4" />
      {difference && [1,-1].map(sign => <path key={sign} fill={sign === 1 ? blue : warm} opacity=".2"
        d={`M0 ${y(0)}` + curves[0].values.map((v,i) => `L${i} ${y(sign*v > 0 ? v : 0).toFixed(3)}`).join('') + `L256 ${y(0)}Z`} />)}
      {curves.map((c,i) => <path key={i} d={paths[i] + (c.fill ? "L256 100H0Z" : "")} fill={c.fill ? c.color : "none"} fillOpacity=".14" stroke={c.color} strokeWidth={c.dashed ? 1.8 : 2.35} strokeDasharray={c.dashed ? "5 4" : undefined} />)}
    </svg>
    {ticks.map(v => <span key={v} className={styles.tick} style={{top:`${y(v)}%`}}>{v}</span>)}
    <div>{labels.map((label,i) => <span className={styles.date} key={i} style={{left:`${100*i/(labels.length-1)}%`}}>{label}</span>)}</div>
    {curves.map(c => c.marks?.map(([x,v],i) => <span key={i} className={`${styles.mark} ${c.dashed ? styles.ring : ''}`} style={{left:`${100*x}%`,top:`${y(v)}%`,backgroundColor:c.dashed ? undefined : c.color}} />))}
  </div>;
}

export function Daylight() {
  const [latitude, setLatitude] = useState(20);
  const [delta, setDelta] = useState(tilt);
  const day = sun(latitude, delta);
  const overhead = sun(latitude, latitude);
  const power = sample(u => day.power(4 + 16*u));
  const reference = sample(u => overhead.power(4 + 16*u));
  const change = power.map((v,i) => v - reference[i]);
  const scale = Math.max(1, Math.ceil(Math.max(...change.map(Math.abs))));
  const energy = day.mean * .0864;
  const extra = (day.mean - overhead.mean) * .0864;
  return <figure className={styles.sheet}>
    <div className={styles.pair}>
      <Latitude value={latitude} set={setLatitude} />
      <label><span className={styles.row}>Sun overhead at <strong className={styles.warm}>{latitudeText(delta)}</strong></span>
        <input type="range" min={-tilt} max={tilt} step={0.02} value={delta} aria-valuetext={latitudeText(delta)} onChange={e => setDelta(+e.target.value)} />
      </label>
    </div>
    <div className={styles.controls}>
      <button type="button" onClick={() => setDelta(latitude)}>Over the field</button>
      <button type="button" onClick={() => setDelta(tilt)}>June solstice</button>
      <button type="button" onClick={() => setDelta(-tilt)}>December solstice</button>
    </div>
    <div className={styles.pair}>
      <div>
        <Earth latitude={latitude} delta={delta} />
        <div className={styles.row}><strong className={styles.blue}>Field at noon</strong><span>{Math.abs(latitude - delta).toFixed(2)}° from overhead</span></div>
      </div>
      <div>
        <strong>Power on the field · W/m²</strong>
        <div className={styles.note}>Solid: selected day · Dashed: Sun overhead at noon</div>
        <Plot title={`Noon ${day.noon.toFixed(2)} watts per square metre. Daylight ${day.hours.toFixed(2)} hours.`} low={0} high={1400} labels={["4", "8", "Noon", "16", "20"]} curves={[
          { values:power, color:blue, fill:true }, { values:reference, color:warm, dashed:true },
        ]} />
        <div>Noon: <strong>{day.noon.toFixed(2)} W/m²</strong></div>
        <div>{day.hours.toFixed(2)} hours of daylight</div>
        <div>Daily energy: <strong>{energy.toFixed(3)} MJ/m²</strong></div>
      </div>
    </div>
    <div className={styles.divider}>
      <div className={styles.row}><strong>Change from the overhead day · W/m²</strong><span className={styles.note}>Vertical scale adjusts</span></div>
      <Plot title={`Hourly difference. Noon change ${(day.noon - overhead.noon).toFixed(2)} watts per square metre. Net change ${extra.toFixed(3)} megajoules per square metre.`} curves={[{values:change,color:"var(--ink)"}]} low={-scale} high={scale} labels={["4", "8", "Noon", "16", "20"]} difference />
      <div className={styles.row}><span>Noon: <strong>{(day.noon - overhead.noon).toFixed(2)} W/m²</strong></span><span>Whole day: <strong>{signed(+extra.toFixed(3))} MJ/m²</strong></span></div>
    </div>
    <figcaption>Viewed edge-on, the blue latitude line runs from midnight to noon. The short crossbar is the field, the line out from it the local vertical. Earth’s fixed tilt lets the overhead point range from 23.44° south to 23.44° north. The dashed curve keeps the Sun directly above this field at noon. Subtract it to see where the selected day gains light above zero and loses it below.</figcaption>
  </figure>;
}

function annual(values: number[], maxima: number[], at: (day: number) => number, dashed = false): Curve {
  return { values, dashed, color: dashed ? warm : blue, marks:maxima.map(day => [day/year+.5, at(day)]) };
}

export function Merger() {
  const [latitude, set] = useState(14);
  const peak = peaks(latitude);
  const day = (d: number) => sun(latitude, declination(d));
  const days = sample(u => year * (u - .5)).map(day);
  const base = day(0).mean;
  const span = peak.daily ? 1.36 * peak.daily : 30;
  const close = (d: number) => day(d).mean - base;
  const size = peak.dip || -close(span);
  const label = (v: number) => v < .001 ? v.toExponential(2) : +v.toPrecision(4);
  return <figure className={styles.sheet}>
    <Latitude value={latitude} set={set} />
    <div className={styles.controls}>
      {[0,10,14,14.38,20,tilt].map(v => <button type="button" key={v} onClick={() => set(v)}>{latitudeText(v)}</button>)}
    </div>
    <div>
      <div className={styles.row}><strong>Noon · W/m²</strong><span>{separation(peak.noon)}</span></div>
      <Plot title={`Noon power: ${separation(peak.noon)}`} curves={[annual(days.map(v => v.noon), times(peak.noon), d => day(d).noon)]} low={900} high={1400} labels={quarters} />
    </div>
    <div>
      <div className={styles.row}><strong>24-hour mean · W/m²</strong><span>{separation(peak.daily)}</span></div>
      <Plot title={`Daily mean: ${separation(peak.daily)}`} curves={[annual(days.map(v => v.mean), times(peak.daily), d => day(d).mean)]} low={240} high={500} labels={quarters} />
    </div>
    <div className={styles.divider}>
      <div className={styles.row}><strong>Close-up of June</strong><span>Dip: <strong>{peak.dip ? label(peak.dip) : 0} W/m²</strong></span></div>
      <Plot title={`Magnified daily mean relative to June solstice. ${peak.daily ? `Peaks ${peak.dip.toPrecision(4)} watts per square metre above June.` : 'No dip.'}`} labels={[`−${span.toFixed(1)} d`,"Solstice",`+${span.toFixed(1)} d`]} low={peak.daily ? -.2 : -1} high={peak.daily ? 1 : .2} curves={[{ values:sample(u => close(span*(2*u-1))/size), color:warm, marks:times(peak.daily).map(d => [.5+d/(2*span),close(d)/size]) }]} />
      <div className={styles.note}>Zero is the daily mean at the June solstice ({base.toFixed(3)} W/m²). One vertical unit here is {label(size)} W/m². Both scales adjust.</div>
    </div>
    <figcaption>Dots mark maxima. The two annual views keep fixed scales. The close-up stretches the tiny differences around the solstice. At 14° N the peaks are real, even though the daily curve looks flat.</figcaption>
  </figure>;
}

export function Memory() {
  const [latitude, set] = useState(10);
  const [tau, setTau] = useState(30);
  const { values, maxima, mean } = response(latitude, tau);
  const delayed = (d: number) => sun(latitude, declination(d - tau)).mean - mean;
  const shifted = times(peaks(latitude).daily).map(d => d + tau);
  const at = (d: number) => values[Math.round((d/year+.5)*values.length) % values.length];
  const curves = [annual(sample(u => delayed(year*(u-.5))), shifted, delayed, true), annual(sample(u => at(year*(u-.5))), maxima, at)];
  const scale = Math.ceil(Math.max(...curves[0].values.map(Math.abs)) / 10) * 10;
  return <figure className={styles.sheet}>
    <div className={styles.pair}>
      <Latitude value={latitude} set={set} />
      <label><span className={styles.row}>Response time <strong>{tau} days</strong></span>
        <input type="range" min="5" max="60" step="5" value={tau} onChange={e => setTau(+e.target.value)} />
      </label>
    </div>
    <div>
      <strong>Departure from the annual mean · W/m²</strong>
      <Plot title={`Delayed sunlight has ${shifted.length} maxima; heat storage has ${maxima.length}.`} low={-scale} high={scale} curves={curves} labels={quarters} />
    </div>
    {[shifted, maxima].map((dates,i) => <div key={i} className={styles.row}>
      <strong className={i ? styles.blue : styles.warm}>{i ? 'Heat storage · solid' : `Delay of ${tau} days · dashed`}</strong>
      <span>{dates.length === 2 ? 'Peaks' : 'Peak'} at {dates.map(d => signed(+d.toFixed(1))).join(' and ')} days</span>
    </div>)}
    <figcaption>Dates count from the June solstice. Rings mark the peaks of sunlight shifted in time; dots mark peaks of the repeating thermal response. Keep the field at 10° N and shorten the response time. The dashed curve slides intact. The solid curve changes shape. Its vertical units represent outgoing power, not degrees of temperature.</figcaption>
  </figure>;
}
