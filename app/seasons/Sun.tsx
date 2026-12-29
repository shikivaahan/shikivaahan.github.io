"use client";

import { useId, useMemo, useRef, useState, type PointerEvent } from "react";
import { usePlayback } from "../usePlayback";
import { Arctic, Field, Meridian, Orrery } from "./Earth";
import { atLatitude, beam, daylightSamples, declination, north, passageSeconds, peaks, response, sun, tilt, year } from "./solar";
import styles from "./Sun.module.css";

const warm = "var(--sun)";
const blue = "var(--blue)";
const quarters = ["Dec", "Mar", "Jun", "Sep", "Dec"];
const latitudeText = (v: number) => Math.abs(v) < .005 ? "Equator" : `${+Math.abs(v).toFixed(2)}° ${v > 0 ? "N" : "S"}`;
const timeText = (hour: number) => {
  const minutes = Math.round(hour * 60);
  return `${String(Math.floor(minutes / 60)).padStart(2,'0')}:${String(minutes % 60).padStart(2,'0')}`;
};
const signed = (v: number) => `${v > 0 ? "+" : ""}${v}`;
const times = (offset: number) => offset ? [-offset, offset] : [0];
const separation = (offset: number) => offset ? `${(2 * offset).toFixed(1)} days apart` : "One peak in June";

function Latitude({ value, set }: { value: number; set: (v: number) => void }) {
  return <label>
    <span className={styles.row}>Field latitude <strong className={styles.blue}>{latitudeText(value)}</strong></span>
    <input type="range" min={0} max={tilt} step={0.02} value={value} aria-valuetext={latitudeText(value)} onChange={e => set(+e.target.value)} />
  </label>;
}

type Clock = ReturnType<typeof usePlayback>;

function Playback({ clock, name, value, step, label, position = clock.progress, seek = clock.seek }: {
  clock: Clock; name: string; value: string; step: number; label: string;
  position?: number; seek?: (fraction: number) => void;
}) {
  return <div className={styles.playback}>
    <button type="button" className={styles.play} onClick={clock.playing ? clock.pause : clock.play}>
      <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="currentColor">
        <path d={clock.playing ? "M3 2h4v12H3zM9 2h4v12H9z" : "M3 1L15 8L3 15Z"} />
      </svg>
      {clock.playing ? 'Pause' : clock.progress === 1 ? 'Replay' : name}
    </button>
    <input type="range" aria-label={label} min={0} max={step} step={1} value={Math.round(position*step)} aria-valuetext={value} onChange={e => seek(+e.target.value/step)} />
    <strong>{value}</strong>
    <button type="button" aria-label={`Restart: ${label}`} onClick={clock.restart}>
      <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M3 2v6h6M3 8a7.25 7.25 0 1 1 .4 5"/></svg>
    </button>
  </div>;
}

type Curve = { values: number[]; fractions?: number[]; color: string; dashed?: boolean; marks?: [number,number][] };
const abscissa = (c: Curve, i: number) => c.fractions ? (256 * c.fractions[i]).toFixed(5) : i;
const sample = (f: (u: number) => number) => Array.from({ length: 257 }, (_, i) => f(i / 256));

// HTML labels and extrema stay at reading size as the graph changes aspect ratio.
function Plot({ curves, low, high, labels, title, difference = false, clock, cursor, reference }: {
  curves: Curve[]; low: number; high: number; labels: string[]; title: string; difference?: boolean;
  clock?: Clock; cursor?: number; reference?: number;
}) {
  const y = (v: number) => 100 * (high - v) / (high - low);
  const ticks = low < 0 && high > 0 ? [high,0,low] : [high,low];
  const id = useId();
  const paths = useMemo(() => curves.map(c => c.values.map((v, i) =>
    `${i ? 'L' : 'M'}${abscissa(c,i)} ${(100 * (high-v) / (high-low)).toFixed(3)}`).join('')), [curves,low,high]);
  const regions = useMemo(() => {
    if (!difference) return [];
    const zero = 100 * high / (high-low);
    return [1,-1].map(sign => `M0 ${zero}` + curves[0].values.map((v,i) =>
      `L${abscissa(curves[0],i)} ${(zero - 100*(sign*v > 0 ? v : 0)/(high-low)).toFixed(3)}`).join('') + `L256 ${zero}Z`);
  }, [curves,difference,high,low]);
  function inspect(event: PointerEvent<HTMLDivElement>) {
    if (!clock || !event.isPrimary || event.button > 0) return;
    const el = event.currentTarget;
    if (event.type === 'pointerdown') el.setPointerCapture(event.pointerId);
    if (!el.hasPointerCapture(event.pointerId)) return;
    const rect = el.getBoundingClientRect();
    clock.seek(Math.min(1,Math.max(0,(event.clientX-rect.left)/rect.width)));
  }
  return <div className={`${styles.plot} ${clock ? styles.scrub : ''}`} role="img" aria-label={title} onPointerDown={inspect} onPointerMove={inspect}>
    <svg viewBox="0 0 256 100" preserveAspectRatio="none" aria-hidden="true">
      {ticks.map(v => <path key={v} d={`M0 ${y(v)}h256`} stroke={v === 0 ? "var(--muted)" : "var(--line)"} />)}
      <path d="M128 0V100" stroke="var(--muted)" strokeDasharray="2 4" />
      {reference !== undefined && <path d={`M0 ${y(reference)}H256`} stroke={blue} strokeDasharray="5 3"/>}
      {clock && <defs><clipPath id={id}><rect x="0" y="-5" width={256*clock.progress} height="110"/></clipPath></defs>}
      {clock && <g opacity=".3">{paths.map((path,i) => <path key={i} d={path} fill="none" stroke={curves[i].color} strokeWidth="1.6" strokeDasharray="3 3"/>)}</g>}
      <g clipPath={clock ? `url(#${id})` : undefined}>
        {regions.map((d,i) => <path key={i} d={d} fill={i ? warm : blue} opacity=".29"/>)}
        {clock && low === 0 && <path d={paths[0] + "L256 100H0Z"} fill={curves[0].color} opacity=".13"/>}
        {curves.map((c,i) => <path key={i} d={paths[i]} fill="none" stroke={c.color} strokeWidth={c.dashed ? 1.8 : 2.35} strokeDasharray={c.dashed ? "5 4" : undefined} />)}
      </g>
      {clock && <path d={`M${256*clock.progress} 0v100`} stroke="var(--ink)" opacity=".6" />}
    </svg>
    {ticks.map(v => <span key={v} className={styles.tick} style={{top:`${y(v)}%`}}>{v}</span>)}
    <div>{labels.map((label,i) => <span className={styles.date} key={i} style={{left:`${100*i/(labels.length-1)}%`}}>{label}</span>)}</div>
    {clock && cursor !== undefined && <span className={styles.mark} style={{left:`${100*clock.progress}%`,top:`${y(cursor)}%`,backgroundColor:curves[0].color}}/>}
    {curves.map(c => c.marks?.map(([x,v],i) => <span key={i} className={`${styles.mark} ${c.dashed ? styles.ring : ''}`} style={{left:`${100*x}%`,top:`${y(v)}%`,backgroundColor:c.dashed ? undefined : c.color}} />))}
  </div>;
}

const hours = ["00","06","Noon","18","24"];

export function Daylight() {
  const figure = useRef<HTMLElement>(null);
  const clock = usePlayback(figure, 17, { poster: 1/3 });
  const [latitude, setLatitude] = useState(20);
  const [delta, setDelta] = useState(tilt);
  const day = useMemo(() => sun(latitude,delta), [latitude,delta]);
  const curves = useMemo(() => {
    const { times, fractions } = daylightSamples(0, 24, day);
    return [{ values: times.map(day.power), fractions, color: blue }];
  }, [day]);
  const hour = clock.progress * 24;
  const elevation = day.elevation(hour);
  return <figure className={styles.sheet} ref={figure} data-animation="earth-rotation">
    <div className={styles.sky}>
      <Arctic latitude={latitude} delta={delta} hour={hour} seek={clock.seek}/>
      <div className={styles.near}>
        <Field elevation={elevation}/>
        <div>
          <strong className={styles.view}>Facing the Sun</strong>
          <div className={styles.note}>Sun {Math.abs(elevation).toFixed(1)}° {elevation < 0 ? 'below' : 'above'} horizon</div>
          <strong className={styles.warm}>{(100 * day.power(hour)/beam).toFixed(1)}% of the beam</strong>
        </div>
      </div>
    </div>
    <div className={styles.row}>
      <strong className={styles.blue}>{day.power(hour).toFixed(1)} W/m² now</strong>
      <span>{day.energy(hour).toFixed(2)} MJ/m² so far</span>
    </div>
    <Plot title="Power on a horizontal field through a solar day. The shaded area is the energy received since midnight." low={0} high={beam} labels={hours} curves={curves} clock={clock} cursor={day.power(hour)} />
    <Playback clock={clock} name="Turn Earth" label="Local solar time" value={timeText(hour)} step={1440}/>
    <div className={styles.controls}>
      <button type="button" onClick={() => clock.seek(.5-day.hours/48)}>Sunrise {timeText(12-day.hours/2)}</button>
      <button type="button" onClick={() => clock.seek(.5)}>Noon</button>
      <button type="button" onClick={() => clock.seek(.5+day.hours/48)}>Sunset {timeText(12+day.hours/2)}</button>
    </div>
    <div className={`${styles.pair} ${styles.divider}`}>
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
    <figcaption>Drag around the globe or along the curve. We look down on the North Pole; the rim is the equator. The side view turns to face the Sun, showing its true height, not its compass direction. The brown crossbar measures the width of light caught by the blue field. Coastlines: Natural Earth.</figcaption>
  </figure>;
}

export function Comparison() {
  const figure = useRef<HTMLElement>(null);
  const clock = usePlayback(figure, 12, { poster: .5 });
  const [latitude, setLatitude] = useState(20);
  const [delta, setDelta] = useState(tilt);
  const { day, overhead, power, difference, scale } = useMemo(() => {
    const day = sun(latitude,delta), overhead = sun(latitude,latitude);
    const { times, fractions } = daylightSamples(4, 20, day, overhead);
    const power = [{values:times.map(day.power), fractions, color:blue},
      {values:times.map(overhead.power), fractions, color:warm, dashed:true}];
    const change = power[0].values.map((v,i) => v - power[1].values[i]);
    const scale = Math.max(1,Math.ceil(Math.max(...change.map(Math.abs))));
    return { day, overhead, power, difference:[{values:change, fractions, color:'var(--ink)'}], scale };
  }, [latitude,delta]);
  const hour = 4+16*clock.progress;
  const labels = ['04','08','Noon','16','20'];
  const name = delta === tilt ? 'June solstice' : delta === -tilt ? 'Dec solstice' : `Sun at ${latitudeText(delta)}`;
  return <figure className={styles.sheet} ref={figure} data-animation="two-days">
    <div className={styles.ledger}>
      <span/><strong className={styles.warm}>Overhead</strong><strong className={styles.blue}>{name}</strong>
      <span>Noon · W/m²</span><span>{overhead.noon.toFixed(2)}</span><span>{day.noon.toFixed(2)}</span>
      <span>Daylight · h</span><span>{overhead.hours.toFixed(2)}</span><span>{day.hours.toFixed(2)}</span>
      <span>Total · MJ/m²</span><strong>{overhead.energy(24).toFixed(3)}</strong><strong>{day.energy(24).toFixed(3)}</strong>
    </div>
    <div>
      <div className={styles.row}><strong>Power · W/m²</strong><span className={styles.blue}>{day.power(hour).toFixed(2)}</span></div>
      <Plot title="Power on the two days, with the overhead day dashed" low={0} high={1400} labels={labels} curves={power} clock={clock} cursor={day.power(hour)}/>
    </div>
    <div>
      <div className={styles.row}><strong>Difference · W/m²</strong><span>{signed(+(day.power(hour)-overhead.power(hour)).toFixed(2))}</span></div>
      <Plot title="Change from the overhead day. Blue above zero is a gain; brown below is a loss." low={-scale} high={scale} labels={labels} curves={difference} clock={clock} cursor={day.power(hour)-overhead.power(hour)} difference/>
    </div>
    <div className={styles.row}><span>Net energy so far</span><strong>{signed(+(day.energy(hour)-overhead.energy(hour)).toFixed(3))} MJ/m²</strong></div>
    <Playback clock={clock} name="Compare" label="Time on both days" step={960} value={timeText(hour)}/>
    <div className={styles.controls}>
      <button type="button" onClick={() => clock.seek(.25)}>Morning</button>
      <button type="button" onClick={() => clock.seek(.5)}>Noon</button>
      <button type="button" onClick={() => clock.seek(1)}>Whole day</button>
    </div>
    <div className={`${styles.pair} ${styles.divider}`}>
      <Latitude value={latitude} set={setLatitude}/>
      <label><span className={styles.row}>Sun overhead at <strong className={styles.blue}>{latitudeText(delta)}</strong></span>
        <input type="range" min={-tilt} max={tilt} step={.02} value={delta} aria-valuetext={latitudeText(delta)} onChange={e => setDelta(+e.target.value)}/>
      </label>
    </div>
    <div className={styles.controls}>
      <button type="button" onClick={() => setDelta(tilt)}>June solstice</button>
      <button type="button" onClick={() => setDelta(-tilt)}>December solstice</button>
    </div>
    <figcaption>Solid blue is the selected day. The dashed brown curve always has the Sun straight overhead at noon. Subtract the dashed curve to see the gain above zero and the loss below. The difference scale adjusts as you change the days.</figcaption>
  </figure>;
}

const track = [{values:sample(u => declination(year*(u-.5))), color:warm}];

export function Year() {
  const figure = useRef<HTMLElement>(null);
  const clock = usePlayback(figure, 19, { poster: .25 });
  const [latitude,set] = useState(20);
  const date = year*(clock.progress-.5);
  const delta = declination(date);
  const day = sun(latitude,delta);
  const annualMean = useMemo(() => [{values:sample(u => sun(latitude, declination(year*(u-.5))).mean),color:blue}], [latitude]);
  const peak = useMemo(() => peaks(latitude), [latitude]);
  return <figure className={styles.sheet} ref={figure} data-animation="sun-year">
    <div className={styles.year}>
      <div>
        <div className={styles.view}>Circular orbit seen at an angle</div>
        <Orrery date={date} seek={clock.seek}/>
        <div className={styles.meridian}>
          <Meridian latitude={latitude} delta={delta} set={set}/>
          <div>
            <strong>Noon · north up</strong>
            <div className={styles.warm}>Overhead: <strong>{latitudeText(delta)}</strong></div>
            <div className={styles.blue}>Field: <strong>{latitudeText(latitude)}</strong></div>
            <div>{Math.abs(latitude-delta).toFixed(2)}° from vertical at noon</div>
            <div>{day.hours.toFixed(2)} h of daylight</div>
          </div>
        </div>
      </div>
      <div className={styles.record}>
        <div>
          <div className={styles.row}><strong>Overhead latitude · °</strong><span className={styles.blue}>Field: {latitudeText(latitude)}</span></div>
          <Plot curves={track} low={-25} high={25} title="Latitude of the overhead Sun through the year. The dashed line marks the field." labels={quarters} clock={clock} cursor={delta} reference={latitude}/>
        </div>
        <div>
          <div className={styles.dailyPoint}>
            <svg viewBox="0 0 96 34" aria-hidden="true">
              <path d="M0 33H96" stroke="var(--muted)"/>
              <polygon points={Array.from({length:49}, (_, i) =>
                `${2*i},${(33 - 31*day.power(i/2)/beam).toFixed(2)}`).join(' ')}
                fill="#d3e0fb" stroke={blue} strokeWidth="1.5" />
            </svg>
            <div>Daily energy {day.energy(24).toFixed(3)} MJ/m²<br/>
              <strong className={styles.blue}>24-hour mean {day.mean.toFixed(1)} W/m²</strong>
            </div>
          </div>
          <Plot curves={annualMean} low={240} high={500} title="Each point is a whole day of sunlight divided by 24 hours" labels={quarters} clock={clock} cursor={day.mean}/>
        </div>
      </div>
    </div>
    <Playback clock={clock} name="Orbit Sun" label="Days from June solstice" step={1460} value={`${signed(+date.toFixed(1))} d`}/>
    <Latitude value={latitude} set={set}/>
    <div className={styles.controls}>
      {peak.noon > 0 && <button type="button" onClick={() => clock.seek(.5-peak.noon/year)}>First overhead Sun</button>}
      <button type="button" onClick={() => clock.seek(.5)}>June solstice</button>
      {peak.noon > 0 && <button type="button" onClick={() => clock.seek(.5+peak.noon/year)}>Second overhead Sun</button>}
    </div>
    <figcaption>Drag Earth around its circular orbit, seen at an angle. Both bodies are enlarged. The white line is the equator; the pole points the same way all year. The close-up turns north upright. Move the field there or drag either curve to choose a date. Days count from the June solstice.</figcaption>
  </figure>;
}

function annual(values: number[], maxima: number[], at: (day: number) => number, dashed = false): Curve {
  return { values, dashed, color: dashed ? warm : blue, marks:maxima.map(day => [day/year+.5, at(day)]) };
}

export function Merger() {
  const figure = useRef<HTMLElement>(null);
  const clock = usePlayback(figure, passageSeconds);
  const latitude = north(clock.progress);
  const set = (value: number) => clock.seek(atLatitude(value));
  const peak = peaks(latitude);
  const day = (d: number) => sun(latitude, declination(d));
  const days = sample(u => year * (u - .5)).map(day);
  const base = day(0).mean;
  const span = Math.max(4, 1.27 * peak.daily);
  const close = (d: number) => day(d).mean - base;
  const size = Math.max(.0001, peak.dip, Math.abs(close(span)));
  const label = (v: number) => v < .001 ? v.toExponential(2) : +v.toPrecision(4);
  return <figure className={styles.sheet} ref={figure} data-animation="peak-merger">
    <Playback clock={clock} name="Go north" value={latitudeText(latitude)} label="Field latitude" step={2344}
      position={latitude/tilt} seek={fraction => set(fraction*tilt)} />
    <div className={styles.controls}>
      {[0,10,14,14.36,14.37,20,tilt].map(v => <button type="button" key={v} aria-pressed={v === latitude} onClick={() => set(v)}>{latitudeText(v)}</button>)}
    </div>
    <div>
      <div className={styles.row}><strong className={styles.warm}>Noon · W/m²</strong><span>{separation(peak.noon)}</span></div>
      <Plot title={`Noon power: ${separation(peak.noon)}`} curves={[annual(days.map(v => v.noon), times(peak.noon), d => day(d).noon, true)]} low={900} high={1400} labels={quarters} />
    </div>
    <div>
      <div className={styles.row}><strong>24-hour mean · W/m²</strong><span>{separation(peak.daily)}</span></div>
      <Plot title={`Daily mean: ${separation(peak.daily)}`} curves={[annual(days.map(v => v.mean), times(peak.daily), d => day(d).mean)]} low={240} high={500} labels={quarters} />
    </div>
    <div className={styles.divider}>
      <div className={styles.row}><strong>June close-up · ×{Math.round(130/size).toLocaleString('en-US')}</strong><span>Dip: <strong>{peak.dip ? label(peak.dip) : 0} W/m²</strong></span></div>
      <Plot title={`Magnified daily mean relative to June solstice. ${peak.daily ? `Peaks ${peak.dip.toPrecision(4)} watts per square metre above June.` : 'No dip.'}`} labels={[`−${span.toFixed(1)} d`,"Solstice",`+${span.toFixed(1)} d`]} low={-1} high={1} curves={[{ values:sample(u => close(span*(2*u-1))/size), color:blue, marks:times(peak.daily).map(d => [.5+d/(2*span),close(d)/size]) }]} />
      <div className={styles.note}>Zero is the solstice mean ({base.toFixed(3)} W/m²). The close-up magnifies the vertical scale of the daily plot. Its top is {label(size)} W/m² above zero.</div>
    </div>
    <figcaption>Rings mark the brightest noons, dots the best whole days. The two annual plots keep fixed scales. The sweep slows and holds at 14.36° and 14.37° N. Compare the dip in watts, not just its changing magnification.</figcaption>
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
