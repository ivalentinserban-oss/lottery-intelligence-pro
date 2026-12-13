import {
  RULES,
  current,
  validate,
  parseCSV,
  deduplicate,
  coverage,
  filterDraws,
  frequencies,
  patterns,
  generate,
  STRATEGIES,
  match,
  csv,
  easternDate,
} from "./engine.mjs";
const $ = (id) => document.getElementById(id);
const esc = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const fmt = (n) => Number(n).toLocaleString("en-US");
const date = (value) =>
  value
    ? new Date(value + "T12:00:00Z").toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Never in selection";
const gameName = (g) => (g === "pb" ? "Powerball" : "Mega Millions");
const art = {
  Dices:
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="12" height="12" x="2" y="10" rx="2" ry="2"></rect><path d="m17.92 14 3.5-3.5a2.24 2.24 0 0 0 0-3l-5-4.92a2.24 2.24 0 0 0-3 0L10 6"></path><path d="M6 18h.01"></path><path d="M10 14h.01"></path><path d="M15 6h.01"></path><path d="M18 9h.01"></path></svg>',
  LayoutDashboard:
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="7" height="9" x="3" y="3" rx="1"></rect><rect width="7" height="5" x="14" y="3" rx="1"></rect><rect width="7" height="9" x="14" y="12" rx="1"></rect><rect width="7" height="5" x="3" y="16" rx="1"></rect></svg>',
  ChartNoAxesCombined:
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16v5"></path><path d="M16 14v7"></path><path d="M20 10v11"></path><path d="m22 3-8.646 8.646a.5.5 0 0 1-.708 0L9.354 8.354a.5.5 0 0 0-.707 0L2 15"></path><path d="M4 18v3"></path><path d="M8 14v7"></path></svg>',
  WandSparkles:
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72"></path><path d="m14 7 3 3"></path><path d="M5 6v4"></path><path d="M19 14v4"></path><path d="M10 2v2"></path><path d="M7 8H3"></path><path d="M21 16h-4"></path><path d="M11 3H9"></path></svg>',
  History:
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path><path d="M12 7v5l4 2"></path></svg>',
  Bookmark:
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"></path></svg>',
  Settings:
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path><circle cx="12" cy="12" r="3"></circle></svg>',
  CalendarDays:
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2v4"></path><path d="M16 2v4"></path><rect width="18" height="18" x="3" y="4" rx="2"></rect><path d="M3 10h18"></path><path d="M8 14h.01"></path><path d="M12 14h.01"></path><path d="M16 14h.01"></path><path d="M8 18h.01"></path><path d="M12 18h.01"></path><path d="M16 18h.01"></path></svg>',
  RefreshCw:
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"></path><path d="M21 3v5h-5"></path><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"></path><path d="M8 16H3v5"></path></svg>',
  ChevronDown:
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"></path></svg>',
  Flame:
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"></path></svg>',
  Snowflake:
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="2" x2="22" y1="12" y2="12"></line><line x1="12" x2="12" y1="2" y2="22"></line><path d="m20 16-4-4 4-4"></path><path d="m4 8 4 4-4 4"></path><path d="m16 4-4 4-4-4"></path><path d="m8 20 4-4 4 4"></path></svg>',
  Clock3:
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16.5 12"></polyline></svg>',
  CircleCheckBig:
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.801 10A10 10 0 1 1 17 3.335"></path><path d="m9 11 3 3L22 4"></path></svg>',
  Menu: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="20" y1="12" y2="12"></line><line x1="4" x2="20" y1="6" y2="6"></line><line x1="4" x2="20" y1="18" y2="18"></line></svg>',
  X: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg>',
  ArrowUpRight:
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7h10v10"></path><path d="M7 17 17 7"></path></svg>',
  SlidersHorizontal:
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="21" x2="14" y1="4" y2="4"></line><line x1="10" x2="3" y1="4" y2="4"></line><line x1="21" x2="12" y1="12" y2="12"></line><line x1="8" x2="3" y1="12" y2="12"></line><line x1="21" x2="16" y1="20" y2="20"></line><line x1="12" x2="3" y1="20" y2="20"></line><line x1="14" x2="14" y1="2" y2="6"></line><line x1="8" x2="8" y1="10" y2="14"></line><line x1="16" x2="16" y1="18" y2="22"></line></svg>',
  Info: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path></svg>',
  CalendarRange:
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2"></rect><path d="M16 2v4"></path><path d="M3 10h18"></path><path d="M8 2v4"></path><path d="M17 14h-6"></path><path d="M13 18H7"></path><path d="M7 14h.01"></path><path d="M17 18h.01"></path></svg>',
  Shuffle:
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 14 4 4-4 4"></path><path d="m18 2 4 4-4 4"></path><path d="M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22"></path><path d="M2 6h1.972a4 4 0 0 1 3.6 2.2"></path><path d="M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45"></path></svg>',
  Grid2X2:
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18"></path><path d="M3 12h18"></path><rect x="3" y="3" width="18" height="18" rx="2"></rect></svg>',
  ChartColumn:
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v16a2 2 0 0 0 2 2h16"></path><path d="M18 17V9"></path><path d="M13 17V5"></path><path d="M8 17v-3"></path></svg>',
};
const nav = [
  ["dashboard", "Dashboard", "Overview"],
  ["hot", "Hot & Cold", "Hot & Cold Numbers"],
  ["advanced", "Statistics", "Advanced Statistics"],
  ["generator", "Generator", "Smart Number Generator"],
  ["explore", "Explore", "Numbers to Explore"],
  ["history", "History", "Historical Results"],
  ["saved", "Saved Tickets", "Saved Tickets"],
  ["settings", "Data & Settings", "Data & Methodology"],
];
const state = {
  draws: [],
  provenance: null,
  game: "pb",
  route: "dashboard",
  period: "100",
  format: "current",
  from: "",
  to: "",
  generated: [],
  saved: [],
  sort: "ratio",
  direction: -1,
  special: false,
  historySearch: "",
  historyDate: "",
  historyYear: "",
  historyPage: 0,
  selectedDraw: null,
  busy: false,
};
try {
  state.saved = JSON.parse(
    localStorage.getItem("lottery-pro-tickets") || "[]",
  ).filter(
    (t) =>
      t &&
      ["pb", "mm"].includes(t.game) &&
      Array.isArray(t.white) &&
      t.white.length === 5,
  );
  const preferences = JSON.parse(
    localStorage.getItem("lottery-pro-preferences") || "{}",
  );
  if (["pb", "mm"].includes(preferences.game)) state.game = preferences.game;
  if (preferences.period) state.period = preferences.period;
} catch {
  state.saved = [];
}
function toast(message) {
  $("toast").textContent = message;
  $("toast").style.display = "block";
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => ($("toast").style.display = "none"), 3500);
}
function saveStorage() {
  try {
    localStorage.setItem("lottery-pro-tickets", JSON.stringify(state.saved));
    return true;
  } catch {
    toast("Browser storage is unavailable. Export your tickets to keep them.");
    return false;
  }
}
function notify(message, error = false) {
  $("notice").innerHTML = message
    ? `<div class="notice ${error ? "error" : ""}">${esc(message)}</div>`
    : "";
}
const balls = (white, special, small = false) =>
  `<div class="ball-row">${white.map((n) => `<span class="ball ${small ? "small" : ""}">${esc(n)}</span>`).join("")}<span class="ball special ${small ? "small" : ""}">${esc(special)}</span></div>`;
const cardHead = (title, subtitle = "", right = "") =>
  `<div class="card-head"><div><h2>${title}</h2>${subtitle ? `<p>${subtitle}</p>` : ""}</div>${right}</div>`;
const selected = () =>
  filterDraws(state.draws, {
    game: state.game,
    period: state.period,
    format: state.format,
    from: state.from,
    to: state.to,
  });
const allGame = () =>
  state.draws.filter((d) => d.game === state.game && d.date <= easternDate());
function stats() {
  const d = selected();
  return {
    draws: d,
    white: frequencies(d, state.game),
    special: frequencies(d, state.game, true),
    patterns: patterns(d),
  };
}
function normalizedLabel() {
  return state.format === "all"
    ? "Normalized across historical matrices"
    : "Expected appearances adjusted for eligible draws";
}
function chart(
  rows,
  {
    height = 220,
    expected = false,
    label = "Frequency chart",
    percent = false,
  } = {},
) {
  if (!rows.length)
    return '<div class="empty">No results for this selection.</div>';
  const width = 900,
    left = 35,
    right = 10,
    top = 15,
    bottom = 30,
    plot = height - top - bottom,
    max =
      Math.max(
        1,
        ...rows.map((r) => r.count),
        ...rows.map((r) => r.expected || 0),
      ) * 1.15;
  const step = (width - left - right) / rows.length;
  return `<svg class="freq-chart" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" role="img" aria-label="${esc(label)}">${[0, 0.25, 0.5, 0.75, 1].map((t) => `<line class="chart-grid" x1="${left}" x2="${width - right}" y1="${top + plot * (1 - t)}" y2="${top + plot * (1 - t)}"/><text class="chart-label" x="0" y="${top + plot * (1 - t) + 3}">${Math.round(max * t)}</text>`).join("")}${rows
    .map((r, i) => {
      const x = left + i * step,
        y = top + plot * (1 - r.count / max);
      return `<rect class="chart-bar" x="${x + step * 0.16}" y="${y}" width="${Math.max(1, step * 0.68)}" height="${(plot * r.count) / max}" rx="1"><title>${esc(r.label ?? r.number)}: ${r.count} appearances${r.expected !== undefined ? `, expected ${r.expected.toFixed(1)}` : ""}</title></rect>${expected && r.expected !== undefined ? `<line x1="${x}" x2="${x + step}" y1="${top + plot * (1 - r.expected / max)}" y2="${top + plot * (1 - r.expected / max)}" stroke="#afbdce" stroke-width="1" stroke-dasharray="3 2"/>` : ""}${rows.length <= 18 || i % 5 === 0 ? `<text class="chart-label" x="${x + step / 2}" y="${height - 8}" text-anchor="middle">${esc(r.label ?? r.number)}</text>` : ""}`;
    })
    .join("")}</svg>`;
}
function heatmap(rows) {
  return `<div class="heatmap">${rows.map((n) => `<div class="heat ${n.ratio > 1.15 ? "hot" : n.ratio < 0.85 ? "cold" : "neutral"}" tabindex="0" title="${n.number}: ${n.count} appearances / ${n.eligible} eligible draws; expected ${n.expected.toFixed(1)}; gap ${n.gap}">${n.number}</div>`).join("")}</div><div class="heat-key"><span>Less frequent</span><span class="ramp"></span><span>More frequent</span></div>`;
}
function ranking(rows, kind = "hot", limit = 5) {
  return `<div class="ranking">${rows
    .slice(0, limit)
    .map(
      (n, i) =>
        `<div class="rank-row ${kind === "cold" ? "cold" : ""}"><span class="rank-number">${String(i + 1).padStart(2, "0")}</span><span class="mini-ball">${n.number}</span><div class="rank-detail">${n.frequency.toFixed(1)}% of eligible draws<span>Expected ${n.expectedPercent.toFixed(1)}% · ${n.gap} draws since seen</span></div><span class="rank-count">${n.count}<small> ×</small></span></div>`,
    )
    .join("")}</div>`;
}
function bars(rows, limit = 10) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  return `<div class="bar-list">${rows
    .slice(0, limit)
    .map(
      (r) =>
        `<div class="bar-entry"><span>${esc(r.label)}</span><div class="bar-track"><div style="width:${(r.count / max) * 100}%"></div></div><span>${fmt(r.count)}</span></div>`,
    )
    .join("")}</div>`;
}
function nextDrawing() {
  const now = new Date(),
    today = easternDate(now),
    days = state.game === "pb" ? [1, 3, 6] : [2, 5];
  const hour = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
  }).format(now);
  for (let i = 0; i < 8; i++) {
    const d = new Date(today + "T12:00:00Z");
    d.setUTCDate(d.getUTCDate() + i);
    if (
      days.includes(d.getUTCDay()) &&
      (i > 0 || hour < (state.game === "pb" ? "22:59" : "23:00"))
    )
      return `${d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })} · ${state.game === "pb" ? "10:59" : "11:00"} PM ET`;
  }
  return "Check official schedule";
}
let mode = "map",
  poolType = "white",
  tick;
function untilDraw() {
  const now = new Date(),
    day = new Date(easternDate(now) + "T12:00Z"),
    days = state.game === "pb" ? [1, 3, 6] : [2, 5];
  for (let i = 0; i < 8; i++, day.setUTCDate(day.getUTCDate() + 1)) {
    if (!days.includes(day.getUTCDay())) continue;
    const h = +day.toLocaleString("en-US", {
      hour: "numeric",
      hourCycle: "h23",
      timeZone: "America/New_York",
    });
    const ms =
      day.getTime() +
      (23 - h) * 3600000 -
      (state.game === "pb" ? 60000 : 0) -
      now.getTime();
    if (ms > 0)
      return [
        Math.floor(ms / 3600000),
        Math.floor(ms / 60000) % 60,
        Math.floor(ms / 1000) % 60,
      ]
        .map((v) => String(v).padStart(2, "0"))
        .join(" : ");
  }
}
function renderDashboard() {
  const { draws, white, special, patterns: p } = stats(),
    latest = allGame().at(-1),
    rows = (poolType === "white" ? white : special).filter((n) => n.eligible),
    sorted = [...rows].sort((a, b) => b.ratio - a.ratio),
    name = state.game === "pb" ? "Powerball" : "Mega Ball";
  const rank = (cold) =>
    '<section class="card ranks ' +
    (cold ? "ice" : "fire") +
    '"><h2>' +
    (cold ? art.Snowflake + "Cold numbers" : art.Flame + "Hot numbers") +
    "</h2><p>" +
    (cold ? "Lowest" : "Highest") +
    " relative frequency</p>" +
    (cold ? sorted.slice().reverse() : sorted)
      .slice(0, 5)
      .map(
        (n) =>
          "<div><b>" +
          n.number +
          '</b><span><i style="width:' +
          (100 * n.count) / Math.max(1, ...rows.map((r) => r.count)) +
          '%"></i></span><strong>' +
          n.count +
          "×</strong></div>",
      )
      .join("") +
    "</section>";
  return `<section class="draw"><canvas id="wave" aria-hidden="true"></canvas><div><div class="drawlabel">${art.CircleCheckBig} Latest drawing <span>${date(latest.date)}</span></div>${balls(latest.white, latest.special)}<div class="drawfoot">${gameName(state.game)} ${latest.multiplier ? " <span>•</span> " + (state.game === "pb" ? "Power Play" : "Megaplier") + " <b>" + latest.multiplier + "×</b>" : ""} <a href="#history">Draw history ${art.History}</a></div></div>
<div class="next"><div class="drawlabel">${art.Clock3} Next drawing</div><strong id="timer" aria-label="Hours minutes seconds">${untilDraw()}</strong><div id="scheduled">${nextDrawing()}</div></div></section>
<div class="section-title"><div><h2>Number frequencies</h2><p>${fmt(draws.length)} drawings ${draws.length ? "· " + date(draws[0].date) + " – " + date(draws.at(-1).date) : ""}</p></div><div class="switch"><button data-pool="white" aria-pressed="${poolType === "white"}">White balls</button><button data-pool="special" aria-pressed="${poolType === "special"}">${name}</button></div></div>
${
  !draws.length
    ? '<div class="card empty">No drawings in this period. Try a different date range or game format.</div>'
    : `<div class="analytics"><section class="card map"><div class="maphead"><h2>${mode === "map" ? "Frequency map" : "Draw counts"}</h2><div class="switch"><button data-view="map" aria-label="Heatmap" aria-pressed="${mode === "map"}">${art.Grid2X2}</button><button data-view="chart" aria-label="Bar chart" aria-pressed="${mode === "chart"}">${art.ChartColumn}</button></div></div>
${mode === "map" ? heatmap(rows) : chart(rows, { expected: true })}<div id="inspect">${mode === "map" ? "Select a number for its count and gap." : "Dashed lines show expected counts."}</div></section>${rank(false)}${rank(true)}</div>
<div class="two-col spaced"><section class="card">${cardHead("Most common pairs", "White balls drawn together", '<a href="#advanced">Statistics</a>')}${bars(p.pairs, 5)}</section><section class="card">${cardHead("Longest absences", "Eligible drawings since last appearance", '<a href="#hot">All numbers</a>')}${bars(
        [...rows]
          .sort((a, b) => b.gap - a.gap)
          .slice(0, 5)
          .map((n) => ({ label: "Ball " + n.number, count: n.gap })),
      )}</section></div>`
}`;
}
function paint() {
  const canvas = $("wave");
  if (!canvas) return;
  let w = canvas.clientWidth,
    h = canvas.clientHeight;
  canvas.width = w * 2;
  canvas.height = h * 2;
  const c = canvas.getContext("2d");
  c.scale(2, 2);
  for (let i = 0; i < 64; i++) {
    let t = i / 63;
    c.beginPath();
    for (let x = 0; x <= w; x += 2) {
      let u = x / w,
        y =
          h *
          (0.5 +
            0.32 * Math.sin(9 * u - 1.2 + t * 2.3) +
            0.14 * Math.sin(14 * u + t * 0.7) +
            0.26 * t);
      c.lineTo(x, y);
    }
    c.strokeStyle = "rgba(181,255,91," + (0.11 + 0.46 * (1 - t)) + ")";
    c.lineWidth = 0.8;
    c.stroke();
  }
}
function bindStudio() {
  clearInterval(tick);
  if (!$("wave")) return;
  paint();
  tick = setInterval(() => {
    if ($("timer")) {
      $("timer").textContent = untilDraw();
      $("scheduled").textContent = nextDrawing();
    }
  }, 1000);
  document.querySelectorAll("[data-pool]").forEach(
    (b) =>
      (b.onclick = () => {
        poolType = b.dataset.pool;
        render();
      }),
  );
  document.querySelectorAll("[data-view]").forEach(
    (b) =>
      (b.onclick = () => {
        mode = b.dataset.view;
        render();
      }),
  );
  document.querySelectorAll(".map .heat").forEach((b) => {
    b.onclick =
      b.onfocus =
      b.onmouseenter =
        () => {
          $("inspect").textContent =
            "Ball " + b.title.replace("; gap ", " · draws since last seen: ");
        };
  });
}
$("toggle").onclick = () => $("navigation").classList.toggle("open");
document.addEventListener("click", (e) => {
  if (e.target.closest("header a")) $("navigation").classList.remove("open");
  if (!e.target.closest("header")) {
    $("navigation").classList.remove("open");
    document.querySelector("header details").open = false;
  }
});
window.addEventListener("resize", paint);

function renderHot() {
  const s = stats(),
    rows = state.special ? s.special : s.white;
  const sorted = [...rows].sort((a, b) => {
    let x = a[state.sort] ?? -1,
      y = b[state.sort] ?? -1;
    return typeof x === "string"
      ? state.direction * x.localeCompare(y)
      : state.direction * (x - y) || a.number - b.number;
  });
  const columns = [
    ["number", "Number"],
    ["count", "Drawn"],
    ["frequency", "Frequency"],
    ["expected", "Expected count"],
    ["ratio", "Obs / exp"],
    ["gap", "Current gap"],
    ["last", "Last seen"],
    ["longest", "Longest gap"],
    ["average", "Average gap"],
    ["recent25", "Last 25 %"],
    ["recent50", "Last 50 %"],
    ["recent100", "Last 100 %"],
    ["recent500", "Last 500 %"],
    ["trend", "Trend"],
    ["z", "z score"],
  ];
  return `<div class="section-stack"><section class="card">${cardHead("Every number, in context", "Blue and red indicate observed fluctuation, not future winning probability.")}<div class="toolbar"><button class="button ${!state.special ? "primary" : ""}" data-ball-type="white">White balls</button><button class="button ${state.special ? "primary" : ""}" data-ball-type="special">${state.game === "pb" ? "Powerballs" : "Mega Balls"}</button></div><div class="two-col"><div>${heatmap(rows)}</div><div>${chart(rows, { expected: true, label: "Number frequency compared with expectation" })}</div></div></section><section class="card">${cardHead("Frequency & recency table", `${s.draws.length} selected draws. Click a column heading to sort.`)}<div class="table-wrap"><table><thead><tr>${columns.map(([key, label]) => `<th><button class="sort-button" data-sort="${key}">${label} ${state.sort === key ? (state.direction < 0 ? "↓" : "↑") : ""}</button></th>`).join("")}</tr></thead><tbody>${sorted.map((n) => `<tr><td><strong>${n.number}</strong></td><td>${n.count}</td><td>${n.frequency.toFixed(2)}%</td><td>${n.expected.toFixed(1)}</td><td class="${n.ratio > 1.15 ? "warm" : n.ratio < 0.85 ? "cool" : ""}">${n.ratio.toFixed(2)}×</td><td>${n.gap}</td><td>${date(n.last)}</td><td>${n.longest}</td><td>${n.average === null ? "—" : n.average.toFixed(1)}</td><td>${n.recent25.toFixed(1)}</td><td>${n.recent50.toFixed(1)}</td><td>${n.recent100.toFixed(1)}</td><td>${n.recent500.toFixed(1)}</td><td>${n.trend >= 0 ? "+" : ""}${n.trend.toFixed(2)}</td><td>${n.z.toFixed(2)}</td></tr>`).join("")}</tbody></table></div><p class="method-text spaced">Expected white-ball appearances sum 5 / pool size for every eligible draw; special-ball appearances sum 1 / pool size. Trend compares the last 25 draws’ observed/expected ratio with the selected period. z scores are descriptive standardizations, without multiple-testing correction. They do not show predictive power. Gaps count eligible drawings without an appearance; longest gaps include censored edges, while averages use completed intervals.</p></section></div>`;
}
function renderAdvanced() {
  const { draws, patterns: p } = stats();
  return `<div class="section-stack"><div class="stats-row"><div class="stat"><div class="stat-top">Average white-ball sum</div><div class="stat-value">${p.averageSum.toFixed(1)}</div><div class="stat-note">Across ${draws.length} actual drawings</div></div><div class="stat"><div class="stat-top">Consecutive-number draws</div><div class="stat-value">${draws.length ? ((p.consecutive / draws.length) * 100).toFixed(1) : 0}%</div><div class="stat-note">${p.consecutive} draws with adjacent numbers</div></div><div class="stat"><div class="stat-top">Repeated white-ball sets</div><div class="stat-value">${p.repeatedSets.length}</div><div class="stat-note">Identical sets in the selected history</div></div><div class="stat"><div class="stat-top">Repeated balls vs prior draw</div><div class="stat-value">${p.repeat}</div><div class="stat-note">Transitions within the same matrix</div></div></div><div class="two-col"><section class="card">${cardHead("Most common pairs", "Each count is an actual historical co-occurrence.")}${bars(p.pairs, 10)}</section><section class="card">${cardHead("Most common triplets", "All ten three-ball subsets are counted per drawing.")}${bars(p.triplets, 10)}</section><section class="card">${cardHead("White-ball sum distribution", "Bins span 20 sum units; labels show the lower bound.")}${chart(p.sums, { label: "Distribution of sum of five white balls" })}</section><section class="card">${cardHead("Odd / even distribution", "Labels show the number of odd white balls (out of five).")}${chart(
    [...p.odd].sort((a, b) => +a.label - +b.label),
    { label: "Odd white ball distribution" },
  )}</section><section class="card">${cardHead("Number spread", "Largest minus smallest white ball; bins span ten units.")}${chart(p.spreads, { label: "White ball spread distribution" })}</section><section class="card">${cardHead("Frequency by decade", "Counts of individual white-ball appearances.")}${bars(p.decades)}</section><section class="card">${cardHead("Last-digit frequency", "Last digits of observed white balls.")}${chart(
    [...p.digits].sort((a, b) => +a.label - +b.label),
    { label: "Last digit frequency" },
  )}</section><section class="card">${cardHead("Draws by year", "Selected records; incomplete years are not normalized.")}${chart(p.years, { label: "Drawings included by year" })}</section><section class="card">${cardHead("White + special-ball co-occurrences", "White ball first, special ball second.")}${bars(p.specialPairs, 10)}</section><section class="card">${cardHead("Repeated white-ball combinations", "Observed sets that occurred more than once.")}${p.repeatedSets.length ? bars(p.repeatedSets, 10) : '<div class="empty">No repeated five-ball sets in this selection.</div>'}</section></div><div class="notice">These patterns describe the selected history. They do not establish a predictive advantage. Mixed formats have different sum, spread, and pairing opportunities.</div></div>`;
}
const strategyDescriptions = {
  random:
    "Uniform selection without replacement using cryptographically secure browser randomness. Every valid ticket has equal jackpot probability.",
  hot: "White and special balls are weighted by observed / expected appearances + 0.25. Smoothing keeps unseen numbers eligible.",
  cold: "Weights use 1 / (observed / expected + 0.25), emphasizing historically infrequent numbers.",
  mix: "Weights average hot and cold scores, retaining numbers throughout the frequency range.",
  recent:
    "Uses observed / expected appearances in the latest selected 25, 50, or 100 draws, plus 0.25 smoothing.",
  long: "Uses the selected historical period and historical pool sizes: observed / expected + 0.25. Select 5, 10, or 20 years above.",
  balanced:
    "Uniform random tickets, retained only when odd/even, low/high, sum, and spread constraints pass. The midpoint is half the current white-ball pool.",
  pairing:
    "Seeds a ticket with one of the 30 most common eligible historical pairs, weighted by its actual co-occurrence count.",
  custom:
    "Enter optional number:weight values. Unspecified numbers have weight 1; zero excludes a number from weighted selection.",
  ensemble:
    "Adds hot, cold, and recent weight scores using the blend values below. It does not improve the odds of a valid ticket.",
};
function ticketMarkup(t, i, { saved = false } = {}) {
  return `<article class="ticket"><div class="ticket-top"><strong>${saved ? esc(t.name || "My combination") : `Combination ${String(i + 1).padStart(2, "0")}`}${t.favorite ? ' <span class="favorite">★</span>' : ""}</strong><div class="ticket-actions">${saved ? `<button class="button subtle" data-favorite="${esc(t.id)}" aria-label="Toggle favorite">${t.favorite ? "★" : "☆"}</button><button class="button subtle" data-delete="${esc(t.id)}">Delete</button>` : `<button class="button subtle" data-save="${i}">Save</button>`}<button class="button subtle" data-copy="${saved ? "saved:" : ""}${i}">Copy</button></div></div>${balls(t.white, t.special)}<p class="ticket-frequencies">${saved ? gameName(t.game) + " · " : ""}${esc(STRATEGIES[t.strategy] || "Manual entry")}${t.frequencies ? ` · Selected-period frequencies: ${t.white.map((n, j) => n + ": " + t.frequencies[j].toFixed(1) + "%").join(" / ")}` : ""}${t.duplicate ? " · Duplicate combination" : ""}</p><div class="ticket-meta"><span>SUM <b>${t.sum ?? t.white.reduce((a, b) => a + b, 0)}</b></span><span>ODD / EVEN <b>${t.white.filter((n) => n % 2).length} / ${t.white.filter((n) => !(n % 2)).length}</b></span><span>LOW / HIGH <b>${t.white.filter((n) => n <= Math.floor(current(t.game).white / 2)).length} / ${t.white.filter((n) => n > Math.floor(current(t.game).white / 2)).length}</b></span><span>SPREAD <b>${t.white[4] - t.white[0]}</b></span></div>${saved ? `<div class="detail-box">${savedCheck(t)}</div>` : ""}</article>`;
}
function savedCheck(t) {
  const d = allGame().filter((d) => d.game === t.game);
  const latest = d.at(-1);
  if (!latest) return "Select this ticket’s game to check the latest drawing.";
  const m = match(t, latest);
  let best = { white: -1, special: false },
    bestDate = null;
  for (const draw of d) {
    if (
      t.white.some(
        (n) => n > RULES[t.game].findLast((r) => r.start <= draw.date).white,
      ) ||
      t.special > RULES[t.game].findLast((r) => r.start <= draw.date).special
    )
      continue;
    const result = match(t, draw);
    if (
      result.white > best.white ||
      (result.white === best.white && result.special && !best.special)
    ) {
      best = result;
      bestDate = draw.date;
    }
  }
  return `Latest (${date(latest.date)}): <strong>${m.white} white ${m.special ? "+ special ball" : "· no special ball"}</strong><br>Best historical match: ${best.white} white ${best.special ? "+ special ball" : ""} · ${date(bestDate)}<br>Prize estimate unavailable; saved combinations are not official lottery entries.`;
}
function renderGenerator() {
  return `<div class="generator-layout"><section class="card">${cardHead("Build your combination", `Current ${gameName(state.game)} matrix: 5 / ${current(state.game).white} + 1 / ${current(state.game).special}`)}<form id="generator-form" class="form-stack"><label>Generation strategy<select id="strategy">${Object.entries(
    STRATEGIES,
  )
    .map(([id, label]) => `<option value="${id}">${label}</option>`)
    .join(
      "",
    )}</select></label><div class="strategy-info" id="strategy-info">${strategyDescriptions.random}</div><div class="form-row"><label>Number of tickets<select id="ticket-count">${[1, 5, 10, 20, 50, 100].map((n) => `<option value="${n}" ${n === 5 ? "selected" : ""}>${n} tickets</option>`).join("")}</select></label><label>Recent window<select id="trend-window"><option value="25">25 draws</option><option value="50">50 draws</option><option value="100">100 draws</option></select></label></div><label class="inline-check"><input type="checkbox" id="unique" checked> Duplicate-free batch</label><details><summary>Favorite & excluded numbers</summary><div class="form-stack"><label>Lock white balls (comma separated)<input id="locked" placeholder="e.g. 7, 21" inputmode="numeric"></label><label>Exclude white balls<input id="excluded" placeholder="e.g. 1, 13" inputmode="numeric"></label><label>Lock special ball<input id="special-locked" type="number" min="1" max="${current(state.game).special}" placeholder="Optional"></label><label>Exclude special balls<input id="special-excluded" placeholder="e.g. 2, 8" inputmode="numeric"></label></div></details><details><summary>Balanced strategy constraints</summary><div class="form-stack"><div class="form-row"><label>Min sum<input id="min-sum" type="number" value="80"></label><label>Max sum<input id="max-sum" type="number" value="250"></label></div><div class="form-row"><label>Min odd balls<input id="min-odd" type="number" value="2" min="0" max="5"></label><label>Max odd balls<input id="max-odd" type="number" value="3" min="0" max="5"></label></div><div class="form-row"><label>Min low balls<input id="min-low" type="number" value="2" min="0" max="5"></label><label>Max low balls<input id="max-low" type="number" value="3" min="0" max="5"></label></div><div class="form-row"><label>Min spread<input id="min-spread" type="number" value="20"></label><label>Max spread<input id="max-spread" type="number" value="68"></label></div></div></details><details><summary>Custom weights & ensemble</summary><div class="form-stack"><label>White-ball weights (number:weight)<input id="custom-weights" placeholder="7:3, 21:2, 13:0"></label><label>Special-ball weights<input id="special-weights" placeholder="4:2, 8:0"></label><div class="form-row"><label>Hot blend weight<input id="blend-hot" type="number" min="0" value="1"></label><label>Cold blend weight<input id="blend-cold" type="number" min="0" value="1"></label></div><label>Recent blend weight<input id="blend-recent" type="number" min="0" value="1"></label></div></details><button type="submit" class="button primary" id="generate-submit">Generate numbers</button><p class="method-text">Weights change your selection preferences. They do not increase a valid ticket’s winning probability.</p></form></section><section class="card">${cardHead("Your generated tickets", "Explore, save, or export your combinations.", '<span class="tag">CURRENT MATRIX</span>')}<div class="toolbar"><button class="button subtle" id="generate-again">Generate again</button><button class="button subtle" id="export-tickets">Export CSV</button><button class="button subtle" id="print-tickets">Print</button></div><div id="generated-tickets">${state.generated.length ? renderTicketList() : '<div class="empty"><div style="font-size:42px;color:var(--accent);margin-bottom:15px">✦</div><h3>Your next set starts here.</h3><p>Choose a strategy, then generate your tickets.<br>All selections stay within the current game’s ranges.</p></div>'}</div></section></div>`;
}
function renderTicketList() {
  return `<div class="ticket-list">${state.generated
    .filter((t) => t.game === state.game)
    .map((t, i) => ticketMarkup(t, state.generated.indexOf(t)))
    .join("")}</div>`;
}
function renderExplore() {
  const { white, patterns: p, draws } = stats();
  const hot = [...white].sort((a, b) => b.ratio - a.ratio),
    cold = [...white]
      .filter((n) => n.eligible)
      .sort((a, b) => a.ratio - b.ratio),
    rising = [...white].sort((a, b) => b.trend - a.trend),
    gaps = [...white].sort((a, b) => b.gap - a.gap),
    near = [...white]
      .filter((n) => n.eligible)
      .sort((a, b) => Math.abs(a.ratio - 1) - Math.abs(b.ratio - 1));
  return `<div class="section-stack"><div class="notice">Explore historical characteristics, not predictions. Rankings are recalculated from ${draws.length} selected draws.</div><div class="three-col"><section class="card">${cardHead("Historically frequent", "Ranked by observed / expected appearances.")}${ranking(hot, "hot", 10)}</section><section class="card">${cardHead("Historically infrequent", "Ranked by lowest observed / expected ratio.")}${ranking(cold, "cold", 10)}</section><section class="card">${cardHead("Recent risers", "Latest 25 draws’ ratio minus the period’s ratio.")}${ranking(rising, "hot", 10)}</section><section class="card">${cardHead("Longest current absence", "Drawings since last appearance; not “due” to win.")}${ranking(gaps, "cold", 10)}</section><section class="card">${cardHead("Near historical expectation", "Smallest absolute distance from an observed/expected ratio of 1.")}${ranking(near, "hot", 10)}</section><section class="card">${cardHead("Frequent pairings", "Actual co-occurrences, with no inferred relationships.")}${bars(p.pairs, 10)}<div class="spaced"><a class="button primary" href="#generator">Explore with the generator</a></div></section></div></div>`;
}
function historyFiltered() {
  const nums = state.historySearch
    .trim()
    .split(/[\s,]+/)
    .filter(Boolean)
    .map(Number);
  return selected()
    .filter(
      (d) =>
        (!state.historyDate || d.date === state.historyDate) &&
        (!state.historyYear || d.date.startsWith(state.historyYear)) &&
        nums.every((n) => d.white.includes(n)),
    )
    .reverse();
}
function renderHistory() {
  const data = historyFiltered(),
    per = 50,
    pages = Math.max(1, Math.ceil(data.length / per));
  state.historyPage = Math.min(state.historyPage, pages - 1);
  return `<section class="card">${cardHead("The drawing archive", "Search actual verified results. Number searches match white balls only.", `<button class="button subtle" id="export-history">Export CSV</button>`)}<div class="search-row"><input id="history-search" aria-label="Search white balls" placeholder="Find a number, pair, or triplet · e.g. 7, 21" value="${esc(state.historySearch)}"><input id="history-date" type="date" aria-label="Drawing date" value="${esc(state.historyDate)}"><select id="history-year" aria-label="Year"><option value="">All years</option>${[
    ...new Set(allGame().map((d) => d.date.slice(0, 4))),
  ]
    .reverse()
    .map(
      (y) =>
        `<option ${state.historyYear === y ? "selected" : ""}>${y}</option>`,
    )
    .join(
      "",
    )}</select></div><p class="page-badge">${fmt(data.length)} matching draws · page ${state.historyPage + 1} of ${pages} · global filters apply</p><div class="table-wrap"><table><thead><tr><th>Drawing date</th><th>Winning numbers</th><th>Multiplier</th><th>Matrix</th><th>Source</th><th></th></tr></thead><tbody>${data
    .slice(state.historyPage * per, (state.historyPage + 1) * per)
    .map(
      (d) =>
        `<tr><td>${date(d.date)}</td><td>${balls(d.white, d.special, true)}</td><td>${d.multiplier ? d.multiplier + "×" : "—"}</td><td>5 / ${RULES[state.game].findLast((r) => r.start <= d.date).white} + 1 / ${RULES[state.game].findLast((r) => r.start <= d.date).special}</td><td><a href="${esc(d.source)}" target="_blank" rel="noopener noreferrer">${d.source.includes("colorado") ? "Colorado" : "Texas"}</a></td><td><button class="link-button" data-detail="${d.date}">Details</button></td></tr>`,
    )
    .join(
      "",
    )}</tbody></table>${!data.length ? '<div class="empty">No drawings match these filters. Try a wider period or another game format.</div>' : ""}</div><div class="toolbar spaced"><button class="button subtle" id="prev-page" ${state.historyPage === 0 ? "disabled" : ""}>Previous</button><button class="button subtle" id="next-page" ${state.historyPage === pages - 1 ? "disabled" : ""}>Next</button></div><div id="draw-detail">${state.selectedDraw ? renderDetail() : ""}</div></section>`;
}
function renderDetail() {
  const d = allGame().find((d) => d.date === state.selectedDraw);
  if (!d) return "";
  const prior = allGame().filter(
    (x) => x.date < d.date && x.version === d.version,
  );
  const f = frequencies(prior, state.game);
  return `<div class="detail-box"><h3>${date(d.date)} · ${gameName(d.game)}</h3><div class="spaced">${balls(d.white, d.special)}</div><p class="spaced">Prior drawings in this matrix: ${prior.length}. White-ball appearances before this drawing: ${d.white.map((n) => `${n}: ${f[n - 1]?.count || 0}`).join(" · ")}.</p><p>Sum: ${d.white.reduce((a, b) => a + b, 0)} · Spread: ${d.white[4] - d.white[0]} · Jackpot / winner details: not included in this dataset.</p><p>Source verified at ${esc(d.verifiedAt)} · Historical matrix effective ${date(d.version)}.</p></div>`;
}
function renderSaved() {
  const rows = state.saved
    .filter((t) => t.game === state.game)
    .sort((a, b) => Number(b.favorite) - Number(a.favorite));
  return `<div class="section-stack"><section class="card">${cardHead("Keep your favorite combinations", "Saved locally in this browser. A saved combination is not a lottery entry.", `<span class="tag">${rows.length} SAVED</span>`)}<div class="toolbar"><button class="button subtle" id="export-saved">Export saved CSV</button><button class="button subtle" id="print-tickets">Print</button></div><form id="manual-form" class="form-stack"><div class="form-row"><label>Ticket name<input id="ticket-name" placeholder="My favorite numbers" maxlength="60"></label><label>Five white balls + special ball<input id="manual-numbers" placeholder="7, 21, 34, 42, 56 + 9" required></label></div><button class="button primary" style="align-self:flex-start">+ Save manual combination</button></form></section><section class="card">${cardHead("Saved tickets & result checks", "Compared with the latest published results and compatible historical matrices.")}<div class="ticket-list">${rows.map((t) => ticketMarkup(t, state.saved.indexOf(t), { saved: true })).join("") || '<div class="empty">No saved tickets for this game yet.<br>Generate a set or enter your own combination above.</div>'}</div></section></div>`;
}
function renderSettings() {
  const c = coverage(allGame(), state.game),
    p = state.provenance,
    tx = p.sources.find(
      (s) => s.game === state.game && s.name === "Texas Lottery",
    );
  return `<div class="section-stack"><div class="two-col"><section class="card">${cardHead("Data coverage", `Requested history: October 2006 to the present. ${gameName(state.game)}.`, '<span class="tag verified">VERIFIED SNAPSHOT</span>')}<div class="stat-value">${fmt(c.total)} <small>official drawings</small></div><div class="coverage-track"><div style="width:${(c.total / (c.total + c.missing.length)) * 100}%"></div></div><p class="method-text">${date(c.first)} – ${date(c.last)}<br>${c.missing.length} expected dates currently missing.<br>Last retrieval: ${new Date(p.updatedAt).toLocaleString("en-US", { timeZone: "America/New_York" })} ET.</p>${c.missing.length ? `<details class="spaced"><summary>Missing dates</summary><p class="method-text">${c.missing.map(date).join(" · ")}</p></details>` : ""}<p class="method-text spaced">Scheduled dates are checked against the game’s drawing weekdays. Results from today are treated as missing only after 11:30 PM ET. Delayed or rescheduled drawings require checking with the operator.</p></section><section class="card">${cardHead("Official sources", "No simulated or fabricated historical drawings.")}<div class="source-list"><div class="source-item"><a href="${esc(tx?.url)}" target="_blank" rel="noopener noreferrer">Texas Lottery CSV</a><br>Powerball: February 3, 2010 onward.<br>Mega Millions: December 5, 2003 onward.<br><b>Dataset validated against historical matrices</b></div><div class="source-item"><a href="https://www.coloradolottery.com/en/games/powerball/drawings/2006-10/" target="_blank" rel="noopener noreferrer">Colorado Lottery archive</a><br>Fills Powerball’s October 2006 – January 2010 history.<br><b>Monthly official archive pages retrieved</b></div></div></section></div><section class="card">${cardHead("A small app, transparent methods", "The data and mathematics behind the dashboard.")}<div class="method-text"><p><strong>Snapshot updates.</strong> This simple app ships a verified data snapshot. Reload fetches the latest published files; it does not fetch new drawings directly from lottery operators. The included <code>npm run data:refresh</code> script updates the official files before republishing. Source retrieval timestamps and SHA-256 hashes are stored in the downloadable provenance file. Automatic background sync is not enabled.</p><p><strong>Historical rules.</strong> Each drawing uses the number matrix effective on its date. Expected white-ball appearances are the sum of 5 / white-pool size; expected special-ball appearances are the sum of 1 / special-pool size. Numbers outside a historical pool receive no exposure for that drawing. Hot and cold rankings use observed / expected appearances so format changes are explicit. Choose “Current format” for the clearest comparison.</p><p><strong>Generation.</strong> Pure Random uses the browser’s cryptographically secure randomness with rejection sampling to avoid modulo bias, then selects white balls without replacement. Weighted strategies are sampling preferences applied to real historical frequencies. Constraints can make some batches impossible; the app reports that instead of silently relaxing them.</p><p><strong>Statistical interpretation.</strong> Drawings are independent in a fair lottery. Hot, cold, and overdue numbers have no greater chance in the next drawing. Every valid combination has the same jackpot probability. z scores are uncorrected descriptive deviations, not prediction scores.</p><p><strong>Unavailable values.</strong> No current jackpot feed, prize estimates, winner claims, or backtest profit claims are included. The post-April 2025 Mega Millions multiplier is assigned to purchased plays, so there is no drawing-wide multiplier for those records.</p><p><strong>Saved tickets.</strong> Tickets are stored only in this browser’s local storage. Export them for a backup. Clearing browser storage removes them. They are not purchased tickets or official entries.</p><p><a href="data/provenance.json" download>Download source provenance</a> · <a href="https://www.powerball.com" target="_blank" rel="noopener noreferrer">Powerball official site</a> · <a href="https://www.megamillions.com" target="_blank" rel="noopener noreferrer">Mega Millions official site</a></p></div><div class="table-wrap"><table><thead><tr><th>First drawing in version</th><th>White pool</th><th>Special pool</th></tr></thead><tbody>${RULES[state.game].map((r) => `<tr><td>${date(r.start)}${r.start === "2006-10-01" ? " (coverage start)" : ""}</td><td>5 of ${r.white}</td><td>1 of ${r.special}</td></tr>`).join("")}</tbody></table></div></section></div>`;
}
function render() {
  if (!state.draws.length) return;
  state.route = nav.some((n) => n[0] === location.hash.slice(1))
    ? location.hash.slice(1)
    : "dashboard";
  const route = nav.find((n) => n[0] === state.route);
  $("page-title").textContent =
    state.route === "dashboard" ? "Dashboard" : route[2];
  document.body.dataset.game = state.game;
  document.body.dataset.route = state.route;
  document
    .querySelectorAll("header a")
    .forEach((a) => a.classList.toggle("active", a.hash === "#" + state.route));
  document.querySelector("header details").open = false;
  $("navigation").classList.remove("open");
  document.querySelectorAll("[data-game]").forEach((b) => {
    b.classList.toggle("active", b.dataset.game === state.game);
    b.setAttribute("aria-pressed", String(b.dataset.game === state.game));
  });
  $("period").value = state.period;
  $("format").innerHTML =
    `<option value="current">Current format</option><option value="all">All formats · normalized</option>${RULES[state.game].map((r) => `<option value="${r.start}">${r.start.slice(0, 4)} · 5/${r.white} + 1/${r.special}</option>`).join("")}`;
  $("format").value = state.format;
  $("custom-dates").hidden = state.period !== "custom";
  const renders = {
    dashboard: renderDashboard,
    hot: renderHot,
    advanced: renderAdvanced,
    generator: renderGenerator,
    explore: renderExplore,
    history: renderHistory,
    saved: renderSaved,
    settings: renderSettings,
  };
  $("content").innerHTML = renders[state.route]();
  bindPage();
  bindStudio();
  try {
    localStorage.setItem(
      "lottery-pro-preferences",
      JSON.stringify({ game: state.game, period: state.period }),
    );
  } catch {}
}
function nums(value) {
  if (!value.trim()) return [];
  const n = value
    .trim()
    .split(/[\s,]+/)
    .map(Number);
  if (n.some((x) => !Number.isInteger(x)))
    throw new Error("Numbers must be whole numbers separated by commas.");
  return n;
}
function parseWeights(value, max) {
  if (!value.trim()) return {};
  const result = {};
  for (const pair of value.split(",")) {
    const parts = pair.trim().split(":");
    if (parts.length !== 2)
      throw new Error("Use number:weight pairs, such as 7:3, 21:2");
    const [n, w] = parts.map(Number);
    if (
      !Number.isInteger(n) ||
      n < 1 ||
      n > max ||
      !Number.isFinite(w) ||
      w < 0
    )
      throw new Error(
        "Custom weights must use valid numbers and nonnegative values.",
      );
    result[n] = w;
  }
  return result;
}
function runGenerate() {
  try {
    const strategy = $("strategy").value;
    if (strategy !== "random" && strategy !== "balanced" && !selected().length)
      throw new Error(
        "No historical data in this selection. Widen your filters or choose Pure Random.",
      );
    const button = $("generate-submit");
    button.disabled = true;
    const config = {
      strategy,
      count: +$("ticket-count").value,
      trendWindow: +$("trend-window").value,
      unique: $("unique").checked,
      locked: nums($("locked").value),
      excluded: nums($("excluded").value),
      specialLocked: $("special-locked").value
        ? +$("special-locked").value
        : null,
      specialExcluded: nums($("special-excluded").value),
      weights: parseWeights(
        $("custom-weights").value,
        current(state.game).white,
      ),
      specialWeights: parseWeights(
        $("special-weights").value,
        current(state.game).special,
      ),
      minSum: +$("min-sum").value,
      maxSum: +$("max-sum").value,
      minOdd: +$("min-odd").value,
      maxOdd: +$("max-odd").value,
      minLow: +$("min-low").value,
      maxLow: +$("max-low").value,
      minSpread: +$("min-spread").value,
      maxSpread: +$("max-spread").value,
      ensemble: {
        hot: +$("blend-hot").value,
        cold: +$("blend-cold").value,
        recent: +$("blend-recent").value,
      },
    };
    setTimeout(() => {
      try {
        state.generated = generate(selected(), state.game, config);
        $("generated-tickets").innerHTML = renderTicketList();
        notify("");
        toast(`${state.generated.length} combinations generated`);
        bindTicketActions();
        if (innerWidth < 800)
          $("generated-tickets").scrollIntoView({ behavior: "smooth" });
      } catch (error) {
        notify(error.message, true);
      } finally {
        button.disabled = false;
      }
    }, 20);
  } catch (error) {
    notify(error.message, true);
  }
}
function download(name, content, type = "text/csv") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([content], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
function exportTickets(tickets) {
  if (!tickets.length) {
    toast("No tickets to export yet.");
    return;
  }
  download(
    "lottery-tickets.csv",
    "game,n1,n2,n3,n4,n5,special,strategy,name\n" +
      tickets
        .map((t) =>
          [
            gameName(t.game),
            ...t.white,
            t.special,
            STRATEGIES[t.strategy] || "Manual",
            `"${(t.name || "").replaceAll('"', '""').replace(/^[=+@-]/, "'")}"`,
          ].join(","),
        )
        .join("\n"),
  );
}
function storeTicket(ticket, name) {
  const existing = state.saved.find(
    (t) =>
      t.game === ticket.game &&
      t.white.join(",") === ticket.white.join(",") &&
      t.special === ticket.special,
  );
  if (existing) {
    toast("This combination is already saved.");
    return;
  }
  state.saved.push({
    ...ticket,
    id: crypto.randomUUID(),
    name: name || `${gameName(ticket.game)} pick ${state.saved.length + 1}`,
    favorite: false,
  });
  saveStorage();
  toast("Ticket saved in this browser.");
}
function bindTicketActions() {
  document
    .querySelectorAll("[data-save]")
    .forEach(
      (b) => (b.onclick = () => storeTicket(state.generated[+b.dataset.save])),
    );
  document.querySelectorAll("[data-copy]").forEach(
    (b) =>
      (b.onclick = async () => {
        const key = b.dataset.copy,
          t = key.startsWith("saved:")
            ? state.saved[+key.slice(6)]
            : state.generated[+key];
        try {
          await navigator.clipboard.writeText(
            `${gameName(t.game)}: ${t.white.join(" ")} + ${t.special}`,
          );
          toast("Numbers copied.");
        } catch {
          toast("Clipboard unavailable. Use CSV export instead.");
        }
      }),
  );
  document.querySelectorAll("[data-favorite]").forEach(
    (b) =>
      (b.onclick = () => {
        const ticket = state.saved.find((t) => t.id === b.dataset.favorite);
        ticket.favorite = !ticket.favorite;
        saveStorage();
        render();
      }),
  );
  document.querySelectorAll("[data-delete]").forEach(
    (b) =>
      (b.onclick = () => {
        state.saved = state.saved.filter((t) => t.id !== b.dataset.delete);
        saveStorage();
        render();
        toast("Ticket removed.");
      }),
  );
}
function bindPage() {
  bindTicketActions();
  if ($("generator-form")) {
    $("generator-form").onsubmit = (e) => {
      e.preventDefault();
      runGenerate();
    };
    $("generate-again").onclick = runGenerate;
    $("strategy").onchange = () => {
      $("strategy-info").textContent =
        strategyDescriptions[$("strategy").value];
    };
    $("export-tickets").onclick = () => exportTickets(state.generated);
    $("print-tickets").onclick = () => window.print();
  }
  if ($("manual-form")) {
    $("manual-form").onsubmit = (e) => {
      e.preventDefault();
      try {
        const split = $("manual-numbers").value.split("+");
        if (split.length !== 2)
          throw new Error(
            "Enter five white balls, then + and the special ball.",
          );
        const white = nums(split[0]).sort((a, b) => a - b),
          special = +split[1];
        const rule = current(state.game);
        if (
          white.length !== 5 ||
          new Set(white).size !== 5 ||
          white.some((n) => n < 1 || n > rule.white) ||
          !Number.isInteger(special) ||
          special < 1 ||
          special > rule.special
        )
          throw new Error(
            `Use five unique white balls from 1–${rule.white} and one special ball from 1–${rule.special}.`,
          );
        storeTicket(
          {
            game: state.game,
            white,
            special,
            strategy: "manual",
            createdAt: new Date().toISOString(),
          },
          $("ticket-name").value.trim(),
        );
        notify("");
        render();
      } catch (error) {
        notify(error.message, true);
      }
    };
    $("export-saved").onclick = () =>
      exportTickets(state.saved.filter((t) => t.game === state.game));
    $("print-tickets").onclick = () => window.print();
  }
  document.querySelectorAll("[data-ball-type]").forEach(
    (b) =>
      (b.onclick = () => {
        state.special = b.dataset.ballType === "special";
        render();
      }),
  );
  document.querySelectorAll("[data-sort]").forEach(
    (b) =>
      (b.onclick = () => {
        state.direction = state.sort === b.dataset.sort ? -state.direction : -1;
        state.sort = b.dataset.sort;
        render();
      }),
  );
  if ($("history-search")) {
    let timer;
    $("history-search").oninput = (e) => {
      const val = e.target.value;
      clearTimeout(timer);
      timer = setTimeout(() => {
        state.historySearch = val;
        state.historyPage = 0;
        render();
        $("history-search").focus();
        $("history-search").setSelectionRange(val.length, val.length);
      }, 350);
    };
    $("history-date").onchange = (e) => {
      state.historyDate = e.target.value;
      state.historyPage = 0;
      render();
    };
    $("history-year").onchange = (e) => {
      state.historyYear = e.target.value;
      state.historyPage = 0;
      render();
    };
    $("export-history").onclick = () =>
      download("lottery-draw-history.csv", csv(historyFiltered()));
    $("prev-page").onclick = () => {
      state.historyPage--;
      render();
    };
    $("next-page").onclick = () => {
      state.historyPage++;
      render();
    };
    document.querySelectorAll("[data-detail]").forEach(
      (b) =>
        (b.onclick = () => {
          state.selectedDraw = b.dataset.detail;
          $("draw-detail").innerHTML = renderDetail();
          $("draw-detail").scrollIntoView({
            behavior: "smooth",
            block: "nearest",
          });
        }),
    );
  }
}
async function loadData() {
  state.busy = true;
  $("reload").disabled = true;
  try {
    const get = async (path) => {
      const r = await fetch(path, { cache: "no-store" });
      if (!r.ok) throw new Error(`Could not load ${path}.`);
      return r;
    };
    const [pb, mm, early, provenance] = await Promise.all([
      get("data/powerball.csv").then((r) => r.text()),
      get("data/megamillions.csv").then((r) => r.text()),
      get("data/early-powerball.json").then((r) => r.json()),
      get("data/provenance.json").then((r) => r.json()),
    ]);
    state.provenance = provenance;
    state.draws = deduplicate([
      ...parseCSV(
        pb,
        "pb",
        provenance.sources.find(
          (s) => s.name === "Texas Lottery" && s.game === "pb",
        ).retrievedAt,
      ),
      ...parseCSV(
        mm,
        "mm",
        provenance.sources.find(
          (s) => s.name === "Texas Lottery" && s.game === "mm",
        ).retrievedAt,
      ),
      ...early.map((d) => validate({ ...d, game: "pb" })),
    ]);
    render();
    const age = (Date.now() - new Date(provenance.updatedAt)) / 86400000;
    if (age > 3)
      notify(
        `This published snapshot was retrieved ${Math.floor(age)} days ago. View Data & Settings for update instructions.`,
      );
  } catch (error) {
    notify(error.message, true);
    if (!state.draws.length)
      $("content").innerHTML =
        '<div class="empty">Data could not be loaded. Reload to try again.<br>Use the local web server or the published app, rather than opening index.html directly.</div>';
  } finally {
    state.busy = false;
    $("reload").disabled = false;
  }
}
document.querySelectorAll("[data-game]").forEach(
  (b) =>
    (b.onclick = () => {
      if (state.game === b.dataset.game) return;
      state.game = b.dataset.game;
      state.generated = [];
      state.format = "current";
      state.selectedDraw = null;
      state.historyPage = 0;
      state.special = false;
      notify("");
      render();
    }),
);
$("period").onchange = (e) => {
  state.period = e.target.value;
  state.historyPage = 0;
  render();
};
$("format").onchange = (e) => {
  state.format = e.target.value;
  state.historyPage = 0;
  render();
};
for (const key of ["from", "to"])
  $(key).onchange = (e) => {
    state[key] = e.target.value;
    if (state.from && state.to && state.from > state.to) {
      notify("The start date must be before the end date.", true);
      return;
    }
    notify("");
    render();
  };
$("quick-generate").onclick = () => {
  location.hash = "generator";
};
$("reload").onclick = async () => {
  notify("");
  await loadData();
  if (state.draws.length) toast("Published drawing files reloaded.");
};
window.addEventListener("hashchange", () => {
  notify("");
  render();
  window.scrollTo(0, 0);
});
await loadData();
if ("serviceWorker" in navigator && location.protocol !== "file:")
  navigator.serviceWorker.register("sw.js").catch(() => {});
