"use client";

import { useState } from "react";
import { directory, join, strategies } from "./model";
import styles from "./fold.module.css";

type Rule = keyof typeof strategies;
const cases = { AA: "Tea and coffee at A", AB: "Coffee moves to B", AC: "Coffee moves to C", "": "No receipts" };

function Papers({ keys, receipt }: { keys: string[]; receipt?: boolean }) {
  return (
    <div className={styles.papers}>
      {keys.map((key, i) => (
        <div key={i}>
          <strong>{receipt ? `r${i+1}` : `d${i+1}`} · {key}</strong>
          {receipt ? ["tea", "coffee"][i] : ["High St", "Station Rd"][i]}
        </div>
      ))}
      {!keys.length && <em>Empty file</em>}
    </div>
  );
}

export default function Fold() {
  const [rule, setRule] = useState<Rule>("fold");
  const [input, setInput] = useState("AA");
  const { rows, missing, receipts } = join(input, rule);
  const extras = rows.filter(row => row.extra).length;
  const expected = rows.length + missing.length - extras;
  return (
    <figure>
      <div className="flex flex-wrap gap-x-6 gap-y-3">
        <label><strong className="block mb-1">Receipts</strong>
          <select value={input} onChange={e => setInput(e.target.value)}>
            {Object.entries(cases).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
        <label><strong className="block mb-1">How to join</strong>
          <select value={rule} onChange={e => setRule(e.target.value as Rule)}>
            {Object.entries(strategies).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
      </div>
      <div className={styles.diagram} aria-hidden="true">
        <Papers keys={receipts} receipt />
        <svg viewBox="0 0 100 100" width="100%" height="100%" preserveAspectRatio="none">
          {receipts.map((shop, r) => {
            const d = directory.indexOf(shop);
            if (d === -1) return null;
            const lost = missing.includes(`r${r+1} d${d+1}`);
            return <path key={r} d={`M0 ${25+50*r} C50 ${25+50*r} 50 ${25+50*d} 100 ${25+50*d}`}
              fill="none" stroke={lost ? "#923a1a" : "var(--blue)"} strokeWidth="3" strokeDasharray={lost ? "6 4" : undefined} vectorEffect="non-scaling-stroke" />;
          })}
        </svg>
        <Papers keys={directory} />
        {rule === "fold" && input && <div className={styles.fold}><span>fold</span></div>}
      </div>
      <div role="status">
        <strong>Printed {rows.length} rows. Expected {expected}.</strong>{" "}
        {extras || missing.length ? `${extras} extra, ${missing.length} missing.` : "Every pair is right."}
        <div className={styles.pairs}>
          {rows.map(({ pair, extra }, i) => (
            <span key={i} className={extra ? styles.extra : undefined}>{pair}{extra && <b>extra</b>}</span>
          ))}
          {missing.map(pair => <span key={pair} className={styles.missing}>{pair}<b>missing</b></span>)}
        </div>
      </div>
      <figcaption>
        A solid line joins papers that found each other. A dashed line is a match the split missed. Compare the printed pairs with one unsplit join, keeping repeats. With no receipts, the first three methods never enter the batch loop.
      </figcaption>
    </figure>
  );
}
