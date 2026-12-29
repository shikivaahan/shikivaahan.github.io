"use client";

import { useEffect, useRef, type ReactNode } from "react";

// Only put genuinely scrollable material in the tab order. Opening a
// derivation or rotating a phone changes the available measure.
export default function ReadingCopy({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const observer = new ResizeObserver(entries => {
      for (const { target } of entries) {
        if (target.scrollWidth > target.clientWidth) {
          target.setAttribute("tabindex", "0");
        } else {
          target.removeAttribute("tabindex");
        }
      }
    });
    root.current?.querySelectorAll("table, pre, .katex-display").forEach(element => observer.observe(element));
    return () => observer.disconnect();
  }, []);
  return <div ref={root} className="reading-copy">{children}</div>;
}
