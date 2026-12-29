"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// Only a reader action starts motion. A second illustration takes the floor;
// scrolling back never silently resumes a story the reader has left.
let active: ((playing: boolean) => void) | undefined;

export function usePlayback(figure: React.RefObject<HTMLElement | null>, durationSeconds: number, initial: number | { poster: number } = 0) {
  // A poster can show an informative moment without skipping the opening
  // when first played. Any explicit seek takes precedence.
  const position = useRef(typeof initial === "number" ? initial : 0);
  const [progress, setProgress] = useState(typeof initial === "number" ? initial : initial.poster);
  const [playing, setPlaying] = useState(false);
  const [run, setRun] = useState(0);

  const pause = useCallback(() => {
    if (active === setPlaying) active = undefined;
    setPlaying(false);
  }, []);

  const seek = useCallback((fraction: number) => {
    pause();
    position.current = Math.min(1, Math.max(0, fraction));
    setProgress(position.current);
  }, [pause]);

  const play = useCallback(() => {
    if (active !== setPlaying) active?.(false);
    active = setPlaying;
    if (position.current === 0 || position.current >= 1) {
      position.current = 0;
      setProgress(0);
    }
    setRun(n => n + 1);
    setPlaying(true);
  }, []);

  const restart = useCallback(() => {
    seek(0);
    play();
  }, [play, seek]);

  useEffect(() => {
    if (!playing) return;
    const start = performance.now();
    const from = position.current;
    let frame: number;
    function tick(now: number) {
      if (active !== setPlaying) return;
      // Sample a continuous timeline, never take one physics step per frame.
      const elapsed = Math.max(0, now - start);
      position.current = Math.min(1, from + elapsed / (1000 * durationSeconds));
      setProgress(position.current);
      if (position.current === 1) pause();
      else frame = requestAnimationFrame(tick);
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) pause();
    });
    if (figure.current) observer.observe(figure.current);
    document.addEventListener("visibilitychange", pause);
    window.addEventListener("pagehide", pause);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", pause);
      window.removeEventListener("pagehide", pause);
    };
  }, [durationSeconds, figure, pause, playing, run]);

  useEffect(() => () => {
    if (active === setPlaying) active = undefined;
  }, []);

  return { progress, playing, play, pause, seek, restart };
}
