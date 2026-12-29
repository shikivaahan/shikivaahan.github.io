"use client";

import { useState } from 'react';
import { experiment, operations, type Operation } from './model';

const explanations: Record<Operation, string> = {
  'Before any edit': 'Three dictionaries, but only two lists. Both A and B contain list X.',
  'row["n"] = 2': 'Only dictionary A gets the new count. Both views of A now read 2.',
  'row["xs"].append(9)': 'List X grows. Reading through either dictionary A or B now gives two samples.',
  'row["xs"] = [9]': 'A now holds a new list Z. B still holds X, which nobody edited.',
  'row = {"n": 2, "xs": [9]}': 'The name row moves to D. All three flags keep their old dictionaries.',
};

export default function Sharing() {
  const [operation, setOperation] = useState<Operation>(operations[0]);
  return (
    <figure>
      <label className="flex flex-wrap items-center gap-2">
        Try one edit
        <select className="rounded-sm border border-current bg-white px-2 py-3 font-mono text-sm"
          value={operation} onChange={event => setOperation(operations[event.target.selectedIndex])}>
          {operations.map(op => <option key={op}>{op}</option>)}
        </select>
      </label>
      <table className="[&_td]:px-1! [&_th]:px-1! sm:[&_td]:px-4! sm:[&_th]:px-4!">
        <caption>Matching letters mean the very same object.</caption>
        <thead><tr>{['View', 'Dict', 'n', 'List', 'xs'].map(label => <th scope="col" key={label}>{label}</th>)}</tr></thead>
        <tbody>
          {experiment(operation).map(({ name, dict, n, list, xs }) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              <td className="font-bold text-(--blue)">{dict}</td>
              <td>{n}</td>
              <td className="font-bold text-(--blue)">{list}</td>
              <td>[{xs.join(', ')}]</td>
            </tr>
          ))}
        </tbody>
      </table>
      <figcaption aria-live="polite">{explanations[operation]}</figcaption>
    </figure>
  );
}
