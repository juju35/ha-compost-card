import assert from "node:assert/strict";
import { test } from "node:test";
import { makeHass, midnight, st } from "./hass.mjs";
import { fakeNode, load } from "./load.mjs";

const NOW = new Date(2026, 11, 20, 15, 30).getTime();
const cp = load({ now: NOW });
const { cards } = cp;
const json = (v) => JSON.parse(JSON.stringify(v));
const settle = () => new Promise((r) => setTimeout(r, 0));

// A card whose shadow root answers every selector with nodes recording their click listeners; the temperature's history
// fetched (callWS) before the test reads it.
const make = async (tag, config, hass = makeHass({ now: NOW })) => {
  const card = new cards[tag]();
  card.attachShadow();
  const nodes = {};
  // No <ha-card> yet at each draw: the whole card is written, for the tests to read.
  card.shadowRoot.querySelector = (s) => (s === "ha-card" ? null : (nodes[s] ||= fakeNode()));
  card.setConfig({ type: `custom:${tag}`, ...config });
  card.hass = hass;
  await settle();
  await settle();
  return card;
};
const GARDEN = { area: "garden", outside: "sensor.outdoor_temperature" };

test("both cards are registered, with their editors and a picker entry", () => {
  for (const tag of ["compost-card", "compost-mini-card"]) {
    assert.ok(cp.customElements.get(tag), tag);
    assert.ok(cp.customElements.get(`${tag}-editor`), `${tag}-editor`);
  }
  assert.deepEqual(json(cp.window.customCards.map((c) => c.type)), ["compost-card", "compost-mini-card"]);
});

test("the phase: hot from 45 °C, warming up before, cooling after, then curing", () => {
  assert.equal(cp.cpPhase({ core: 58 }), "hot");
  assert.equal(cp.cpPhase({ core: 30, rows: [{ mean: 20 }, { mean: 30 }] }), "warmup");
  assert.equal(cp.cpPhase({ core: 38, rows: [{ mean: 60 }, { mean: 40 }], outside: 8, age: 40 }), "cooling");
  assert.equal(cp.cpPhase({ core: 12, rows: [{ mean: 60 }], outside: 9, age: 40 }), "curing", "near the air outside");
  assert.equal(cp.cpPhase({ core: 30, rows: [{ mean: 60 }], age: 80, duration: 120 }), "curing", "past 60 % of its time");
  assert.equal(cp.cpPhase({ core: null }), null);
});

test("the maturity marker: the phase's segment, and how far into it the heap's age goes", () => {
  assert.equal(cp.cpMarker("warmup", 0, 120), 0);
  assert.equal(cp.cpMarker("hot", null, 120), 15 + 35 / 2, "no start: the middle of its segment");
  assert.equal(cp.cpMarker("curing", 120, 120), 100);
  assert.ok(cp.cpMarker("hot", 30, 120) > 15 && cp.cpMarker("hot", 30, 120) < 50);
});

test("dates: a date in YAML, a date-only input_datetime, a timestamp sensor, calendar days", () => {
  const h = makeHass({ now: NOW });
  assert.equal(cp.cpTime(h, "2026-12-01"), new Date(2026, 11, 1).getTime());
  assert.equal(cp.cpTime(h, "input_datetime.compost_started"), midnight(NOW, -17));
  h.states["sensor.turned"] = st("sensor.turned", "2026-12-18T09:00:00+00:00", { device_class: "timestamp" });
  assert.equal(cp.cpTime(h, "sensor.turned"), Date.parse("2026-12-18T09:00:00+00:00"));
  h.states["sensor.gone"] = st("sensor.gone", "unavailable");
  assert.equal(cp.cpTime(h, "sensor.gone"), null);
  assert.equal(cp.cpDays(midnight(NOW, -6) + 20 * 3.6e6, NOW), 6, "whatever the hour");
});

test("discovery: the sensors of the area, the probe first; by name without an area; the picker's config", () => {
  const h = makeHass({ now: NOW });
  const found = cp.cpDiscover(h, { area: "garden" });
  assert.equal(found.temperature, "sensor.compost_core_temperature");
  assert.equal(found.moisture, "sensor.compost_moisture");
  assert.equal(found.last_turned, "input_datetime.compost_last_turned");
  assert.equal(found.started, "input_datetime.compost_started");
  assert.equal(cp.cpDiscover(h, { area: "garden", moisture: "sensor.other" }).moisture, "sensor.other", "the config wins");
  assert.equal(cp.cpDiscover(h, {}).temperature, "sensor.compost_core_temperature", "by name");
  assert.deepEqual(json(cards["compost-card"].getStubConfig(h)), { temperature: "sensor.compost_core_temperature" });
});

test("full card: the hot phase, the tiles, the turn overdue, the maturity bar and the history fetched", async () => {
  const hass = makeHass({ now: NOW });
  const card = await make("compost-card", GARDEN, hass);
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /<ha-card class="lvl-turn_now">/);
  assert.match(html, /class="bpt">Turn it</);
  assert.match(html, /Hot phase · day 18/);
  assert.match(html, /58 °C · hot phase/);
  assert.match(html, /55 % · good/);
  assert.match(html, /6 days ago/);
  assert.match(html, /Overdue 2 days/, "every 4 days in the hot phase");
  assert.match(html, /class="pl cur" style="flex:35">Hot</);
  assert.match(html, /ready ~ early April/, "started 17 days ago, 120 days: 2 April");
  assert.match(html, /class="steam"/);
  assert.equal(hass.ws[0].statistic_ids[0], "sensor.compost_core_temperature");
});

test("states: too dry, ready, resting while it cools, offline, no sensor", async () => {
  const dry = await make("compost-card", GARDEN, makeHass({ now: NOW, moisture: "30", turned: -1 }));
  assert.match(dry.shadowRoot.innerHTML, /lvl-too_dry/);
  assert.match(dry.shadowRoot.innerHTML, /30 % · too dry/);
  const ready = await make("compost-card", GARDEN, makeHass({ now: NOW, core: "10", started: -130, turned: -2 }));
  assert.match(ready.shadowRoot.innerHTML, /lvl-ready/);
  assert.match(ready.shadowRoot.innerHTML, /ready to use/);
  assert.doesNotMatch(ready.shadowRoot.innerHTML, /class="steam"/, "no steam out of the hot phase");
  const cool = await make("compost-card", GARDEN, makeHass({ now: NOW, core: "38", started: -50, turned: -2 }));
  assert.match(cool.shadowRoot.innerHTML, /lvl-resting/);
  assert.match(cool.shadowRoot.innerHTML, /Cooling · day 51/);
  const h = makeHass({ now: NOW, core: "unavailable", moisture: "unavailable" });
  h.states["input_datetime.compost_last_turned"] = st("input_datetime.compost_last_turned", "unknown");
  const off = await make("compost-card", GARDEN, h);
  assert.match(off.shadowRoot.innerHTML, /lvl-offline/);
  const none = await make("compost-card", { temperature: "sensor.nothing" }, makeHass({ now: NOW, states: {} }));
  assert.match(none.shadowRoot.innerHTML, /No compost sensor found/);
});

test("turned today: sets the input_datetime to today, presses a button, runs a script", async () => {
  const hass = makeHass({ now: NOW });
  const card = await make("compost-card", GARDEN, hass);
  assert.match(card.shadowRoot.innerHTML, /data-turn="input_datetime.compost_last_turned"/);
  card._turned("input_datetime.compost_last_turned");
  assert.deepEqual(json(hass.calls.at(-1)), ["input_datetime", "set_datetime", { entity_id: "input_datetime.compost_last_turned", date: "2026-12-20" }]);
  hass.states["input_datetime.both"] = st("input_datetime.both", "x", { has_date: true, has_time: true });
  card._turned("input_datetime.both");
  assert.deepEqual(json(hass.calls.at(-1)), ["input_datetime", "set_datetime", { entity_id: "input_datetime.both", datetime: "2026-12-20 15:30:00" }]);
  // On Home Assistant's clock: its time zone, not the browser's (the date is already the 21st in Auckland).
  const far = makeHass({ now: NOW });
  far.config = { time_zone: "Pacific/Auckland" };
  far.states["input_datetime.both"] = st("input_datetime.both", "x", { has_date: true, has_time: true });
  const nz = await make("compost-card", GARDEN, far);
  nz._turned("input_datetime.both");
  const sent = json(far.calls.at(-1))[2].datetime;
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: "Pacific/Auckland", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(new Date(NOW)).map((x) => [x.type, x.value]));
  assert.equal(sent, `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}:00`);
  card._turned("input_button.compost_turned");
  assert.deepEqual(json(hass.calls.at(-1)), ["input_button", "press", { entity_id: "input_button.compost_turned" }]);
  card._turned("script.compost_turned");
  assert.deepEqual(json(hass.calls.at(-1)), ["script", "turn_on", { entity_id: "script.compost_turned" }]);
  const ro = await make("compost-card", { ...GARDEN, last_turned: "sensor.turned" }, makeHass({ now: NOW, states: { ...hass.states, "sensor.turned": st("sensor.turned", "2026-12-18T09:00:00+00:00") } }));
  assert.doesNotMatch(ro.shadowRoot.innerHTML, /data-turn=/, "a sensor cannot be set: no button");
});

test("the tiles open their entity's details", async () => {
  const card = await make("compost-card", GARDEN);
  const events = [];
  card.dispatchEvent = (e) => events.push(e.detail?.entityId);
  const buttons = [{ dataset: { id: "sensor.compost_moisture" }, addEventListener(_t, fn) { this.fn = fn; } }];
  card.shadowRoot.querySelectorAll = (s) => (s === "[data-id]" ? buttons : []);
  card._bindAfter(card.shadowRoot);
  buttons[0].fn();
  assert.deepEqual(events, ["sensor.compost_moisture"]);
});

test("mini card: the maturity ring, the chips, and the zoom to the full card", async () => {
  const card = await make("compost-mini-card", { ...GARDEN, moisture: "sensor.compost_moisture" }, makeHass({ now: NOW, moisture: "72" }));
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /<ha-card class="lvl-turn_now bn">/);
  assert.match(html, /class="ringb"/);
  assert.match(html, /58 °C/);
  assert.match(html, /Next turn · Overdue 2 days/);
  assert.match(html, /72 % · too wet/);
  card._zoomed = true;
  card._sig = null;
  card._render();
  assert.match(card.shadowRoot.innerHTML, /class="pb"/);
});

test("mini card: illustration false is the plain compact card", async () => {
  const card = await make("compost-mini-card", { ...GARDEN, illustration: false });
  const html = card.shadowRoot.innerHTML;
  assert.doesNotMatch(html, /class="banner/);
  assert.match(html, /<div class="mini">/);
  assert.match(html, /<div class="title">Compost<\/div>/);
});

test("the dark theme: night scene, dimmed", async () => {
  const card = await make("compost-card", GARDEN, makeHass({ now: NOW, themes: { darkMode: true } }));
  assert.match(card.shadowRoot.innerHTML, /<ha-card class="lvl-turn_now dk">/);
  assert.match(card.shadowRoot.innerHTML, /class="banner night"/);
  const day = await make("compost-card", { ...GARDEN, illustration_theme: "day" }, makeHass({ now: NOW, themes: { darkMode: true } }));
  assert.doesNotMatch(day.shadowRoot.innerHTML, /class="banner night"/);
});

test("translations: every language has every English key, plural forms included", () => {
  const en = Object.keys(cp.CP_I18N.en);
  for (const [lang, table] of Object.entries(cp.CP_I18N)) assert.deepEqual(en.filter((k) => !(k in table)), [], lang);
  assert.equal(Object.keys(cp.CP_I18N).length, 22);
});

test("plurals: Russian few and many, French", async () => {
  const ru = await make("compost-card", { ...GARDEN, language: "ru" });
  assert.equal(ru._tn("ago", 3, { n: 3 }), "3 дня назад");
  assert.equal(ru._tn("ago", 5, { n: 5 }), "5 дней назад");
  const fr = await make("compost-card", { ...GARDEN, language: "fr" });
  assert.equal(fr._next(-2), "En retard de 2 jours");
});

test("charter: no filled button, tiles with a 10 px radius", async () => {
  const card = await make("compost-card", GARDEN);
  const css = card.shadowRoot.innerHTML;
  const rule = (sel) => css.match(new RegExp(`(?:^|[}\\s])${sel.replace(/[.()]/g, "\\$&")} \\{([^}]*)\\}`))?.[1] ?? "";
  assert.match(rule(".btn"), /background: transparent/);
  assert.match(rule(".btn"), /border: 1px solid/);
  assert.match(rule(".ct"), /border-radius: 10px/);
});

test("the editor writes only what differs from the defaults", () => {
  const ed = new (cp.customElements.get("compost-card-editor"))();
  ed.setConfig({ type: "custom:compost-card" });
  ed.hass = makeHass({ now: NOW });
  const form = ed.children[0];
  const names = form.schema.flatMap((s) => (s.schema ? s.schema.map((x) => x.name) : [s.name]));
  for (const n of ["area", "temperature", "moisture", "last_turned", "started", "outside", "turn_action", "turn_every", "turn_every_hot", "duration", "show_phases", "language"]) assert.ok(names.includes(n), n);
  let out;
  ed.dispatchEvent = (e) => (out = e.detail.config);
  form.listeners["value-changed"]({ detail: { value: { type: "custom:compost-card", turn_every: 7, duration: 120, area: "garden" } } });
  assert.deepEqual(json(out), { type: "custom:compost-card", area: "garden" });
});

test("the history is fetched again every hour", async () => {
  const hass = makeHass({ now: NOW });
  const card = await make("compost-card", GARDEN, hass);
  card.connectedCallback();
  const n = hass.ws.length;
  cp.window.tick();
  await settle();
  assert.equal(hass.ws.length, n + 1);
  card.disconnectedCallback();
});
