// Two equally likely listening conditions, independent of site occupancy.
// Prior is strictly between 0 and 1; a vacant site always produces silence.
export function silence(prior: number, pA: number, pB: number, walks: number) {
  const missA = 1 - pA;
  const missB = 1 - pB;
  const independent = ((missA + missB) / 2) ** walks;
  const shared = (missA ** walks + missB ** walks) / 2;
  const update = (miss: number) => prior * miss / (1 - prior + prior * miss);
  return { independent, shared, freshPresence: update(independent), sharedPresence: update(shared) };
}
