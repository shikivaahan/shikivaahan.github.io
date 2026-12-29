export type Frame = { id: string; byte?: number };
export type Stack = readonly Frame[];

const entry: Stack = [{ id: 'A', byte: 7 }, { id: 'B' }];
const scratch = { id: 'C' };

export const programs = {
  'Pop': ['pop'],
  'Push, pop': ['push', 'pop'],
  'Pop, push': ['pop', 'push'],
  'Push': ['push'],
} as const;

// Each program can create at most one fresh frame. Only A owns a byte.
export function run(program: keyof typeof programs) {
  const steps = [{ action: 'Entry', stack: entry }];
  let stack = entry;
  for (const op of programs[program]) {
    const action = op === 'push' ? `Push ${scratch.id}` : `Pop ${stack.at(-1)!.id}`;
    stack = op === 'push' ? [...stack, scratch] : stack.slice(0, -1);
    steps.push({ action, stack });
  }
  const bytesIntact = steps.every(step => step.stack.find(f => f.id === 'A')?.byte === entry[0].byte);
  const protectedPrefix = steps.every(step => entry.every((f, i) => step.stack[i]?.id === f.id));
  const balanced = stack.length === entry.length;
  const popped = stack.at(-1)!.id;
  const remaining = stack.slice(0, -1);
  return { steps, bytesIntact, protectedPrefix, balanced, popped, remaining };
}
