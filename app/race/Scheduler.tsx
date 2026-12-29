"use client";

import { useState } from "react";
import { schedules, workers, type Mode } from "./model";
import styles from "./scheduler.module.css";

const trees = {
  split: schedules("split"),
  mixed: schedules("mixed"),
  combined: schedules("combined"),
};

export default function Scheduler() {
  const [mode, setMode] = useState<Mode>("split");
  const [history, setHistory] = useState([trees.split]);
  const current = history[history.length - 1];
  const { trace, endings } = current;
  const length = endings[0].order.length;
  const last = trace.at(-1);
  const forced = endings.every(e => e.count === endings[0].count);
  const verdict = !forced ? "Either total is possible." : endings[0].count === 1
    ? "One update is lost in every remaining order."
    : "Every remaining order counts both updates.";

  return (
    <figure>
      <label className={styles.choice}>
        Update rule
        <select value={mode} onChange={event => {
          const rule = event.target.value as Mode;
          setMode(rule);
          setHistory([trees[rule]]);
        }}>
          <option value="split">Each reads, then writes</option>
          <option value="mixed">Only B adds in one step</option>
          <option value="combined">Both add in one step</option>
        </select>
      </label>
      <div className={styles.controls}>
        {workers.map(worker => {
          const child = current.next[worker];
          return <button key={worker} disabled={!child} onClick={() => child && setHistory([...history, child])}>
            {worker}: {child?.trace.at(-1)?.action ?? "done"}
          </button>;
        })}
        <button disabled={!last} onClick={() => setHistory(history.slice(0, -1))}>Undo</button>
        <button disabled={!last} onClick={() => setHistory([trees[mode]])}>Reset</button>
      </div>
      <div className={styles.ledger}>
        <div><b>Step</b><b>A</b><b>B</b><b>Count</b><b>Writes</b></div>
        {Array.from({ length }, (_, i) => {
          const step = trace[i];
          return <div key={i} data-lost={step && step.count !== step.writes}>
            <span>{i + 1}</span>
            {workers.map(worker => <span key={worker}>{step?.worker === worker ? step.action : ""}</span>)}
            <strong>{step?.count ?? "–"}</strong><span>{step?.writes ?? "–"}</span>
          </div>;
        })}
      </div>
      <div role="status" aria-atomic="true">
        <span className="sr-only">{last && `${last.worker}: ${last.action}. Count ${last.count}, writes ${last.writes}.`}</span>
        <strong>{verdict}</strong>
        {[1, 2].map(total => {
          const orders = endings.filter(e => e.count === total);
          return <div className={styles.orders} key={total}>
            <span>Finish at {total}</span>
            <span>{orders.map(e => <span key={e.order}><b>{e.order.slice(0, trace.length)}</b>{e.order.slice(trace.length)}</span>)}{!orders.length && "None"}</span>
          </div>;
        })}
      </div>
      <figcaption>Choose A or B for the next step. Each string lists a complete order of turns still possible, with your choices in bold. Count and writes both start at zero. Changing the rule starts a new run.</figcaption>
    </figure>
  );
}
