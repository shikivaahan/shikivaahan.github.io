"use client";

import { useRef, useState } from 'react';
import { usePlayback } from '../usePlayback';
import { area, heights, runs, trace, type Span, type Stack } from './histogram';
import css from './bars.module.css';

const frames = trace(heights);
const last = frames.length - 1;
const rust = '#a24421';

function measure(span: Span) {
  return `${span.height} × ${span.end - span.start} = ${area(span)}`;
}

function chartLabel(span: Span) {
  const where = span.start + 1 === span.end ? `Bar ${span.start}` : `Bars ${span.start}–${span.end - 1}`;
  return `${where}: ${measure(span)}`;
}

function Chart({ spans, index, closed }: { spans: Span[]; index?: number; closed?: boolean }) {
  const color = closed ? rust : 'var(--blue)';
  return <svg className={css.chart} viewBox="-6 -24 332 296" role="img"
    aria-label={`Heights ${heights.join(', ')}. ${spans.map(chartLabel).join('. ')}`}>
    {heights.map((h, i) => <g key={i} transform={`translate(${40 * i} 0)`}>
      <rect y={240 - 40 * h} width="40" height={40 * h} fill={index !== undefined && i > index ? 'none' : '#d3dfef'} stroke="#788aa4" />
      <text x="20" y={232 - 40 * h} textAnchor="middle" fontSize="16" fontWeight="650" fill="var(--ink)">{h}</text>
      <text x="20" y="262" textAnchor="middle" fontSize="15" fill={index === i ? rust : 'var(--muted)'}>{i}</text>
    </g>)}
    {spans.map(({ height, start, end }) => <rect key={start} x={40 * start} y={240 - 40 * height}
      width={40 * (end - start)} height={40 * height} fill={color} fillOpacity=".21" stroke={color} strokeWidth="2.5" />)}
    {index !== undefined && <path d={`M${40 * index} 240V-21`} stroke={rust} strokeWidth="2" strokeDasharray="4 4" />}
    {index !== undefined && index < heights.length && <path d={`M${40 * index} 268h40`} stroke={rust} strokeWidth="3" />}
  </svg>;
}

export function Cut() {
  const [height, setHeight] = useState(5);
  const spans = runs(heights, height);
  return <figure>
    <div className={css.layout}>
      <Chart spans={spans} />
      <div>
        <label className={css.control}>Rectangle height: {height}
          <input type="range" min="1" max="6" value={height} onChange={e => setHeight(e.target.valueAsNumber)} />
        </label>
        <div aria-live="polite" className={css.scores}>
          {spans.map(span => <div key={span.start}>{chartLabel(span)}</div>)}
        </div>
      </div>
    </div>
    <figcaption>Heights above, indices below. Each blue outline encloses a separate rectangle. The products give height × width in square units.</figcaption>
  </figure>;
}

function StackList({ top }: { top: Stack | null }) {
  const entries = [];
  for (let item = top; item; item = item.below) {
    entries.push(<div className={css.entry} key={item.height}>
      <strong>{item.height}</strong><span>from bar {item.start}</span>
    </div>);
  }
  return <div className={css.stack}>
    <strong>Stack · top first</strong>
    {entries.length ? entries : <div>Empty</div>}
  </div>;
}

export function Scan() {
  const figure = useRef<HTMLElement>(null);
  const clock = usePlayback(figure, last * 2.5);
  const step = Math.round(clock.progress * last);
  const { action, top, span, index, best } = frames[step];
  if (!span) return null;
  const done = action === 'done';
  const incoming = index === heights.length ? 'Right edge' : `Bar ${index} (height ${heights[index]})`;
  const message = done ? `Largest rectangle. ${chartLabel(span)}.`
    : action === 'pop' ? `${incoming}. Pop height ${span.height}. ${chartLabel(span)}.`
    : action === 'keep' ? `${incoming}. Same height as the top. Keep the start at bar ${span.start}.`
    : `${incoming}. Push height ${span.height}, starting at bar ${span.start}.`;
  return <figure ref={figure} data-animation="bars-stack">
    <div className={css.layout}>
      <Chart spans={[span]} index={done ? undefined : index} closed={action === 'pop'} />
      <div>
        <StackList top={top} />
        <div className={css.best}>Best closed area: {best ? area(best) : 'none yet'}</div>
      </div>
    </div>
    <div className={css.message} aria-live="polite">{message}</div>
    <div className={css.buttons}>
      <button type="button" onClick={clock.playing ? clock.pause : done ? clock.restart : clock.play}>{clock.playing ? 'Pause' : done ? 'Replay' : 'Play'}</button>
      <button type="button" disabled={!step} onClick={() => clock.seek((step - 1) / last)}>Back</button>
      <button type="button" disabled={done} onClick={() => clock.seek((step + 1) / last)}>Next</button>
      <span>{step + 1} of {frames.length}</span>
    </div>
    <figcaption>The dashed line marks the incoming bar’s left edge, then the end of the row. Blue shows a run so far. Rust marks a rectangle just removed from the stack. The last step shows the winner.</figcaption>
  </figure>;
}
