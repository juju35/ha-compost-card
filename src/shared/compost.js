// ── Compost ──────────────────────────────────────────────────────────────────
// The heap's phase, dates and sensors: shared by the full and the mini card, and read by the tests.
// The phases, in order, and their share of the maturity bar (warm-up is short, the hot phase the longest).
export const CP_PHASES = ["warmup", "hot", "cooling", "curing"];
export const CP_BAR = { warmup: 15, hot: 35, cooling: 25, curing: 25 };
// The part of the heap's life (from `started` to `duration`) each phase usually takes.
export const CP_SPAN = { warmup: [0, 0.1], hot: [0.1, 0.4], cooling: [0.4, 0.6], curing: [0.6, 1] };
// The hot (thermophilic) phase: from 45 °C in the core.
export const CP_HOT = 45;
// Curing: the core within this many degrees of the air outside.
export const CP_AMBIENT = 5;
export const CP_DAY = 24 * 3.6e6;
// The roles the card reads, the area discovery looks for, and the names that give a sensor away.
export const CP_ROLES = ["temperature", "moisture", "last_turned", "started", "outside", "turn_action"];
export const CP_NAME = /compost|heap|tas|komposter|kompost|composteur|composter/i;
export const CP_CORE = /core|probe|c(oe|œ)ur|sonde|kern|inside|heap|tas/i;

// A state's number (null when unavailable, unknown or not a number).
export const cpNum = (st) => {
  if (!st || ["unavailable", "unknown", ""].includes(st.state)) return null;
  const v = Number(st.state);
  return Number.isFinite(v) ? v : null;
};

// A temperature in °C (a °F sensor converted), for the phase rules.
export const cpCelsius = (v, st) => (v == null ? null : /F/.test(st?.attributes?.unit_of_measurement || "") ? ((v - 32) * 5) / 9 : v);

// A point in time from an entity (input_datetime, a timestamp sensor, an input_button's last press) or a date in YAML.
export const cpTime = (hass, value) => {
  if (!value) return null;
  const st = typeof value === "string" ? hass.states[value] : undefined;
  if (st) {
    if (["unavailable", "unknown", ""].includes(st.state)) return null;
    const a = st.attributes || {};
    if (Number.isFinite(a.timestamp) && st.entity_id.startsWith("input_datetime.")) {
      // A date-only input_datetime's timestamp is midnight UTC: read its date as a local day instead.
      if (a.has_date && !a.has_time) return cpTime(hass, `${a.year}-${String(a.month).padStart(2, "0")}-${String(a.day).padStart(2, "0")}`);
      return a.timestamp * 1000;
    }
    return cpTime(hass, st.state);
  }
  const s = String(value).trim();
  const day = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (day) return new Date(Number(day[1]), Number(day[2]) - 1, Number(day[3])).getTime();
  const t = new Date(s.includes("T") || !s.includes(" ") ? s : s.replace(" ", "T")).getTime();
  return Number.isFinite(t) ? t : null;
};

// Whole days from midnight of `a` to midnight of `b` (calendar days, whatever the hour).
export const cpDays = (a, b) => {
  const d = (t) => {
    const x = new Date(t);
    return new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  };
  return Math.round((d(b) - d(a)) / CP_DAY);
};

// The heap's phase from its core temperature now, its daily means so far (°C), the air outside and its age:
// hot from 45 °C; before any hot day, warming up; after it, cooling, then curing once the core is near the air
// outside or the heap is past 60 % of its time.
export const cpPhase = ({ core, rows = [], outside = null, age = null, duration = 120 }) => {
  if (core == null) return null;
  if (core >= CP_HOT) return "hot";
  const late = age != null && age >= duration * CP_SPAN.curing[0];
  const near = outside != null && core - outside <= CP_AMBIENT;
  const wasHot = rows.some((r) => r.mean >= CP_HOT);
  if (!wasHot) return late ? "curing" : "warmup";
  return late || near ? "curing" : "cooling";
};

// The marker on the maturity bar (0–100): the phase's segment, and how far into it the heap's age goes.
export const cpMarker = (phase, age, duration) => {
  let start = 0;
  for (const p of CP_PHASES) {
    if (p === phase) break;
    start += CP_BAR[p];
  }
  const [a, b] = CP_SPAN[phase];
  const f = age == null ? 0.5 : Math.min(1, Math.max(0, (age / duration - a) / (b - a)));
  return start + CP_BAR[phase] * f;
};

// The entities of an area (their own area, or their device's).
export const cpInArea = (hass, area) =>
  Object.values(hass.entities || {})
    .filter((e) => (e.area_id || hass.devices?.[e.device_id]?.area_id) === area && !e.hidden && !e.entity_category)
    .map((e) => e.entity_id)
    .filter((id) => hass.states[id]);

// Each role's entity: the config's, else found in `area` (or, without one, among the compost's named entities).
export const cpDiscover = (hass, config) => {
  const pool = config.area ? cpInArea(hass, config.area) : Object.keys(hass.states || {}).filter((id) => CP_NAME.test(`${id} ${hass.states[id].attributes?.friendly_name || ""}`));
  const cls = (id) => hass.states[id]?.attributes?.device_class;
  const label = (id) => `${id} ${hass.states[id]?.attributes?.friendly_name || ""}`;
  const temps = pool.filter((id) => id.startsWith("sensor.") && cls(id) === "temperature");
  const found = {
    temperature: temps.find((id) => CP_CORE.test(label(id))) ?? temps[0],
    moisture: pool.find((id) => id.startsWith("sensor.") && ["moisture", "humidity"].includes(cls(id))),
    last_turned: pool.find((id) => /^(input_datetime|input_button|button)\./.test(id) && /turn|retourn|wend|volte|gira/i.test(label(id))) ?? pool.find((id) => /^input_button\./.test(id)),
    started: pool.find((id) => id.startsWith("input_datetime.") && /start|d(é|e)but|begin|since/i.test(label(id))),
  };
  return Object.fromEntries(CP_ROLES.map((r) => [r, config[r] || found[r] || null]));
};

// The Intl formats, made once per language and options (a render formats many numbers).
export const cpIntlCache = new Map();
export const cpIntl = (Kind, lang, opts) => {
  const key = `${Kind.name}|${lang}|${JSON.stringify(opts)}`;
  if (!cpIntlCache.has(key)) cpIntlCache.set(key, new Kind(lang, opts));
  return cpIntlCache.get(key);
};
