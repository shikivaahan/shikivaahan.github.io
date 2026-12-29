"use client";

import { useState } from "react";
import { streets } from "./streets";

function Street({ occupants, allowed }: ReturnType<typeof streets>[number]) {
  return (
    <div className="grid grid-cols-3 text-center max-w-[30rem] mx-auto">
      {occupants.map((person, i) => (
        <div key={person}>
          <svg viewBox="0 0 96 76" aria-hidden="true" className="w-full" fill="none"
            stroke={allowed[i] ? "var(--blue)" : "var(--muted)"} strokeWidth="1.5">
            <path d="M0 74H96" stroke="var(--muted)" />
            <path d="M19 74V42L48 22L77 42V74Z" fill="white" />
            <path d="M12 47L48 22L84 47" strokeWidth="3" />
            <path d="M28 50H40V62H28ZM56 74V50H68V74" />
            {allowed[i] && (
              <path d="M48 0V16M42 10L48 16L54 10" strokeWidth="3" />
            )}
          </svg>
          <span className="block text-sm text-(--muted) mt-1">House {i + 1}</span>
          <strong style={{ color: person === "Doctor" ? (allowed[i] ? "var(--blue)" : "#923a1a") : undefined }}>
            {person}
          </strong>
        </div>
      ))}
    </div>
  );
}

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
        <div className="mt-4">Arrows mark where the rule allows the doctor to live.</div>
        {streets(immediate).map((street) => {
          const { accepted, gap } = street;
          return (
            <div key={street.occupants[1]} className="mt-5">
              <Street {...street} />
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
