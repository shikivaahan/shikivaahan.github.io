"use client";

import { useState } from "react";
import { experiment, type Decoder, type Model, type Flip } from "./readout";

function Choice<T extends string>({ label, options, value, onChange }: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (next: T) => void;
}) {
  return (
    <fieldset className="flex flex-wrap gap-x-5 border-b border-(--line) py-1">
      <legend className="float-left w-16 leading-[44px] font-semibold">{label}</legend>
      {options.map(option => (
        <label key={option} className="flex min-h-11 cursor-pointer items-center gap-2">
          <input type="radio" name={label} checked={option === value} onChange={() => onChange(option)} />
          {option}
        </label>
      ))}
    </fieldset>
  );
}

export default function Corners() {
  const [decoder, setDecoder] = useState<Decoder>("Tree");
  const [model, setModel] = useState<Model>("Copy x");
  const [flip, setFlip] = useState<Flip>("Change y");
  const { states, correct, changedPairs } = experiment(decoder, model, flip);
  const vertical = flip === "Change y";
  return (
    <figure>
      <Choice<Decoder> label="Probe" options={["Tree", "Line"]} value={decoder} onChange={setDecoder} />
      <Choice<Model> label="Model" options={["Copy x", "Absolute difference"]} value={model} onChange={setModel} />
      <Choice<Flip> label="Edit" options={["Change y", "Change x"]} value={flip} onChange={setFlip} />
      <svg className="mx-auto my-4 w-[24rem]" viewBox="0 0 320 318" role="img"
        aria-label={states.map(s => `At ${s.x}, ${s.y}: label ${s.target}, probe ${s.prediction}, model ${s.value}.`).join(" ")}>
        <path d={decoder === "Line" ? "M28 119.57 L208 267.43" : "M160 78 V240 M36 159 H284"}
          stroke="var(--muted)" strokeDasharray="4 4" strokeWidth="1.5" />
        {states.map(({ x, y, target, prediction, value, changed }) => (
          <g key={`${x}${y}`} transform={`translate(${76 + 168 * x} ${228 - 138 * y})`}
            textAnchor="middle" fill="var(--ink)" fontSize="15">
            <circle r="14" fill={target ? "var(--ink)" : "white"} stroke="var(--ink)" strokeWidth="2" />
            <text y="5" fontWeight="650" fill={target ? "white" : "var(--ink)"}>{target}</text>
            <g transform={`translate(0 ${y ? -72 : 36})`}>
              <text fontWeight="650">({x}, {y})</text>
              <text y="21" fill={target !== prediction ? "#9b350e" : "var(--ink)"}>
                Probe {prediction}{target !== prediction && " · miss"}
              </text>
              <text y="42" fill="var(--blue)" fontWeight="600">Model {value}</text>
            </g>
            {(vertical ? y === 0 : x === 0) && (
              <g transform={vertical ? "rotate(-90)" : undefined} stroke="var(--blue)" fill="none" strokeWidth="2">
                <path d={`M22 0 H${vertical ? 116 : 146}`} />
                <path d={`M${vertical ? 108 : 138} -6 l8 6 -8 6`} />
                <text transform={vertical ? "translate(50 0) rotate(90)" : "translate(62 0)"}
                  y={vertical ? 5 : -9} x={vertical ? (x ? -38 : 38) : 0} stroke="var(--wash)" strokeWidth="5" paintOrder="stroke" fill="var(--blue)" fontSize="14">
                  {changed ? "flips" : "same"}
                </text>
              </g>
            )}
          </g>
        ))}
      </svg>
      <div aria-live="polite" className="text-center font-semibold">
        Probe correct at {correct} of 4 corners. Model flips on {changedPairs} of 2 edits.
      </div>
      <figcaption>
        Each circle gives the true label at (x, y). Dashed lines mark the probe’s decision boundaries.
        Blue arrows change one switch from zero to one. “Same” and “flips” refer to the model output.
      </figcaption>
    </figure>
  );
}
