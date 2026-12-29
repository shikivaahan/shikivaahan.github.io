"use client";

import { useState } from "react";
import { thirds } from "./thirds";

function gap(power: number) {
  return (
    <>
      2<sup>−{power}</sup>
    </>
  );
}

export default function Rounding() {
  const [bits, setBits] = useState(3);
  const [fused, setFused] = useState(false);
  const small = bits === 3;
  const { position, midpoint, numerator, denominator } = thirds(bits);
  const inputMark = 18 + position * 264;
  const residual = small ? "1/16" : gap(bits + 1);

  return (
    <figure>
      <div className="flex flex-wrap gap-4">
        <label className="grid gap-1">
          Significant binary digits
          <select value={bits} onChange={(e) => setBits(+e.target.value)}>
            <option value={3}>3 (toy arithmetic)</option>
            <option value={53}>53 (double precision)</option>
          </select>
        </label>
        <label className="grid gap-1">
          Multiply and add
          <select
            value={fused ? "fused" : "separate"}
            onChange={(e) => setFused(e.target.value === "fused")}
          >
            <option value="separate">Round each step</option>
            <option value="fused">Fuse the two steps</option>
          </select>
        </label>
      </div>
      <div aria-live="polite" aria-atomic="true">
        <div className="mt-6 mx-auto max-w-96">
          <div className="text-center font-semibold text-(--blue)">Intended input = −1/3</div>
          <svg viewBox="0 0 300 40" className="w-full" aria-hidden="true">
            <path d="M18 21H282 M18 13V29 M282 13V29" stroke="currentColor" strokeWidth="1.5" />
            <circle cx={inputMark} cy="21" r="5" fill="var(--blue)" />
            <path d={`M${inputMark + 6} 18 Q236 -7 277 18 M271 8L277 18L265 20`}
              fill="none" stroke="var(--blue)" strokeWidth="2" />
          </svg>
          <div className="flex justify-between">
            <span>{small ? "−6/16" : <>x − {gap(bits + 1)}</>}</span>
            <strong>{small ? "−5/16" : "x"}</strong>
          </div>
          <div className="mt-2 text-center">
            Stored x = −{String(-numerator)} / {small ? String(denominator) : "2⁵⁴"}
          </div>
        </div>
        <div className="mt-4 text-center font-semibold text-(--blue)">
          Exact 3x = {small ? "−15/16" : <>−1 + {residual}</>}
        </div>
        <svg viewBox="0 0 300 40" className="mx-auto w-full max-w-96" aria-hidden="true">
          <path d="M18 21 H282 M18 13 V29 M282 13 V29" stroke="currentColor" strokeWidth="1.5" />
          <circle cx={18 + midpoint * 264} cy="21" r="5" fill="var(--blue)" />
          {!fused && (
            <path d="M143 18 Q80 -9 23 18 M29 8 L23 18 L35 20" fill="none" stroke="var(--blue)" strokeWidth="2" />
          )}
        </svg>
        <div className="mx-auto flex max-w-96 justify-between font-semibold">
          <span>−1</span>
          <span>{small ? "−7/8" : <>−1 + {gap(bits)}</>}</span>
        </div>
        <div className="mt-3 text-center">
          {fused
            ? "Keep the exact product. Add 1 and round only the sum."
            : "Round the midpoint to −1, then add 1."}
        </div>
        <div className="mt-4 grid grid-cols-2 divide-x divide-(--line) rounded-lg bg-white py-3 text-center">
          <div>
            After adding 1
            <strong className="block text-lg">{fused ? residual : "0"}</strong>
          </div>
          <div>
            After halving
            <strong className="block text-lg">{fused ? (small ? "1/32" : gap(bits + 2)) : "0"}</strong>
          </div>
        </div>
      </div>
      <figcaption>
        Each line magnifies one gap. The requested input is two thirds of
        the way to the right mark. The gap doubles near −1 and the exact
        product sits halfway across. The usual tie rule chooses the
        endpoint whose last binary digit is zero: here, −1. With three digits
        the two magnitudes are 1.00 and 0.111 in binary. A fused operation
        never has to choose an endpoint for the product.
      </figcaption>
    </figure>
  );
}
