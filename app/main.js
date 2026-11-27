// The Friday Ledger: a static Black Friday deal board. The deals live in
// deals.js, so the page needs no network; each card links out to its store.
//
//   #/            the board, with search and filters
//   #/deal/<id>   one deal, with its verdict and price history notes
//
// window.__shotReady flips true once a page is on screen, so a screenshot
// script knows when to capture.

import { deals } from "./deals.js";
import { applyFilters, defaultState } from "./filters.js";
import { categoriesOf, storesOf } from "./format.js";
import { boardPage, dealCard, dealPage, missingPage } from "./views.js";

const app = document.getElementById("app");
const categories = categoriesOf(deals);
const stores = storesOf(deals);
const state = defaultState();

// A shared link can open the board pre-filtered: ?cat=Audio&min=50&store=Amazon
const params = new URLSearchParams(location.search);
if (params.get("cat") && categories.includes(params.get("cat"))) state.category = params.get("cat");
if (params.get("store") && stores.includes(params.get("store"))) state.store = params.get("store");
if (params.get("min")) state.minOff = Number(params.get("min")) || 0;
if (params.get("q")) state.query = params.get("q");

function refreshGrid() {
  const shown = applyFilters(deals, state);
  const grid = document.getElementById("grid");
  const count = document.getElementById("count");
  if (grid) grid.innerHTML = shown.length ? shown.map(dealCard).join("") : `<p class="empty">No deal matches those filters.</p>`;
  if (count) count.textContent = `Showing ${shown.length} of ${deals.length} deals`;
}

function wireFilters() {
  const form = document.getElementById("filters");
  if (!form) return;
  form.addEventListener("submit", (e) => e.preventDefault());
  document.getElementById("q").addEventListener("input", (e) => { state.query = e.target.value; refreshGrid(); });
  document.getElementById("store").addEventListener("change", (e) => { state.store = e.target.value; refreshGrid(); });
  document.getElementById("verdict").addEventListener("change", (e) => { state.verdict = e.target.value; refreshGrid(); });
  document.getElementById("minoff").addEventListener("change", (e) => { state.minOff = Number(e.target.value); refreshGrid(); });
  document.getElementById("sort").addEventListener("change", (e) => { state.sort = e.target.value; refreshGrid(); });
  form.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      state.category = chip.dataset.category;
      form.querySelectorAll(".chip").forEach((c) => c.classList.toggle("on", c === chip));
      refreshGrid();
    });
  });
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} | The Friday Ledger`;
    app.innerHTML = found ? dealPage(found) : missingPage();
  } else {
    document.title = "The Friday Ledger — Black Friday deals, checked by hand";
    app.innerHTML = boardPage(deals, state, categories, stores, applyFilters(deals, state));
    wireFilters();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
