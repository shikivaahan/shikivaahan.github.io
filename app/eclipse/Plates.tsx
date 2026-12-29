import type { usePlayback } from "../usePlayback";
import css from "./eclipse.module.css";

export function signed(value: number) {
  const n = Math.round(Math.abs(value));
  return n ? `${value > 0 ? "+" : "−"}${n}` : "0";
}

export function Transport({ clock, name, label, description, max, step, value }: {
  clock: ReturnType<typeof usePlayback>;
  name: string;
  label: string;
  description: string;
  max: number;
  step: number;
  value: string;
}) {
  const action = clock.playing ? "Pause" : clock.progress === 1 ? "Replay" : clock.progress === 0 ? "Play" : "Resume";
  return <div className={css.transport}>
    <button type="button" onClick={clock.playing ? clock.pause : clock.play} aria-label={`${action} ${name}`}>
      <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" fill="currentColor">
        {clock.playing ? <path d="M4 3H8V17H4ZM12 3H16V17H12Z" /> : clock.progress === 1 ?
          <path d="M3 3V9H9M3 9a7 7 0 1 1 1 5" fill="none" stroke="currentColor" strokeWidth="2" /> :
          <path d="M4 2L18 10 4 18Z" />}
      </svg>{action}
    </button>
    <input type="range" aria-label={label} aria-valuetext={description} min="0" max={max} step={step}
      value={clock.progress * max} onChange={event => clock.seek(event.currentTarget.valueAsNumber / max)} />
    <span>{value}</span>
  </div>;
}

export function Tilt({ tilt, set }: { tilt: number; set: (value: number) => void }) {
  return <div role="group" aria-label="Mirror tilt" className={css.switches}>
    {[30, 0, -30].map(value => <button type="button" key={value} aria-pressed={value === tilt}
      onClick={() => set(value)}>
      <svg viewBox="-10 -12 20 24" width="18" height="22" aria-hidden="true">
        <g transform={`rotate(${value})`}>
          <path d="M0 -11V11" stroke="currentColor" strokeWidth="4" />
          <path d="M3 -11V11" stroke="currentColor" />
        </g>
      </svg>{signed(value)}°
    </button>)}
  </div>;
}

// Cross-section. The reflective face is on the right before rotation.
export function Sail({ tilt, dark = false }: { tilt: number; dark?: boolean }) {
  return <g transform={`rotate(${tilt})`}>
    <path d="M-2 -29H2V29H-2Z" fill={dark ? "#63779d" : "#92b5d6"} stroke="#0c1a36" strokeWidth="1.2" />
    <path d="M1 -29V29" stroke={dark ? "#b8c7dc" : "#fff5bf"} strokeWidth="2" />
    <path d="M-2 -26L-6 -3V3L-2 26" stroke="#acbdd5" fill="none" />
    <path d="M-8 -4H0V4H-8Z" fill={dark ? "#7684a3" : "#e8b762"} stroke="#12244a" />
    <path d="M-5 -3V3M-3 -3V3" stroke="#5b4838" strokeWidth=".75" />
  </g>;
}
