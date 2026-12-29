"use client";

import { useState } from "react";
import { annotate, rules } from "./model";

export default function Annotation() {
  const [record, setRecord] = useState("09:30");
  const [rule, setRule] = useState<keyof typeof rules>("claim");
  const { tokens, verdict } = annotate(record, rule);
  const marked = tokens.filter(t => t.marked);
  return (
    <figure>
      <div className="flex flex-wrap gap-x-8 gap-y-3">
        <label><strong className="block mb-1">Log entry for B</strong>
          <select value={record} onChange={e => setRecord(e.target.value)}>
            <option>09:30</option><option>09:00</option><option value="">No entry</option>
          </select>
        </label>
        <label><strong className="block mb-1">What to underline</strong>
          <select value={rule} onChange={e => setRule(e.target.value as keyof typeof rules)}>
            {Object.entries(rules).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      </div>
      <div className="my-5" style={{ font: "1.35rem/1.8 var(--serif)" }}>
        {tokens.map(({ text, marked }, i) => (
          <span key={i} style={marked ? { color: "#923a1a", textDecoration: "underline 2px", textUnderlineOffset: ".18em" } : undefined}>{text}</span>
        ))}
      </div>
      <div role="status">
        The claim about B is <strong>{verdict}</strong>. {marked.length} of {tokens.length} tokens marked.
        {marked.length > 0 && <span className="sr-only"> Underlined: {marked.map(t => t.text).join("")}</span>}
        {verdict === "unsupported" && " These instructions flag contradictions only. There’s no evidence here to supply a different time."}
        {rule === "edit" && verdict === "contradicted" && " Only the first digit of the final 00 needs changing, but both belong to one token."}
      </div>
      <figcaption>
        A’s entry stays at 09:00. Try changing B’s entry without changing a word of the summary. For this example each word, run of digits or punctuation mark counts as one token. Spaces don’t count.
      </figcaption>
    </figure>
  );
}
