import type { usePlayback } from "../usePlayback";
import styles from "./Walk.module.css";

type Clock = ReturnType<typeof usePlayback>;

export default function Playback({ clock, label, value, steps }: {
  clock: Clock; label: string; value: string; steps: number;
}) {
  const { progress, playing } = clock;
  return <div className={styles.playback}>
    <button type="button" onClick={playing ? clock.pause : clock.play}>
      <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        <path d={playing ? "M2 1h4v14H2zM10 1h4v14h-4z" : "M2 1L15 8 2 15Z"} />
      </svg>{playing ? "Pause" : progress === 1 ? "Replay" : "Play"}
    </button>
    <input type="range" aria-label={label} aria-valuetext={value} min={0} max={steps} step={1}
      value={Math.round(progress * steps)} onChange={event => clock.seek(event.currentTarget.valueAsNumber / steps)} />
    <strong>{value}</strong>
  </div>;
}
