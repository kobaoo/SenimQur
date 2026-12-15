/** mulberry32: маленький генератор случайных чисел с seed — данные одинаковы при каждом запуске. */
export function createRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Нормально распределённый шум (преобразование Бокса — Мюллера). */
export function gaussian(random: () => number): number {
  const u = 1 - random(); // 1 - x, чтобы не взять логарифм от нуля
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * random());
}
