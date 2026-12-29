"use client";

import { useState } from "react";
import { arrivals, history, review } from "./model";
import styles from "./inbox.module.css";

const live = review(arrivals);
const file = review(arrivals, true);
const format = new Intl.NumberFormat("en-US");
const choices = ["Accept", "Flag", "Defer"];

function Baseline({ result }: { result: (typeof live)[number] }) {
  return <span className={result.flag ? styles.flag : undefined}>
    {result.median}{result.flag && <span className="sr-only">, flagged</span>}
  </span>;
}

export default function Inbox() {
  const [log, setLog] = useState<string[]>([]);
  const step = log.length;
  const done = step === arrivals.length;
  const current = live[step];
  return (
    <figure className={styles.inbox} aria-label="Forecast review in arrival order">
      <div role="status" aria-atomic="true">
        {done ? <>
          <strong>Review complete</strong>
          <div>Compare the medians. Underlined values triggered a flag.</div>
        </> : <>
          <strong>Arrival {step + 1} of {arrivals.length}: {format.format(arrivals[step])} tonnes</strong>
          <div>Prior median {current.median} t · Scale factor {current.factor.toFixed(2)}</div>
        </>}
      </div>
      <div className={styles.actions}>
        {done ? <button onClick={() => setLog([])}>Start again</button> : choices.map(choice =>
          <button key={choice} onClick={() => setLog([...log, choice])}>{choice}</button>
        )}
      </div>
      <div className={styles.archive}>Earlier receipts: {history.join(", ")} tonnes</div>
      <div role="table" aria-label="Forecasts and reference medians in tonnes">
        <div role="row" className={styles.line}>
          {["Tonnes", "You", "Live", "Full file"].map(name => <span role="columnheader" key={name}>{name}</span>)}
        </div>
        {arrivals.map((value, i) => (
          <div key={i} role="row" className={styles.line} aria-current={i === step ? "step" : undefined}>
            <span role="cell">{i <= step ? format.format(value) : "—"}</span>
            <span role="cell">{log[i] ?? "—"}</span>
            <span role="cell">{i < step ? <Baseline result={live[i]} /> : "—"}</span>
            <span role="cell">{done ? <Baseline result={file[i]} /> : "—"}</span>
          </div>
        ))}
      </div>
      <figcaption>Live uses earlier receipts. Full file adds later ones after all six decisions. Both columns show medians in tonnes; an underline means the forecast differed by a factor greater than 100.</figcaption>
    </figure>
  );
}
