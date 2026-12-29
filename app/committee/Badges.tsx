"use client";

import { useState } from "react";
import { examples } from "./model";
import styles from "./Badges.module.css";

const splits = examples.map(({ groups }) => groups.map(group => group.length).join(", "));

export default function Badges() {
  const [split, setSplit] = useState("3, 3, 2");
  const { groups, markings } = examples[splits.indexOf(split)];
  const [chosen, setChosen] = useState(0);
  const badges = markings[chosen];

  return (
    <figure className={styles.figure}>
      <label>Seats in A, B, C <select value={split} onChange={event => {
        setSplit(event.target.value);
        setChosen(0);
      }}>
        {splits.map(value => <option key={value}>{value}</option>)}
      </select></label>
      <div className={styles.roster} aria-label="The eight committee members" role="group">
        {groups.flat().map(name => (
          <span key={name} data-badge={badges.includes(name)}>{name}</span>
        ))}
      </div>
      <p>Pick a trio to move the badges. The eight seats stay put.</p>
      <div className={styles.choices} role="group" aria-label="First round selections">
        {markings.map((trio, i) => (
          <button type="button" key={trio.join()} aria-pressed={chosen === i}
            onClick={() => setChosen(i)}>{trio.join(" ")}</button>
        ))}
      </div>
      <figcaption aria-live="polite" aria-atomic="true">
        Badges on {badges.join(", ")}. This is choice {chosen + 1} of {groups.map(group => group.length).join(" × ")} = <strong>{markings.length}</strong> for the same committee.
      </figcaption>
    </figure>
  );
}
