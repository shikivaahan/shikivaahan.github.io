"use client";

import { useState } from "react";
import { compare } from "./model";
import styles from "./Means.module.css";

function signed(n: number) {
  return n < 0 ? `−${-n}` : String(n);
}

export default function Means() {
  const [shape, setShape] = useState("3,3");
  const [trace, setTrace] = useState(1);
  const [shift, setShift] = useState(false);
  const [rows, columns] = shape.split(",").map(Number);
  const { means, dropped, kept } = compare(rows, columns, shift ? 3 : 0);
  const selected = Math.min(trace, rows - 1);

  return (
    <figure className={styles.lab}>
      <div className={styles.controls}>
        <label>Input <select value={shape} onChange={e => setShape(e.target.value)}>
          <option value="3,3">3 × 3</option>
          <option value="2,3">2 × 3</option>
          <option value="1,3">1 × 3</option>
          <option value="3,1">3 × 1</option>
        </select></label>
        <label><input type="checkbox" checked={shift} disabled={rows === 1}
          onChange={e => setShift(e.target.checked)} /> Add 3 to row 2</label>
      </div>
      <div className={styles.controls} role="group" aria-label="Trace a row mean">
        Trace a mean
        {means.map((mean, i) => (
          <button key={i} type="button" aria-pressed={selected === i} onClick={() => setTrace(i)}>
            Row {i + 1}: <strong>{mean}</strong>
          </button>
        ))}
      </div>
      <div className={styles.pair}>
        {[dropped, kept].map((output, index) => (
          <div key={index}>
            <strong>keepdims={index ? "True" : "False"}</strong>
            <div className={styles.shape}>({rows}, {columns}) − ({rows},{index ? " 1" : ""})
              {output && ` → (${rows}, ${output[0].cells.length})`}
            </div>
            {output ? (
              <table aria-label={index ? "Keep the reduced axis" : "Drop the reduced axis"}>
                <thead><tr>
                  {output[0].cells.map((_, j) => <th scope="col" key={j}>Col {j + 1}</th>)}
                  <th scope="col">Sum</th>
                </tr></thead>
                <tbody>
                  {output.map(({ cells, sum }, i) => (
                    <tr key={i}>
                      {cells.map(({ x, source, value }, j) => (
                        <td key={j} className={source === selected ? styles.traced : undefined}>
                          <span>{x} − {means[source]}</span>
                          <strong>{signed(value)}</strong>
                        </td>
                      ))}
                      <td>{signed(sum)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <div className={styles.error}>ValueError: two means cannot line up with three columns.</div>}
          </div>
        ))}
      </div>
      <figcaption aria-live="polite" aria-atomic="true">
        {dropped ? `Without keepdims, the mean from row ${selected + 1} (${means[selected]}) goes to ${rows === 1 ? "every cell" : `column ${selected + 1}`}. Row sums: ${dropped.map(row => signed(row.sum)).join(", ")}.` : "Without keepdims the subtraction fails."}
        {` With keepdims, the mean from row ${selected + 1} goes across that row. Every row sums to zero.`}
      </figcaption>
    </figure>
  );
}
