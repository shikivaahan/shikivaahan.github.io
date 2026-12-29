"use client";

import { useState } from "react";
import { stratum } from "./model";

const repairs = stratum(8, 3, 4, false);
const spoiled = stratum(8, 1, 2, true);

type Group = ReturnType<typeof stratum>;

function Sheet({ title, label, group, overlap, change, pairs }: {
  title: string;
  label: string;
  group: Group;
  overlap: number;
  change: (value: number) => void;
  pairs: ReturnType<Group["pair"]>;
}) {
  return (
    <div className="mb-6">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <strong>{title}</strong>
        <label>{label} {" "}
          <select value={overlap} onChange={e => change(Number(e.target.value))}>
            {Array.from({ length: group.max - group.min + 1 }, (_, i) => (
              <option key={i}>{group.min + i}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="grid grid-cols-[5.25rem_repeat(8,1fr)] text-center leading-8" aria-hidden="true">
        <div className="text-left">Neutral<br />Challenge<br />Difference</div>
        {pairs.rows.map(({ neutral, challenge, difference }, i) => (
          <div key={i} style={{
            background: difference > 0 ? "#dae6ff" : difference < 0 ? "#ffe4d5" : undefined,
            color: difference > 0 ? "var(--blue)" : difference < 0 ? "#883813" : "var(--muted)",
          }}>
            {Number(neutral)}<br />{Number(challenge)}<br />
            <strong>{difference > 0 ? "+1" : difference < 0 ? "−1" : "0"}</strong>
          </div>
        ))}
      </div>
      <span className="sr-only">Challenge wins {pairs.wins}, loses {pairs.losses} and ties {pairs.rows.length - pairs.wins - pairs.losses}.</span>
    </div>
  );
}

export default function Pairing() {
  const [k, setK] = useState(repairs.max);
  const [j, setJ] = useState(spoiled.max);
  const wrong = repairs.pair(k);
  const right = spoiled.pair(j);
  const wins = wrong.wins + right.wins;
  const losses = wrong.losses + right.losses;
  return (
    <figure>
      <Sheet title="Eight initially wrong" label="Repaired by both" group={repairs} overlap={k} change={setK} pairs={wrong} />
      <Sheet title="Eight initially right" label="Spoiled by both" group={spoiled} overlap={j} change={setJ} pairs={right} />
      <div role="status">
        The challenge wins {wins}, loses {losses} and ties {16 - wins - losses}.
        {" "}<strong>Scores differ on {wins + losses} of 16 questions.</strong>
      </div>
      <figcaption>Each column pairs the two final marks on one question: 1 for right, 0 for wrong. Subtract neutral from challenge. A blue +1 favours the challenge, an orange −1 favours the neutral check. These are possible arrangements of the same totals, not measured replies.</figcaption>
    </figure>
  );
}
