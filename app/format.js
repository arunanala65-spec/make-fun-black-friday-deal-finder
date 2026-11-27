// Small formatting and scoring helpers shared by the views. Everything here
// is pure: a deal goes in, a display string or a number comes out.

export const VERDICTS = {
  "true-low": { label: "True low", blurb: "A new low on the source's own tracking." },
  strong: { label: "Strong price", blurb: "A deep cut against the usual price." },
  routine: { label: "Routine cut", blurb: "A small or ordinary discount. No rush." },
  inflated: { label: "Inflated list", blurb: "The headline leans on a list price it rarely sells at." },
};

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

export function money(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
}

export function percentOff(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function saved(deal) {
  return deal.was - deal.price;
}

// A 0-100 score for sorting: the discount does most of the work, the verdict
// adjusts it, so a true low at 40% beats an inflated 53%.
export function dealScore(deal) {
  const base = percentOff(deal);
  const bonus = { "true-low": 18, strong: 8, routine: 0, inflated: -22 }[deal.verdict] ?? 0;
  return Math.max(0, Math.min(100, base + bonus));
}

export function checkedLabel(iso) {
  const d = new Date(iso);
  return d.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  }) + " UTC";
}

export function categoriesOf(deals) {
  return [...new Set(deals.map((d) => d.category))].sort();
}

export function storesOf(deals) {
  return [...new Set(deals.map((d) => d.store))].sort();
}
