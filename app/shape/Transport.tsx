import type { usePlayback } from "../usePlayback";
import css from "./shape.module.css";

export const blue = "var(--blue)", rust = "#a24421";

export function Transport({ clock, label, value, stops }: {
  clock: ReturnType<typeof usePlayback>; label: string; value: string; stops: [string, number][];
}) {
  return <div className={css.transport}>
    <button type="button" className={css.play} onClick={clock.playing ? clock.pause : clock.play}>
      <svg aria-hidden="true" width="15" height="15" viewBox="0 0 16 16" fill="currentColor">
        <path d={clock.playing ? "M3 2h4v12H3zM9 2h4v12H9z" : "M3 1L15 8L3 15Z"}/>
      </svg>
      {clock.playing ? "Pause" : clock.progress === 1 ? "Replay" : "Play"}
    </button>
    <input type="range" aria-label={label} aria-valuetext={value} min={0} max={1500}
      value={Math.round(clock.progress * 1500)} onChange={event => clock.seek(event.target.valueAsNumber / 1500)}/>
    <div className={css.stops}>{stops.map(([name, at]) =>
      <button key={name} type="button" className={css.link} onClick={() => clock.seek(at)}>{name}</button>
    )}</div>
  </div>;
}
