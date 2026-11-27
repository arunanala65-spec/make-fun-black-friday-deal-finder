// Search, filter and sort state for the board. main.js owns the state object;
// this module only decides which deals it shows and in what order.

import { dealScore, percentOff } from "./format.js";

export const SORTS = {
  score: { label: "Best deal score", run: (a, b) => dealScore(b) - dealScore(a) },
  discount: { label: "Biggest discount", run: (a, b) => percentOff(b) - percentOff(a) },
  price: { label: "Lowest price", run: (a, b) => a.price - b.price },
  saving: { label: "Most dollars saved", run: (a, b) => b.was - b.price - (a.was - a.price) },
};

export function defaultState() {
  return { query: "", category: "All", store: "All", verdict: "All", minOff: 0, sort: "score" };
}

export function applyFilters(deals, state) {
  const q = state.query.trim().toLowerCase();
  const shown = deals.filter((d) => {
    if (state.category !== "All" && d.category !== state.category) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (state.verdict !== "All" && d.verdict !== state.verdict) return false;
    if (percentOff(d) < state.minOff) return false;
    if (q && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    return true;
  });
  return shown.sort(SORTS[state.sort]?.run ?? SORTS.score.run);
}

export function activeFilterCount(state) {
  let n = 0;
  if (state.query.trim()) n += 1;
  if (state.category !== "All") n += 1;
  if (state.store !== "All") n += 1;
  if (state.verdict !== "All") n += 1;
  if (state.minOff > 0) n += 1;
  return n;
}
