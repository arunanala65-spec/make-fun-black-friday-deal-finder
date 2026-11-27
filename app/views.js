// HTML for the board, the filter bar and a deal's own page. Every value from
// the data file is escaped before it reaches the page.

import { VERDICTS, checkedLabel, dealScore, escapeHtml, money, percentOff, saved } from "./format.js";
import { SORTS } from "./filters.js";

function verdictPill(deal) {
  const v = VERDICTS[deal.verdict];
  return `<span class="pill pill-${deal.verdict}" title="${escapeHtml(v.blurb)}">${escapeHtml(v.label)}</span>`;
}

function noteLine(deal) {
  if (!deal.note) return "";
  return `<p class="note">Good to know: ${escapeHtml(deal.note)}</p>`;
}

function alsoLine(deal) {
  if (!deal.also?.length) return "";
  const parts = deal.also.map((a) => `${escapeHtml(a.store)} ${money(a.price)}`).join(" · ");
  return `<p class="also">Also at ${parts}</p>`;
}

export function dealCard(deal) {
  return `<article class="card">
  <div class="card-top"><span class="store">${escapeHtml(deal.store)}</span>${verdictPill(deal)}</div>
  <h3><a href="#/deal/${encodeURIComponent(deal.id)}">${escapeHtml(deal.title)}</a></h3>
  <p class="prices"><strong>${money(deal.price)}</strong> <s>${money(deal.was)}</s> <span class="off">${percentOff(deal)}% off</span></p>
  <p class="evidence">${escapeHtml(deal.evidence)}</p>
  ${noteLine(deal)}
  ${alsoLine(deal)}
  <p class="meta">Checked ${checkedLabel(deal.checked)} · read in ${escapeHtml(deal.source)}</p>
  <p class="card-actions"><a class="buy" href="${escapeHtml(deal.url)}" rel="noopener" target="_blank">See it at ${escapeHtml(deal.store)}</a>
  <span class="score" title="Deal score: discount adjusted by verdict">Score ${dealScore(deal)}</span></p>
</article>`;
}

function options(values, current, allLabel) {
  return [`<option value="All"${current === "All" ? " selected" : ""}>${allLabel}</option>`]
    .concat(values.map((v) => `<option value="${escapeHtml(v)}"${v === current ? " selected" : ""}>${escapeHtml(v)}</option>`))
    .join("");
}

export function filterBar(state, categories, stores) {
  const verdicts = Object.entries(VERDICTS).map(([k, v]) => [k, v.label]);
  const verdictOptions = [`<option value="All"${state.verdict === "All" ? " selected" : ""}>Any verdict</option>`]
    .concat(verdicts.map(([k, label]) => `<option value="${k}"${k === state.verdict ? " selected" : ""}>${label}</option>`))
    .join("");
  const sortOptions = Object.entries(SORTS)
    .map(([k, s]) => `<option value="${k}"${k === state.sort ? " selected" : ""}>${s.label}</option>`)
    .join("");
  const chips = ["All", ...categories]
    .map((c) => `<button type="button" class="chip${c === state.category ? " on" : ""}" data-category="${escapeHtml(c)}">${escapeHtml(c)}</button>`)
    .join("");
  return `<form class="filters" id="filters">
  <label class="search">Search deals <input type="search" id="q" value="${escapeHtml(state.query)}" placeholder="AirPods, TV, LEGO..."></label>
  <div class="chips" role="group" aria-label="Category">${chips}</div>
  <div class="selects">
    <label>Store <select id="store">${options(stores, state.store, "All stores")}</select></label>
    <label>Verdict <select id="verdict">${verdictOptions}</select></label>
    <label>At least <select id="minoff">${[0, 25, 40, 50].map((n) => `<option value="${n}"${n === state.minOff ? " selected" : ""}>${n}% off</option>`).join("")}</select></label>
    <label>Sort by <select id="sort">${sortOptions}</select></label>
  </div>
</form>`;
}

export function boardPage(deals, state, categories, stores, shown) {
  const avgOff = Math.round(deals.reduce((sum, d) => sum + percentOff(d), 0) / deals.length);
  const cards = shown.length
    ? shown.map(dealCard).join("")
    : `<p class="empty">No deal matches those filters. <a href="#/" id="reset">Show the whole board</a>.</p>`;
  return `<section class="hero">
  <h1>Black Friday deals, checked by hand</h1>
  <p>${deals.length} real deals read on Black Friday morning from named sources, each with its store,
  sale price, usual price and the time it was checked. Every card carries a verdict on whether the cut is real.</p>
  <p class="fresh">Snapshot: prices read Fri 27 Nov 2026, 10:58–11:08 UTC. Stores move prices by the hour during the sale — if a store shows a different price, the store is right.</p>
  <p class="stats"><span><strong>${deals.length}</strong> deals</span><span><strong>${stores.length}</strong> stores</span><span><strong>${avgOff}%</strong> average discount</span><span><strong>${deals.filter((d) => d.verdict === "true-low").length}</strong> true lows</span><span><strong>${deals.filter((d) => d.verdict === "inflated").length}</strong> inflated lists called out</span></p>
</section>
${filterBar(state, categories, stores)}
<p class="count" id="count">Showing ${shown.length} of ${deals.length} deals</p>
<section class="grid" id="grid">${cards}</section>
<section class="how">
  <h2>How the verdicts work</h2>
  <ul>${Object.values(VERDICTS).map((v) => `<li><strong>${escapeHtml(v.label)}</strong> — ${escapeHtml(v.blurb)}</li>`).join("")}</ul>
  <p>Deal score starts from the discount and adjusts for the verdict, so an inflated 53% can rank below an honest 40%.
  Prices move during the sale; each card shows when its price was read and where, and links straight to the store.</p>
</section>`;
}

export function dealPage(deal) {
  const v = VERDICTS[deal.verdict];
  const also = deal.also?.length
    ? `<dt>Same product elsewhere</dt><dd>${deal.also.map((a) => `${escapeHtml(a.store)} ${money(a.price)}`).join(" · ")}</dd>`
    : "";
  return `<p><a href="#/">&larr; Back to the board</a></p>
<article class="detail">
  <div class="card-top"><span class="store">${escapeHtml(deal.store)}</span>${verdictPill(deal)}</div>
  <h1>${escapeHtml(deal.title)}</h1>
  <p class="prices big"><strong>${money(deal.price)}</strong> <s>${money(deal.was)}</s> <span class="off">${percentOff(deal)}% off</span></p>
  <p>You save ${money(saved(deal))} against the usual price. Deal score ${dealScore(deal)} of 100.</p>
  <h2>Is it really a deal?</h2>
  <p><strong>${escapeHtml(v.label)}.</strong> ${escapeHtml(deal.evidence)}</p>
  ${deal.note ? `<p><strong>Good to know:</strong> ${escapeHtml(deal.note)}</p>` : ""}
  <p>The usual price above is the one ${escapeHtml(deal.source)} listed beside the sale price when it was read.</p>
  <dl>
    <dt>Store</dt><dd>${escapeHtml(deal.store)}</dd>
    <dt>Category</dt><dd>${escapeHtml(deal.category)}</dd>
    <dt>Sale price</dt><dd>${money(deal.price)}</dd>
    <dt>Usual price</dt><dd>${money(deal.was)}</dd>
    <dt>Discount</dt><dd>${percentOff(deal)}% (${money(saved(deal))} off)</dd>
    ${also}
    <dt>Price checked</dt><dd>${checkedLabel(deal.checked)}</dd>
    <dt>Read in</dt><dd>${escapeHtml(deal.source)}</dd>
  </dl>
  <p><a class="buy big" href="${escapeHtml(deal.url)}" rel="noopener" target="_blank">See it at ${escapeHtml(deal.store)}</a></p>
  <p class="meta">Prices move during Black Friday and Cyber Monday. If the store shows a different price, the store is right and this card is a snapshot of ${checkedLabel(deal.checked)}.</p>
</article>`;
}

export function missingPage() {
  return `<h1>Not on the board</h1><p>That deal is not in the ledger. <a href="#/">See every deal</a>.</p>`;
}
