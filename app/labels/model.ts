export const rules = {
  sentence: "False sentence",
  claim: "Contradicted claim",
  edit: "Smallest correction",
};

const first = "Pump A started at 09:00 and ";
const second = "pump B started at 09:00";
const text = first + second + ".";
// Illustration only: one token per word, digit group or punctuation mark.
const pieces = Array.from(text.matchAll(/\w+|[^\w\s]/g));

export function annotate(record: string, rule: keyof typeof rules) {
  const verdict = !record ? "unsupported" : record === "09:00" ? "supported" : "contradicted";
  const end = text.length - 1;
  const [a,b] = {
    sentence: [0, text.length],
    claim: [first.length, end],
    edit: [end - 2, end - 1],
  }[rule];
  const tokens = pieces.map(({ 0: token, index: start }, i) => {
    const stop = start + token.length;
    return {
      text: text.slice(start, pieces[i + 1]?.index),
      marked: verdict === "contradicted" && start < b && stop > a,
    };
  });
  return { verdict, tokens };
}
