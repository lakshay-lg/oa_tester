export function random(rng, { n, nMin, maxCat, maxPrice }) {
  const len = nMin ? rng.int(nMin, n) : n;
  return { category: rng.ints(len, 1, maxCat), price: rng.ints(len, 1, maxPrice) };
}

// Every category distinct and every price at the maximum: the answer is about 5·10¹⁸.
export function allDistinctMax(rng, { n }) {
  return { category: rng.distinct(n, 1, 1000000000), price: new Array(n).fill(1000000000) };
}

// A few categories with many items each: most items sell at the full multiplier.
export function fewCategories(rng, { n, cats, maxPrice }) {
  const ids = rng.distinct(cats, 1, 1000000000);
  return { category: rng.array(n, () => rng.pick(ids)), price: rng.ints(n, 1, maxPrice) };
}
