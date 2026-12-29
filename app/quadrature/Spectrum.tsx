"use client";
import { useState } from "react";
import { rates } from "./branches";
export default function Spectrum() {
  const [choice, set] = useState("1/3"),
    [scale, setScale] = useState("both"),
    [n, setN] = useState(16);
  const w = choice === "1/3" ? 1 / 3 : choice === "1/2" ? 0.5 : 0.6;
  const mass = scale === "neither" ? 1 : 2,
    stiffness = scale === "both" ? 2 : 1;
  const ratio = stiffness / mass;
  const { first, limit } = rates(n, w);
  const error = (k: number) =>
    Math.abs(rates(k, w).first * ratio - Math.PI ** 2);
  return (
    <figure>
      <div className="grid gap-3">
        <label>
          Endpoint weight{" "}
          <select value={choice} onChange={(e) => set(e.target.value)}>
            {["1/3", "1/2", "3/5"].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <label>
          Double weights in{" "}
          <select value={scale} onChange={(e) => setScale(e.target.value)}>
            <option value="neither">Neither matrix</option>
            <option value="both">Both matrices</option>
            <option value="mass">Mass only</option>
          </select>
        </label>
        <label>
          Elements{" "}
          <select value={n} onChange={(e) => setN(+e.target.value)}>
            {[1, 2, 4, 8, 16, 32, 64].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
      </div>
      <table>
        <caption>Tests of the mass rule and resulting dynamics</caption>
        <tbody>
          <tr>
            <th>Odd moments</th>
            <td>Pass</td>
          </tr>
          <tr>
            <th>Integral of 1</th>
            <td>
              {mass * 2} · {mass === 1 ? "pass" : "fail"}
            </td>
          </tr>
          <tr>
            <th>Integral of x²</th>
            <td>
              {(2 * mass * w).toFixed(5)} ·{" "}
              {mass === 1 && choice === "1/3" ? "pass" : "fail"}
            </td>
          </tr>
          <tr>
            <th>Slow decay rate</th>
            <td>{(first * ratio).toFixed(8)}</td>
          </tr>
          <tr>
            <th>Absolute error</th>
            <td>{error(n).toExponential(3)}</td>
          </tr>
          <tr>
            <th>Observed order</th>
            <td>
              {n === 1
                ? "Need two meshes"
                : Math.log2(error(n / 2) / error(n)).toFixed(3)}
            </td>
          </tr>
          <tr>
            <th>Euler limit Δt/h²</th>
            <td>{(limit / ratio).toFixed(5)}</td>
          </tr>
        </tbody>
      </table>
      <figcaption>
        Compare both matrices against neither before switching to mass only.
        Order compares the first eigenvalue error on this mesh with the error at
        half as many elements.
      </figcaption>
    </figure>
  );
}
