export function permutations(size: number): number {
  let count = 1;
  for (let i = 2; i <= size; i++) count *= i;
  return count;
}

// Fisher–Yates s uloženým číslem permutace pro opakované otevření úlohy.
export function shuffled<T>(values: readonly T[], seed: number) {
  const result = [...values];
  for (let n = result.length; n > 1; n--) {
    const j = seed % n;
    seed = Math.floor(seed / n);
    [result[n - 1], result[j]] = [result[j], result[n - 1]];
  }
  return result;
}

type Prediction = { choices: string[]; choiceOrder?: string };
export function movable(item: Prediction) {
  if (item.choiceOrder === "fixed") return 0;
  return item.choices.length - (item.choiceOrder === "keepLast" ? 1 : 0);
}
export function predictionOrder(item: Prediction, seed: number) {
  const indices = item.choices.map((_, i) => i);
  const count = movable(item);
  return [...shuffled(indices.slice(0, count), seed), ...indices.slice(count)];
}

// Původní odkazy i rozepsané zkoušky používaly rotaci s čísly 0 až 19.
export const firstShuffle = 20;
export function starOrder(seed: number, number: number) {
  const indices = [0, 1, 2, 3];
  if (seed >= firstShuffle) return shuffled(indices, seed - firstShuffle);
  return indices.map((i) => (i + 4 - ((number + seed) % 4)) % 4);
}
