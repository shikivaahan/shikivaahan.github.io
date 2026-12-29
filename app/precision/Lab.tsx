"use client";
import { useState } from "react";
import { accumulate, separation, impulse, firstStep } from "./arithmetic";
import { Rounding } from "./Rounding";
export function Impulse() {
  const [e, set] = useState(10);
  const n = 2 ** e,
    results = accumulate(n);
  return (
    <figure>
      <label>
        Equal steps · {n}
        <input
          type="range"
          min={0}
          max={17}
          value={e}
          aria-valuetext={`${n} steps`}
          onChange={(ev) => set(ev.target.valueAsNumber)}
        />
      </label>
      <Rounding {...firstStep(n)} />
      <table>
        <caption>Speed lost in one day (m/s)</caption>
        <tbody>
          <tr>
            <th>Exact target</th>
            <td>{impulse.toFixed(8)}</td>
          </tr>
          <tr>
            <th>Direct addition</th>
            <td>{results.naive.toFixed(8)}</td>
          </tr>
          <tr>
            <th>Compensated, high part</th>
            <td>{results.compensated.toFixed(8)}</td>
          </tr>
          <tr>
            <th>Both parts read in binary64</th>
            <td>{results.retained.toFixed(8)}</td>
          </tr>
        </tbody>
      </table>
      <figcaption>
        Each notch doubles the number of steps. The ruler shows one update.
        Its endpoints are adjacent stored speeds, labelled by how many spacings
        the speed would lose. Only the displayed final combination of the two
        parts uses higher precision.
      </figcaption>
    </figure>
  );
}
export function Distance() {
  const [e, set] = useState(12);
  const a = separation(e);
  return (
    <figure>
      <label>
        Translate both points by 2<sup>{e}</sup> = {2 ** e}
        <input
          type="range"
          min="0"
          max="26"
          value={e}
          onChange={(ev) => set(ev.target.valueAsNumber)}
        />
      </label>
      <div aria-live="polite">
        Stored separation: {a.stored}
        <br />
        Squared distance by subtraction: {a.direct}
        <br />
        Squared distance by expansion: {a.expanded}
      </div>
      <figcaption>
        Start at 0 and 1. Exact squared distance stays 1. Move past 12, then
        past 24: the zeroes have two different causes.
      </figcaption>
    </figure>
  );
}
