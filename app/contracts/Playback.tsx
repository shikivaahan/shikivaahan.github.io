import type { usePlayback } from '../usePlayback';
import styles from './playback.module.css';

export default function Playback({ clock, stages, label, valueText }: {
  clock: ReturnType<typeof usePlayback>;
  stages: readonly string[];
  label: string;
  valueText?: string;
}) {
  const { playing, progress, seek } = clock;
  const last = stages.length - 1;
  const position = progress * last;
  return <div className={styles.controls}>
    <button type="button" onClick={playing ? clock.pause : clock.play}>
      {playing ? 'Pause' : progress === 1 ? 'Replay' : 'Play'}
    </button>
    <button type="button" disabled={!progress} onClick={() => seek((Math.ceil(position) - 1) / last)}>Back</button>
    <button type="button" disabled={progress === 1} onClick={() => seek((Math.floor(position) + 1) / last)}>Step</button>
    <input type="range" min={0} max={last} step={0.01} value={position} aria-label={label}
      aria-valuetext={valueText ?? stages[Math.floor(position)]} onChange={event => seek(+event.target.value / last)} />
  </div>;
}
