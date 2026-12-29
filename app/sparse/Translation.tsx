"use client";

import { useState } from "react";

const streets = [
  ["Arnold", "Doctor", "Nurse"],
  ["Arnold", "Nurse", "Doctor"],
];

export default function Translation() {
  const [immediate, setImmediate] = useState(true);
  return (
    <figure>
      <strong>Original clue</strong>
      <div className="mt-1 mb-4">Arnold lives immediately to the left of the doctor.</div>
      <label>
        <strong className="block mb-1">Rule sent to the checker</strong>
        <select
          value={immediate ? "next" : "any"}
          onChange={(e) => setImmediate(e.target.value === "next")}
        >
          <option value="next">Immediately to the left</option>
          <option value="any">Somewhere to the left</option>
        </select>
      </label>
      <div aria-live="polite" aria-atomic="true">
        {streets.map((street) => {
          const gap = street.indexOf("Doctor") - street.indexOf("Arnold");
          const accepted = immediate ? gap === 1 : gap > 0;
          return (
            <div key={street[1]} className="mt-5">
              <div className="grid grid-cols-3 gap-1 text-center">
                {street.map((person, i) => (
                  <div key={person} className="bg-white py-2 rounded-sm">
                    <span className="block text-xs text-(--muted)">House {i + 1}</span>
                    <strong>{person}</strong>
                  </div>
                ))}
              </div>
              <div className="mt-1.5">
                <strong style={{ color: accepted ? "var(--blue)" : "#923a1a" }}>
                  {accepted ? "Accepted" : "Rejected"}
                </strong>{" "}
                · Doctor is {gap === 1 ? "one house" : "two houses"} to the right.
              </div>
            </div>
          );
        })}
        <div className="mt-5 font-semibold">
          {immediate
            ? "One solution. The doctor must live in house 2."
            : "Two solutions. The doctor could live in house 2 or 3."}
        </div>
      </div>
      <figcaption>
        All arrangements with Arnold fixed in house 1. This illustration
        evaluates the distance rule in your browser, not in Lean.
      </figcaption>
    </figure>
  );
}
