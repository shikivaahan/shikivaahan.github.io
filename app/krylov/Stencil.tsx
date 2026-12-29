"use client";

import { useState } from "react";
import { rodSteps } from "./rod";

const steps = rodSteps();
const blue = "var(--blue)", rust = "#963c18";
const cx = (j: number) => 18 + j * 36;
const profile = (v: number[]) => [0, ...v, 0].map((y, j) => cx(j) + "," + (101 - 43 * y)).join(" ");

export default function Stencil() {
  const [k, setStep] = useState(0);
  const [row, setRow] = useState(4);
  const { x, d, q, alpha, next, residual } = steps[k];
  const inputs = [0, ...d, 0];
  return (
    <figure>
      <div className="mx-auto max-w-[30rem]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <strong>CG step {k + 1} of {steps.length}</strong>
          <div className="flex gap-3">
            <button className="px-2 text-[var(--blue)] hover:underline disabled:text-[var(--muted)] disabled:no-underline"
              disabled={!k} onClick={() => setStep(k - 1)}>Back</button>
            <button className="bg-[var(--blue)] px-3 text-white enabled:hover:underline disabled:bg-[var(--muted)]"
              disabled={k === steps.length - 1} onClick={() => setStep(k + 1)}>Next step</button>
          </div>
        </div>
        <div className="mt-4">Search direction <i>d</i></div>
        <svg className="w-full" viewBox="0 0 324 87" role="img"
          aria-label={"Direction including fixed ends: " + inputs.join(", ") + ". Read nodes " + (row - 1) + " through " + (row + 1) + "."}>
          {inputs.map((value, j) => (
            <g key={j} textAnchor="middle" fontSize="14">
              <rect x={cx(j) - 16} y="5" width="32" height="28"
                fill={Math.abs(j - row) <= 1 ? blue : "white"} />
              <text x={cx(j)} y="24" fill={Math.abs(j - row) <= 1 ? "white" : "currentColor"}>{value}</text>
            </g>
          ))}
          {[-1, 0, 1].map(offset => (
            <g key={offset}>
              <text x={cx(row + offset)} y="50" fill={rust} fontSize="13" textAnchor="middle">{offset ? "−1" : "+2"}</text>
              <line x1={cx(row + offset)} y1="54" x2={cx(row)} y2="85" stroke={rust} strokeWidth="1.6" />
            </g>
          ))}
        </svg>
        <div className="grid grid-cols-9 items-center text-center text-sm" role="group" aria-label="Select a product entry">
          <i>Ad</i>
          {q.map((value, i) => (
            <button key={i} aria-label={"Node " + (i + 1) + ", product " + value} aria-pressed={i + 1 === row}
              className="bg-white hover:underline aria-pressed:bg-[#963c18] aria-pressed:text-white"
              onClick={() => setRow(i + 1)}>{value}</button>
          ))}
        </div>
        <div className="mt-2 text-center text-[var(--muted)]">Select any of the seven outputs.</div>
        <div className="my-3 text-center" aria-live="polite">
          Node {row}: 2 × {inputs[row]} − {inputs[row - 1]} − {inputs[row + 1]} = <strong style={{ color: rust }}>{q[row - 1]}</strong>
        </div>
        <div className="flex flex-wrap justify-between gap-x-3 border-t border-[var(--line)] pt-3">
          <span>Temperature before and <strong style={{ color: blue }}>after</strong></span>
          <span>Step length {alpha}</span>
        </div>
        <svg viewBox="0 0 324 126" className="w-full" role="img"
          aria-label={"Interior temperatures before: " + x.join(", ") + ". After: " + next.join(", ")}>
          {[0, 1, 2].map(y => (
            <g key={y} fill="var(--muted)" fontSize="12">
              <path d={"M18 " + (101 - 43 * y) + "h288"} stroke="var(--line)" />
              <text x="2" y={105 - 43 * y}>{y}</text>
            </g>
          ))}
          <polyline points={profile(x)} fill="none" stroke="var(--muted)" strokeWidth="2" strokeDasharray="4 3" />
          <polyline points={profile(next)} fill="none" stroke={blue} strokeWidth="2.5" />
          {[0, ...next, 0].map((y, j) => (
            <g key={j} fill={j === row ? rust : blue}>
              <circle cx={cx(j)} cy={101 - 43 * y} r={j === row ? 5 : 3} />
              <text x={cx(j)} y="121" textAnchor="middle" fontSize="12">{j}</text>
            </g>
          ))}
        </svg>
        <div className="mt-2 text-center" aria-live="polite">
          After step {k + 1}: residual norm {Number(Math.hypot(...residual).toFixed(3))}
        </div>
      </div>
      <figcaption>Each step reads the old direction, forms all seven entries of the product, then updates the whole rod. The dashed line shows the previous estimate. Nodes 0 and 8 stay cold.</figcaption>
    </figure>
  );
}
