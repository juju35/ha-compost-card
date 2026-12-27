/**
 * compost-card / compost-mini-card: a compost bin, illustrated. The core temperature and its phase (warm-up, hot,
 * cooling, curing), the moisture, when it was last turned and when to turn it next, and how far it has matured.
 * https://github.com/juju35/ha-compost-card
 */

// The dial of the thermometer in the scene: 0 to 80 °C.
const CP_DIAL_MAX = 80;
// One loop of the steam rising (s).
const CP_LOOP = 3;
// The temperature's history is fetched again every hour.
const CP_REFRESH = 60 * 60 * 1000;

// ── Banner ───────────────────────────────────────────────────────────────────
// The illustrated header's scene: 230 × 80, drawn to the banner's right edge. A tree and grass tufts at the left, the
// slatted wooden bin with its lid propped open behind it, the heap showing between the slats in layers (green on top
// while it is fresh, darker and lower as it matures), the peelings on top, a probe thermometer whose needle shows the
// core temperature, a pitchfork leaning on the right and a bucket of peelings. Steam rises from the heap in its hot
// phase (animated). By night (the dark theme) the scene is dimmed, the moon and the steam still show.
const cpTuft = (x) => `<path d="M${x} 80 l-2 -5 M${x} 80 l0 -6 M${x} 80 l2.5 -5" stroke="#5f9a3a" stroke-width="1.2" stroke-linecap="round"/>`;
const cpScene = ({ night, phase, core, maturity, animate, uid }) => {
  const m = Math.min(1, Math.max(0, maturity ?? 0.3));
  const top = 48 + m * 8;
  const heap = [m < 0.5 ? "#6b4a2b" : "#57391f", m < 0.5 ? "#4a3020" : "#3a2616"];
  const fresh = Math.max(0, 1 - m * 1.4);
  const g = (id, a, b) => `<linearGradient id="cp${uid}${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const tree = `<g transform="translate(16 80) scale(.85)"><path d="M-2 0 L-1.5 -20 Q0 -24 1.5 -20 L2 0 Z" fill="#7a5a3c"/>
    <path d="M0 -14 l-6 -6 M0 -17 l5 -5" stroke="#7a5a3c" stroke-width="1.4"/><circle cx="-7" cy="-24" r="8" fill="#6aa258"/>
    <circle cx="6" cy="-26" r="8.5" fill="#79b265"/><circle cx="0" cy="-33" r="9" fill="#86bd70"/><circle cx="-3" cy="-36" r="4" fill="#9bcb84" opacity=".8"/></g>`;
  const slats = [52, 59, 66, 73]
    .map((y, i) => `<rect x="70" y="${y}" width="92" height="5" rx=".6" fill="url(#cp${uid}w)"/><path d="M71 ${y + 2.5} H161" stroke="#7a5a33" stroke-width=".4"/>
      <rect x="70" y="${y + 5}" width="92" height="2" fill="${["#7fae4a", "#5c3d25", "#a8784a", "#4a3020"][i]}" opacity="${i === 0 ? fresh.toFixed(2) : 1}"/>`)
    .join("");
  const peel = [
    [84, "#e8a23a"],
    [100, "#d6463e"],
    [122, "#9bcb84"],
    [138, "#c48a52"],
    [110, "#e9e1c8"],
  ]
    .map(([x, c]) => `<path d="M${x} ${top - 1 + (x % 3)} q3 -2 6 0" stroke="${c}" stroke-width="1.6" fill="none" opacity="${fresh.toFixed(2)}"/>`)
    .join("");
  // The needle: 0 °C at the lower left of the dial, 80 °C at the lower right, through the top.
  const t = core == null ? 0 : Math.min(CP_DIAL_MAX, Math.max(0, core));
  const a = ((135 + (t / CP_DIAL_MAX) * 270) * Math.PI) / 180;
  const ticks = [135, 180, 225, 270, 315, 360, 405]
    .map((d) => {
      const r = (d * Math.PI) / 180;
      return `<path d="M${(139.5 + 4.2 * Math.cos(r)).toFixed(2)} ${(37 + 4.2 * Math.sin(r)).toFixed(2)} L${(139.5 + 5 * Math.cos(r)).toFixed(2)} ${(37 + 5 * Math.sin(r)).toFixed(2)}" stroke="#5d6472" stroke-width=".5"/>`;
    })
    .join("");
  const hot = phase === "hot";
  const base = `<defs>${g("w", "#b08452", "#8d6a3e")}${g("h", heap[0], heap[1])}</defs>${tree}${cpTuft(34)}
    <ellipse cx="116" cy="79.4" rx="46" ry="1.8" fill="#1d2a1a" opacity=".25"/><rect x="70" y="44" width="92" height="36" fill="#4a3424"/>
    <path d="M74 80 V${top} Q116 ${top - 12 + m * 4} 158 ${top} V80 Z" fill="url(#cp${uid}h)"/>
    <path d="M76 ${top + 2} Q96 ${top - 6} 116 ${top - 3} Q136 ${top - 6} 156 ${top + 2}" stroke="#7fae4a" stroke-width="4" fill="none" opacity="${fresh.toFixed(2)}"/>
    ${peel}${slats}
    <rect x="66" y="44" width="6" height="36" fill="#8d6a3e"/><rect x="160" y="44" width="6" height="36" fill="#8d6a3e"/>
    <path d="M70 44 L162 44 L166 30 L74 30 Z" fill="#a57a4a" opacity=".95"/><path d="M74 30 L166 30" stroke="#7a5a33" stroke-width="1"/><path d="M118 44 L122 30" stroke="#7a5a33" stroke-width="1.2"/>
    <path d="M140 40 L143 66" stroke="#9aa3ad" stroke-width="2"/><circle cx="139.5" cy="37" r="6" fill="#fff" stroke="${hot ? "#c27400" : "#8d6a3e"}" stroke-width="1.6"/>${ticks}
    <path class="needle" d="M139.5 37 L${(139.5 + 3.9 * Math.cos(a)).toFixed(2)} ${(37 + 3.9 * Math.sin(a)).toFixed(2)}" stroke="${hot ? "#c27400" : "#5d6472"}" stroke-width="1.2" stroke-linecap="round"/><circle cx="139.5" cy="37" r=".9" fill="#5d6472"/>
    <path d="M196 26 L186 80" stroke="#9a6b3c" stroke-width="2.2"/><path d="M193 22 L191.6 30 M196 22.6 L194.6 30.6 M199 23.2 L197.6 31.2 M191.6 30 L197.6 31.2" stroke="#9aa3ad" stroke-width="1.2"/>
    <path d="M200 70 H216 L214 80 H202 Z" fill="#4f9bd6"/><ellipse cx="208" cy="70" rx="8" ry="1.6" fill="#3a7fb8"/><path d="M202 70 q3 -3 5 0 q3 -4 6 0" fill="#9bcb84"/><circle cx="210" cy="68.6" r="1.4" fill="#e87a26"/>
    ${cpTuft(176)}${cpTuft(224)}`;
  const sky = night
    ? `<circle cx="52" cy="12" r="6" fill="#eef1f6"/><circle cx="55" cy="10" r="5.4" fill="#13203a"/><circle cx="20" cy="8" r=".8" fill="#c9d3e6"/><circle cx="88" cy="18" r=".7" fill="#c9d3e6"/><circle cx="210" cy="10" r=".8" fill="#c9d3e6"/>`
    : `<g fill="#fff" opacity=".85"><ellipse cx="48" cy="14" rx="13" ry="3.6"/><ellipse cx="57" cy="11" rx="7.5" ry="3.6"/></g>`;
  // The steam: three wisps rising and fading, one after the other.
  const steam = hot
    ? [92, 110, 126]
        .map((x, i) => {
          const motion = animate
            ? `<animateTransform attributeName="transform" type="translate" values="0 4;0 -6" dur="${CP_LOOP}s" begin="-${i}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;.75;0" dur="${CP_LOOP}s" begin="-${i}s" repeatCount="indefinite"/>`
            : "";
          return `<path class="steam" d="M${x} ${top - 8} q-5 -6 0 -12 q5 -6 0 -12" stroke="#f0d2a0" stroke-width="2" fill="none" opacity=".6" stroke-linecap="round">${motion}</path>`;
        })
        .join("")
    : "";
  // By night the scene is dimmed by a filter (no rectangle over the sky), the steam drawn over it.
  const dim = `<filter id="cp${uid}n"><feComponentTransfer>${["R", "G", "B"].map((c) => `<feFunc${c} type="linear" slope=".52"/>`).join("")}</feComponentTransfer></filter>`;
  return night ? `${sky}<defs>${dim}</defs><g filter="url(#cp${uid}n)">${base}</g>${steam}` : `${sky}${base}${steam}`;
};

// The hills behind the scene, edge to edge.
const cpHills = (night) =>
  `<path d="M0 16 Q40 6 90 12 T190 8 T290 11 T380 6 V30 H0 Z" fill="${night ? "#1f3346" : "#cfe1c4"}"/><path d="M0 22 Q60 14 130 19 T260 17 T380 18 V30 H0 Z" fill="${night ? "#1a2c3c" : "#b9d6a8"}"/>`;

// The status pill's place, decided by measurement after each render and each new width (the same rule on every
// card): on the title row, right after the title, only when the whole title and the pill's whole label fit there;
// otherwise on its own line under the subtitle (clamped to one line). When the label is still cut there, or the text
// block leaves the banner or runs over its ground strip, the pill keeps its dot alone, on the title row (its label
// stays in title and aria-label). A card of 200 px or less shows the dot alone anyway (CSS), beside the title.
// A text's whole width (px, fractional), cut or not: its text measured by a range, which neither the ellipsis nor the
// box clips — scrollWidth and clientWidth are whole pixels, so a text cut by less than one went unseen.
const cpTextWidth = (el) => {
  let w = 0;
  try {
    const range = el.ownerDocument.createRange();
    range.selectNodeContents(el);
    w = range.getBoundingClientRect().width;
  } catch {
    // No range (an old engine): the box's measures below.
  }
  return Math.max(w, el.scrollWidth > el.clientWidth ? el.scrollWidth : el.getBoundingClientRect().width);
};
const cpPlacePill = (head, row, ground) => {
  if (!head) return;
  head.removeAttribute("data-wrap");
  head.removeAttribute("data-dot");
  const pill = row.querySelector(":scope > .bpill, :scope > .pill");
  const text = pill?.querySelector(".bpt, .pt");
  if (!text?.getBoundingClientRect || text.getBoundingClientRect().width <= 1) return;
  const name = row.querySelector(".title");
  const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
  const title = name ? cpTextWidth(name) + gap : 0;
  if (title + pill.getBoundingClientRect().width <= row.getBoundingClientRect().width + 0.05) return;
  head.setAttribute("data-wrap", "");
  const box = row.parentElement.getBoundingClientRect();
  const frame = head.getBoundingClientRect();
  const out = ground && (box.bottom > ground.getBoundingClientRect().top + 0.5 || box.top < frame.top - 0.5);
  if (cpTextWidth(text) > text.getBoundingClientRect().width + 0.05 || out) {
    head.removeAttribute("data-wrap");
    head.setAttribute("data-dot", "");
  }
};

// The tiles' and buttons' icons.
const CP_TILE = { core: "mdi:thermometer-probe", moisture: "mdi:water-percent", last: "mdi:shovel", next: "mdi:calendar-clock" };

// ── Card ─────────────────────────────────────────────────────────────────────
class CompostCard extends RcCard {
  static tag = "compost-card";
  static i18n = CP_I18N;
  static defaults = {
    illustration: true,
    illustration_theme: "auto",
    show_subtitle: true,
    show_phases: true,
    animations: true,
    turn_every: 7,
    turn_every_hot: 4,
    duration: 120,
    moisture_min: 40,
    moisture_max: 60,
  };

  // The compost of the home: its sensors found by name.
  static getStubConfig(hass) {
    const found = hass ? cpDiscover(hass, {}) : {};
    return found.temperature ? { temperature: found.temperature } : {};
  }

  getCardSize() {
    return 5;
  }

  connectedCallback() {
    super.connectedCallback?.();
    this._timer ??= setInterval(() => this._fetch(), CP_REFRESH);
    // A new width: the status pill is fitted again (in the next frame, and only for a new width).
    if (typeof ResizeObserver !== "function") return;
    this._resize ??= new ResizeObserver((entries) => {
      const w = entries.at(-1).contentRect.width;
      if (w === this._fitWidth) return;
      this._fitWidth = w;
      cancelAnimationFrame(this._fitFrame);
      this._fitFrame = requestAnimationFrame(() => this._fitPill());
    });
    this._resize.observe(this);
  }

  disconnectedCallback() {
    super.disconnectedCallback?.();
    clearInterval(this._timer);
    this._timer = undefined;
    this._resize?.disconnect();
    this._fitWidth = undefined;
    if (this._fitFrame) cancelAnimationFrame(this._fitFrame);
  }

  // The roles' entities, looked for again only when the config or the registries change.
  _roles() {
    const h = this._hass;
    return rcMemo((this._memo ||= {}), "roles", [this._config, h.entities, h.devices], () => cpDiscover(h, this._config));
  }

  // The core temperature's daily means since the heap was started (31 days without a start, 400 at most).
  async _fetch() {
    const h = this._hass;
    const id = this._roles().temperature;
    if (!h?.callWS || !id || this._busy) return;
    this._busy = true;
    const now = Date.now();
    const started = cpTime(h, this._roles().started);
    const tz = rcZone(h);
    const start = new Date(rcDayStart(now, tz, -Math.min(400, Math.max(31, started ? cpDays(started, now, tz) + 1 : 31))));
    try {
      const r = await h
        .callWS({ type: "recorder/statistics_during_period", start_time: start.toISOString(), end_time: new Date(now).toISOString(), statistic_ids: [id], period: "day", types: ["mean"] })
        .catch(() => null);
      const st = h.states[id];
      const rows = (r?.[id] || []).map((x) => ({ start: typeof x.start === "number" ? x.start : new Date(x.start).getTime(), mean: cpCelsius(Number(x.mean), st) })).filter((x) => Number.isFinite(x.mean));
      this._ws = { id, rows, day: rcDayStart(now, tz) };
    } finally {
      this._busy = false;
    }
    this._sig = null;
    this._render();
  }

  _fmt(v, digits = 0) {
    try {
      return cpIntl(Intl.NumberFormat, this._lang(), { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v);
    } catch {
      return v.toFixed(digits);
    }
  }

  // "ready ~ mid-March", or "ready to use" once the date is past.
  _ready(m) {
    if (m.readyAt == null) return "";
    if (m.readyAt <= m.now) return this._t("ready_now");
    const tz = rcZone(this._hass);
    const d = rcParts(m.readyAt, tz);
    let month;
    try {
      month = cpIntl(Intl.DateTimeFormat, this._lang(), { month: "long", timeZone: tz }).format(new Date(m.readyAt));
    } catch {
      month = String(d.mo + 1);
    }
    const part = d.d <= 10 ? "early" : d.d <= 20 ? "mid" : "late";
    return this._t(`ready_${part}`, { m: month });
  }

  // The heap's readings, phase, turning dates and state.
  _collect() {
    const h = this._hass;
    const c = this._config;
    const roles = this._roles();
    const now = Date.now();
    const ws = this._ws;
    const id = roles.temperature;
    // Fetched at first, every CP_REFRESH, and on a new day or a new sensor.
    if (id && h.callWS && !this._busy && (!ws || ws.id !== id || ws.day !== rcDayStart(now, rcZone(h)))) this._fetch();
    const tSt = id ? h.states[id] : undefined;
    const coreRaw = cpNum(tSt);
    const core = cpCelsius(coreRaw, tSt);
    const mSt = roles.moisture ? h.states[roles.moisture] : undefined;
    const moisture = cpNum(mSt);
    const oSt = roles.outside ? h.states[roles.outside] : undefined;
    const outside = cpCelsius(cpNum(oSt), oSt);
    const started = cpTime(h, roles.started);
    const tz = rcZone(h);
    const age = started != null ? Math.max(0, cpDays(started, now, tz)) : null;
    const duration = Math.max(10, Number(c.duration) || 120);
    const rows = ws && ws.id === id ? ws.rows : [];
    const phase = cpPhase({ core, rows, outside, age, duration });
    const turned = cpTime(h, roles.last_turned);
    const every = Math.max(1, Number(phase === "hot" ? c.turn_every_hot : c.turn_every) || 7);
    const sinceTurn = turned != null ? Math.max(0, cpDays(turned, now, tz)) : null;
    const nextIn = sinceTurn != null ? every - sinceTurn : null;
    const lo = Number(c.moisture_min ?? 40);
    const hi = Number(c.moisture_max ?? 60);
    const wet = moisture == null ? null : moisture < lo ? "dry" : moisture > hi ? "wet" : "good";
    const readyAt = started != null ? started + duration * CP_DAY : null;
    const any = [tSt, mSt, roles.last_turned && h.states[roles.last_turned]].some(Boolean);
    let state;
    if (!any) state = "none";
    else if (core == null && moisture == null && turned == null) state = "offline";
    else if (phase !== "hot" && age != null && age >= duration) state = "ready";
    else if (nextIn != null && nextIn <= 0) state = "turn_now";
    else if (wet === "dry") state = "too_dry";
    else if (wet === "wet") state = "too_wet";
    else if (phase === "hot") state = "hot";
    else state = "resting";
    // How far it has matured (0–1): its age over its duration, else its phase's middle.
    const maturity = age != null ? Math.min(1, age / duration) : phase ? (CP_SPAN[phase][0] + CP_SPAN[phase][1]) / 2 : null;
    return {
      none: state === "none",
      state,
      roles,
      name: c.title || this._t("title"),
      core,
      coreText: coreRaw == null ? null : `${this._fmt(coreRaw, 0)} ${tSt?.attributes?.unit_of_measurement || "°C"}`,
      moisture,
      wet,
      phase,
      age,
      duration,
      turned,
      sinceTurn,
      nextIn,
      readyAt,
      maturity,
      now,
    };
  }

  _dark() {
    return !!this._hass.themes?.darkMode;
  }

  // The banner's night: forced by `illustration_theme`, else Home Assistant's dark theme alone.
  _night() {
    const theme = this._config.illustration_theme;
    if (theme === "night" || theme === "day") return theme === "night";
    return this._dark();
  }

  _animate() {
    if (this._config.animations === false) return false;
    try {
      return !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    } catch {
      return true;
    }
  }

  // Unique per card: the SVG ids of several cards on one page never clash.
  _id() {
    this._uid ||= Math.random().toString(36).slice(2, 8);
    return this._uid;
  }

  // The illustrated header: the badge (the compost's icon, in the state's colour), the title and `sub` at the left,
  // the bin at the right, a 10 px soil strip edge to edge. `ring`: the mini card's maturity around the badge.
  _banner(m, sub, ring = "", pill = "") {
    const c = this._config;
    const nav = c.navigation_path;
    const night = this._night();
    const scene = cpScene({ night, phase: m.phase, core: m.core, maturity: m.maturity, animate: this._animate(), uid: this._id() });
    const chip = pill ? `<span class="bpill" title="${rcEsc(pill)}" aria-label="${rcEsc(pill)}"><span class="bdot"></span><span class="bpt">${rcEsc(pill)}</span></span>` : "";
    return `
      <div class="banner${night ? " night" : ""}">
        <svg class="hills" viewBox="0 0 380 30" preserveAspectRatio="none" aria-hidden="true">${cpHills(night)}</svg>
        <div class="head${nav ? " nav" : ""}"${nav ? ' role="link" tabindex="0"' : ""}>
          <div class="badge">${ring}<ha-icon icon="mdi:compost"></ha-icon></div>
          <div class="tt"><div class="trow"><div class="title">${rcEsc(m.name)}</div>${chip}</div>${sub}</div>
        </div>
        <svg class="room" viewBox="0 0 230 80" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">${scene}</svg>
        <div class="ground"></div>
      </div>`;
  }

  // A pill on a line of its own leaves it for a moment to be measured: the card keeps the height it had before the
  // drawing meanwhile, or a page scrolled to its end would move up.
  _fitPill() {
    const { style } = this;
    if (style) style.minHeight = `${this._fitHeight || 0}px`;
    // The mini card's zoom button takes its room on the title's row: there before the pill is measured.
    this._addZoom?.();
    this._measurePill();
    if (!style) return;
    style.minHeight = "";
    this._fitHeight = this.offsetHeight;
  }

  // The status pill's place, on the banner and on the classic header (see cpPlacePill).
  _measurePill() {
    for (const row of this.shadowRoot?.querySelectorAll?.(".trow") || []) {
      const banner = row.closest(".banner");
      cpPlacePill(banner || row.closest(".head"), row, banner?.querySelector(".ground"));
    }
  }

  _phaseName(p) {
    return this._t(`phase_${p}`);
  }

  // "Hot phase · day 18", the phase alone without a start date.
  _sub(m) {
    if (m.none || m.state === "offline" || !m.phase) return "";
    return `${rcEsc(this._phaseName(m.phase))}${m.age != null ? ` · ${rcEsc(this._t("day_n", { n: this._fmt(m.age + 1) }))}` : ""}`;
  }

  // "Today", "Yesterday", "6 days ago".
  _ago(n) {
    if (n <= 0) return this._t("today");
    if (n === 1) return this._t("yesterday");
    return this._tn("ago", n, { n: this._fmt(n) });
  }

  // "Today", "Tomorrow", "in 3 days", "Overdue 2 days".
  _next(n) {
    if (n === 0) return this._t("today");
    if (n === 1) return this._t("tomorrow");
    if (n < 0) return this._tn("overdue", -n, { n: this._fmt(-n) });
    return this._tn("in", n, { n: this._fmt(n) });
  }

  // One tile: a tinted pastille, the name in bold, the state line in its colour and the badge-dot top right.
  _tile(kind, name, state, tone, id) {
    return `<button class="ct t-${tone}"${id ? ` data-id="${rcEsc(id)}"` : ""}><span class="ci"><ha-icon icon="${CP_TILE[kind]}"></ha-icon></span><span class="cx"><span class="cn">${rcEsc(this._t(name))}</span><span class="cs">${rcEsc(state)}</span></span><span class="cd"></span></button>`;
  }

  _tileGrid(m) {
    const r = m.roles;
    const out = [];
    if (m.coreText != null) out.push(this._tile("core", "t_core", m.phase ? `${m.coreText} · ${this._phaseName(m.phase).toLocaleLowerCase(this._lang())}` : m.coreText, m.phase === "hot" ? "amber" : "green", r.temperature));
    if (m.moisture != null) out.push(this._tile("moisture", "t_moisture", `${this._fmt(m.moisture)} % · ${this._t(`m_${m.wet}`)}`, m.wet === "good" ? "green" : "amber", r.moisture));
    if (m.sinceTurn != null) out.push(this._tile("last", "t_last", this._ago(m.sinceTurn), m.nextIn <= 0 ? "amber" : "grey", r.last_turned));
    if (m.nextIn != null) out.push(this._tile("next", "t_next", this._next(m.nextIn), m.nextIn <= 1 ? "amber" : "green", r.last_turned));
    return out.length ? `<div class="cg">${out.join("")}</div>` : "";
  }

  // The maturity bar: the four phases, the ones past and current filled, a marker at the heap's place.
  _phases(m) {
    if (this._config.show_phases === false || !m.phase) return "";
    const cur = CP_PHASES.indexOf(m.phase);
    const segs = CP_PHASES.map((p, i) => `<span class="ps p-${p}${i > cur ? " later" : ""}" style="flex:${CP_BAR[p]}"></span>`).join("");
    const labels = CP_PHASES.map((p, i) => `<span class="pl${i === cur ? " cur" : ""}" style="flex:${CP_BAR[p]}">${rcEsc(this._t(`ph_${p}`))}</span>`).join("");
    const ready = this._ready(m);
    return `<div class="sec"><div class="sh"><span class="st">${rcEsc(this._t("maturity"))}</span>${ready ? `<span class="rd">${rcEsc(ready)}</span>` : ""}</div>
      <div class="pb">${segs}<span class="pm" style="left:${cpMarker(m.phase, m.age, m.duration).toFixed(1)}%"></span></div><div class="pls">${labels}</div></div>`;
  }

  // "Turned today": sets the input_datetime to now, presses the button, or runs `turn_action`.
  _turnable(m) {
    const id = this._config.turn_action || m.roles.last_turned;
    return id && /^(input_datetime|input_button|button|script|scene|automation)\./.test(id) ? id : null;
  }

  _turned(id) {
    const h = this._hass;
    const [domain] = id.split(".");
    if (domain === "input_datetime") {
      // Now on Home Assistant's clock (its time zone), as the helper reads its date and time.
      const d = rcParts(Date.now(), rcZone(h));
      const p = (n) => String(n).padStart(2, "0");
      const date = `${d.y}-${p(d.mo + 1)}-${p(d.d)}`;
      const a = h.states[id]?.attributes || {};
      const data = a.has_time === false ? { date } : a.has_date === false ? { time: `${p(d.h)}:${p(d.mi)}:00` } : { datetime: `${date} ${p(d.h)}:${p(d.mi)}:00` };
      return rcCall(h, "input_datetime", "set_datetime", { entity_id: id, ...data });
    }
    if (domain === "input_button" || domain === "button") return rcCall(h, domain, "press", { entity_id: id });
    if (domain === "automation") return rcCall(h, "automation", "trigger", { entity_id: id });
    return rcCall(h, domain, "turn_on", { entity_id: id });
  }

  _actions(m) {
    const id = this._turnable(m);
    return id ? `<div class="acts"><button class="btn" data-turn="${rcEsc(id)}"><ha-icon icon="mdi:shovel"></ha-icon><span>${rcEsc(this._t("turned"))}</span></button></div>` : "";
  }

  _status(m) {
    return this._t(`st_${m.state === "none" ? "offline" : m.state}`);
  }

  _draw(m) {
    const c = this._config;
    const status = this._status(m);
    const parts = [m.state, m.core, m.moisture, m.phase, m.age, m.sinceTurn, m.nextIn, m.readyAt, m.roles, this._night(), this._dark()];
    if (!this._changed(parts)) return;
    const sub = this._sub(m);
    const subHtml = c.show_subtitle !== false && sub ? `<div class="subt">${sub}</div>` : "";
    const head =
      c.illustration !== false
        ? this._banner(m, subHtml, "", m.none ? "" : status)
        : `<div class="head${c.navigation_path ? " nav" : ""}"${c.navigation_path ? ' role="link" tabindex="0"' : ""}>
            <div class="badge"><ha-icon icon="mdi:compost"></ha-icon></div>
            <div class="tt"><div class="trow"><div class="title">${rcEsc(m.name)}</div>${m.none ? "" : `<span class="pill" title="${rcEsc(status)}" aria-label="${rcEsc(status)}"><span class="pt">${rcEsc(status)}</span></span>`}</div>${subHtml}</div>
          </div>`;
    const dk = this._dark() ? " dk" : "";
    if (m.none || m.state === "offline") {
      if (this._paint(m.state, `${head}<div class="hint">${rcEsc(this._t(m.none ? "no_compost" : "st_offline"))}</div>`, "", dk)) this._fitPill();
      return;
    }
    if (this._paint(m.state, head + this._tileGrid(m) + this._phases(m) + this._actions(m), "", dk)) this._fitPill();
  }

  _bindAfter(root) {
    for (const b of root.querySelectorAll("[data-id]") || []) b.addEventListener("click", () => rcMoreInfo(this, b.dataset.id));
    for (const b of root.querySelectorAll("[data-turn]") || []) b.addEventListener("click", () => this._turned(b.dataset.turn));
  }

  static styles = `
    ha-card.lvl-hot, ha-card.lvl-turn_now, ha-card.lvl-too_dry, ha-card.lvl-too_wet { --c: #e67700; }
    ha-card.lvl-ready, ha-card.lvl-resting { --c: #2f9e44; }
    ha-card.lvl-offline, ha-card.lvl-none { --c: var(--rc-idle); }
    .tt { flex: 1 1 0; min-width: 5ch; display: flex; flex-direction: column; }
    .tt .title { flex: none; }
    .subt { font-size: 12px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    :host([hide-title]) .head .tt { visibility: hidden; }
    .hint { margin-top: 10px; border-radius: 10px; padding: 10px 12px; font-size: 13px; color: var(--secondary-text-color); background: var(--secondary-background-color, rgba(127,127,127,.08)); }
    /* Tiles: calm, 10 px, a tinted pastille, the name in bold, the state line in its colour, a status dot. */
    .cg { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-top: 12px; }
    .ct { all: unset; position: relative; cursor: pointer; min-width: 0; box-sizing: border-box; display: flex; align-items: center; gap: 10px;
          padding: 10px; border-radius: 10px; background: var(--secondary-background-color, rgba(127,127,127,.08)); }
    .ct:not([data-id]) { cursor: default; }
    .ct:focus-visible, .btn:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
    .t-green { --t: #2f9e44; } .t-amber { --t: #e67700; } .t-grey { --t: var(--rc-idle); }
    .ci { flex: none; width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center; color: var(--t); background: color-mix(in srgb, var(--t) 16%, transparent); }
    .ci ha-icon { --mdc-icon-size: 18px; }
    .cx { display: flex; flex-direction: column; min-width: 0; padding-right: 8px; }
    .cn { font-size: 13px; font-weight: 600; color: var(--primary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .cs { font-size: 12px; font-weight: 500; margin-top: 1px; color: color-mix(in srgb, var(--t) 70%, var(--primary-text-color)); overflow-wrap: anywhere; }
    .cd { position: absolute; top: 8px; right: 8px; width: 8px; height: 8px; border-radius: 50%; background: var(--t); }
    /* The maturity bar. */
    .sec { margin-top: 12px; }
    .sh { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin: 0 2px 8px; }
    .sh .st { font-size: 11px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--secondary-text-color); }
    .rd { font-size: 12px; font-weight: 600; color: color-mix(in srgb, #2f9e44 75%, var(--primary-text-color)); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .pb { position: relative; display: flex; gap: 3px; height: 12px; }
    .ps { border-radius: 4px; } .ps.later { opacity: .35; }
    .p-warmup { background: #e3c28a; } .p-hot { background: #c27400; } .p-cooling { background: #a88a5a; } .p-curing { background: #6b4f2e; }
    .pm { position: absolute; top: -5px; width: 4px; height: 22px; margin-left: -2px; border-radius: 2px; background: var(--primary-text-color); }
    .pls { display: flex; gap: 3px; margin-top: 6px; }
    .pl { min-width: 0; font-size: 11px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .pl.cur { color: var(--primary-text-color); font-weight: 700; }
    /* Actions: outlined, never filled. */
    .acts { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
    .btn { all: unset; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; min-height: 34px; padding: 0 12px; box-sizing: border-box; border-radius: 999px;
           font-size: 12px; font-weight: 500; color: var(--primary-text-color); background: transparent;
           border: 1px solid color-mix(in srgb, var(--primary-text-color) 18%, transparent); }
    .btn:hover { background: color-mix(in srgb, var(--c) 8%, transparent); }
    .btn ha-icon { --mdc-icon-size: 16px; color: var(--c); }
    @container (max-width: 300px) { .cg { grid-template-columns: minmax(0, 1fr); } }
    /* Illustrated header (banner): 90 px, edge to edge, the title on the sky at the left, the bin at the right, hills
       behind, a 10 px soil strip at the bottom. The badge's icon is in the state's colour, grey when idle. */
    .banner { position: relative; display: flex; height: 90px; margin: -12px -12px 0; overflow: hidden; background: linear-gradient(#cfe2f4, #f1f6fa);
              --bt: #0d2a45; --bs: #3b5b78; --ic: color-mix(in srgb, var(--c) 85%, #10283f); --sw: min(230px, 60%); }
    .banner.night { background: linear-gradient(#0d1729, #22344f); --bt: #fff; --bs: rgba(255,255,255,.78); --ic: color-mix(in srgb, var(--c) 72%, #fff); }
    .lvl-offline .banner, .lvl-none .banner { --ic: #6b7680; }
    .lvl-offline .banner.night, .lvl-none .banner.night { --ic: #a7b0b8; }
    .banner .hills { position: absolute; left: 0; right: 0; bottom: 10px; width: 100%; height: 30px; }
    .banner .head { position: relative; z-index: 1; flex: 1; min-width: 0; height: 80px; box-sizing: border-box;
                    padding: 0 calc(var(--sw) + 4px) 0 14px; flex-wrap: nowrap; }
    .banner .head::after { content: none; }
    .banner .badge { position: relative; color: var(--ic); background: rgba(255,255,255,.62); box-shadow: inset 0 0 0 1px rgba(13,42,69,.12); }
    .banner.night .badge { background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.14); }
    .banner .title { color: var(--bt); }
    .banner .subt { color: var(--bs); font-size: 13px; }
    .banner .room { position: absolute; right: 0; bottom: 10px; width: var(--sw); height: calc(80px * var(--sk, 1)); }
    .banner .ground { position: absolute; left: 0; right: 0; bottom: 0; height: 10px; background: #6b4a2e; box-shadow: inset 0 2px 0 #8fbf6a; }
    .banner.night .ground { background: #2e2116; box-shadow: inset 0 2px 0 #2c4a33; }
    /* The mini card's expand / collapse button: 24 px, frosted, 5 px from the banner's top right corner. */
    .banner .zoom { position: absolute; z-index: 2; top: 5px; right: 5px; width: 24px; height: 24px; margin: 0; color: #33506b;
                    background: rgba(255,255,255,.55); box-shadow: inset 0 0 0 1px rgba(255,255,255,.7); backdrop-filter: blur(4px); }
    .banner.night .zoom { color: #fff; background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.2); }
    .banner .zoom:hover { background: rgba(255,255,255,.75); color: #33506b; }
    .banner.night .zoom:hover { background: rgba(255,255,255,.22); color: #fff; }
    .banner .tt { min-width: 0; flex: 1 1 auto; }
    /* Status pill right after the title (see cpPlacePill). */
    .trow { display: flex; align-items: center; gap: 8px; min-width: 0; }
    .trow > .title { flex: 0 1 auto; min-width: 0; }
    .trow > .bpill, .trow > .pill { flex: none; max-width: none; }
    :host([hide-title]) .trow .title { visibility: hidden; }
    .head:has(.trow) { flex-wrap: nowrap; }
    .head:has(.trow)::after { content: none; }
    .bpill { display: inline-flex; align-items: center; gap: 4px; min-width: 0; box-sizing: border-box; overflow: hidden;
             white-space: nowrap; padding: 1px 8px; border-radius: 12px; font-size: 11px; font-weight: 500; line-height: 16px;
             background: color-mix(in srgb, var(--c) 18%, rgba(255,255,255,.78)); color: color-mix(in srgb, var(--c) 45%, #0d2a45); }
    .banner.night .bpill { background: color-mix(in srgb, var(--c) 30%, rgba(8,18,38,.55)); color: color-mix(in srgb, var(--c) 35%, #ffffff); }
    .bdot { width: 7px; height: 7px; border-radius: 50%; background: var(--c); flex: none; }
    .bpt { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
    [data-wrap] .trow { display: contents; }
    [data-wrap] .trow > .bpill, [data-wrap] .trow > .pill { order: 9; align-self: flex-start; max-width: 100%; margin-top: 3px; }
    .banner[data-wrap] .trow > .bpill { max-width: calc(100cqw - 80px); }
    [data-wrap] .subt { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    [data-dot] .bpill { padding: 0; background: none; }
    [data-dot] .bpt, [data-dot] .trow > .pill .pt { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
    [data-dot] .trow > .pill { padding: 0; width: 18px; height: 18px; justify-content: center; background: none; }
    [data-dot] .trow > .pill::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--c); }
    @container (max-width: 200px) {
      .bpill { padding: 0; background: none; }
      .bpt, .trow > .pill .pt { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
      .trow > .pill { padding: 0; width: 18px; height: 18px; justify-content: center; background: none; }
      .trow > .pill::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--c); }
    }
    /* The mini card: the banner alone, its readings as chips. */
    ha-card.bn { padding: 0; }
    ha-card.bn > .banner { margin: 0; --sw: min(230px, 50%); }
    /* Narrower cards: the scene is drawn smaller (75 %, 62 %, then 50 % of its height, its left part cropped). */
    @container (max-width: 420px) { .banner, ha-card.bn > .banner { --sw: 172px; --sk: .75; } }
    @container (max-width: 340px) { .banner, ha-card.bn > .banner { --sw: 129px; --sk: .62; } }
    @container (max-width: 260px) { .banner, ha-card.bn > .banner { --sw: 80px; --sk: .5; } }
    /* The chips that do not fit wrap to a second line, hidden: never a chip cut to "R…". */
    .banner .rs { display: flex; flex-wrap: wrap; gap: 4px; height: 20px; margin: 3px 0 0 -2px; min-width: 0; overflow: hidden; }
    .banner .r { flex: none; line-height: 20px; padding: 0 7px; color: var(--bt); background: rgba(255,255,255,.62); }
    .banner.night .r { background: rgba(10,20,40,.4); }
    .banner .ringb { position: absolute; inset: 0; }
  `;
}

// ── Editor ───────────────────────────────────────────────────────────────────
const cpSchema = (booleans) => (lang) => [
  { name: "area", selector: { area: {} } },
  { name: "temperature", selector: { entity: { domain: "sensor", device_class: "temperature" } } },
  { name: "moisture", selector: { entity: { domain: "sensor" } } },
  { name: "last_turned", selector: { entity: { domain: ["input_datetime", "input_button", "button", "sensor"] } } },
  { name: "started", selector: { text: {} } },
  { name: "outside", selector: { entity: { domain: "sensor", device_class: "temperature" } } },
  { name: "turn_action", selector: { entity: { domain: ["script", "input_button", "button", "automation", "scene"] } } },
  { name: "title", selector: { text: {} } },
  { name: "navigation_path", selector: { navigation: {} } },
  { name: "turn_every", selector: { number: { min: 1, max: 60, step: 1, mode: "box" } } },
  { name: "turn_every_hot", selector: { number: { min: 1, max: 30, step: 1, mode: "box" } } },
  { name: "duration", selector: { number: { min: 10, max: 730, step: 1, mode: "box" } } },
  { name: "moisture_min", selector: { number: { min: 0, max: 100, step: 1, mode: "box", unit_of_measurement: "%" } } },
  { name: "moisture_max", selector: { number: { min: 0, max: 100, step: 1, mode: "box", unit_of_measurement: "%" } } },
  ...rcBooleans(...booleans),
  {
    name: "illustration_theme",
    selector: { select: { mode: "dropdown", options: ["auto", "day", "night"].map((value) => ({ value, label: rcT(CP_I18N, lang, `ed_theme_${value}`) })) } },
  },
  ...rcAdvanced(CP_I18N, lang, "language"),
];

const CP_HELPERS = ["area", "temperature", "last_turned", "started", "outside", "turn_action", "turn_every", "turn_every_hot", "duration", "zoom", "language"];

const CompostCardEditor = rcEditor({
  card: CompostCard,
  helpers: CP_HELPERS,
  schema: cpSchema(["show_title", "show_subtitle", "illustration", "show_phases", "animations"]),
});

rcRegister(CompostCard, CompostCardEditor, "Compost Card", "A compost bin, illustrated: the core temperature and its phase, the moisture, when to turn it and how far it has matured");

// ── Mini card ────────────────────────────────────────────────────────────────
// The compost on two lines: a ring with the maturity around the badge, the title and the state, then the core
// temperature, the next turn and the moisture (when out of its range) as chips; the zoom button opens the full card.
class CompostMiniCard extends rcMini(
  CompostCard,
  "compost-mini-card",
  `
    .mini > .badge { position: relative; background: none; }
    .ringb { width: 40px; height: 40px; }
    .mini > .badge .ringb { position: absolute; inset: 0; pointer-events: none; }
  `,
) {
  getCardSize() {
    return this._zoomed ? super.getCardSize() : 1;
  }

  _drawMini(m) {
    const night = this._night();
    if (!this._changed(["mini", m.state, m.core, m.moisture, m.phase, m.nextIn, m.maturity, night, this._dark()])) return;
    const status = this._status(m);
    const chip = (text, id) => `<button class="r" data-id="${rcEsc(id || "")}" title="${rcEsc(text)}"><span>${rcEsc(text)}</span></button>`;
    const r = m.roles;
    const chips = m.none
      ? chip(this._t("no_compost"))
      : m.state === "offline"
        ? ""
        : [
            m.coreText != null && chip(m.coreText, r.temperature),
            m.nextIn != null && chip(`${this._t("t_next")} · ${this._next(m.nextIn)}`, r.last_turned),
            m.wet && m.wet !== "good" && chip(`${this._fmt(m.moisture)} % · ${this._t(`m_${m.wet}`)}`, r.moisture),
          ]
            .filter(Boolean)
            .join("");
    // The ring around the badge: the maturity (no arc at 0 %: a round cap alone would draw a dot).
    const pct = m.maturity == null ? 0 : m.maturity * 100;
    const L = 2 * Math.PI * 17;
    const ring = `<svg class="ringb" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="none" stroke="color-mix(in srgb, var(--c) 18%, transparent)" stroke-width="4"/>${pct > 0 ? `<circle cx="20" cy="20" r="17" fill="none" stroke="var(--c)" stroke-width="4" stroke-linecap="round" stroke-dasharray="${((L * pct) / 100).toFixed(1)} 999" transform="rotate(-90 20 20)"/>` : ""}</svg>`;
    const c = this._config;
    // `illustration: false`: the plain mini card, like the full card's plain header, the ring around its badge.
    const banner = c.illustration !== false;
    const drawn = banner
      ? this._fill(`lvl-${m.state} bn${this._dark() ? " dk" : ""}`, this._banner(m, chips ? `<div class="rs">${chips}</div>` : "", ring, m.none ? "" : status))
      : this._paintMini({ level: m.state, icon: "mdi:compost", status: m.none ? "" : status, chips, cls: this._dark() ? " dk" : "", ring, bindChips: false, title: m.name });
    if (!drawn) return;
    const root = this.shadowRoot;
    if (banner && c.navigation_path) rcBindNav(root.querySelector(".head"), c.navigation_path);
    for (const el of root.querySelectorAll(".r[data-id]")) if (el.dataset.id) el.addEventListener("click", () => rcMoreInfo(this, el.dataset.id));
    this._fitPill();
  }
}

const CompostMiniCardEditor = rcEditor({
  card: CompostMiniCard,
  helpers: CP_HELPERS,
  schema: cpSchema(["show_title", "show_subtitle", "illustration", "show_phases", "animations", "zoom"]),
});

rcRegister(CompostMiniCard, CompostMiniCardEditor, "Compost Mini Card", "The compost on two lines: its maturity as a ring, the core temperature and the next turn, with a zoom to the full card");
