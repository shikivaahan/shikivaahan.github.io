export type Decoder = "Line" | "Tree";
export type Model = "Copy x" | "Absolute difference";
export type Flip = "Change y" | "Change x";

function output(x: number, y: number, model: Model) {
  return model === "Copy x" ? x : Math.abs(x - y);
}

export function experiment(decoder: Decoder, model: Model, flip: Flip) {
  const states = [0, 1, 2, 3].map(index => {
    const x = index % 2;
    const y = Math.floor(index / 2);
    const target = Number(x !== y);
    const prediction = decoder === "Line" ? Number(x + y > 0.5) : x ? 1 - y : y;
    const value = output(x, y, model);
    const after = flip === "Change y" ? output(x, 1 - y, model) : output(1 - x, y, model);
    return { x, y, target, prediction, value, changed: after !== value };
  });
  return {
    states,
    correct: states.filter(s => s.target === s.prediction).length,
    changedPairs: states.filter(s => s.changed && (flip === "Change y" ? !s.y : !s.x)).length,
  };
}
