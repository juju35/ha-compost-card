// The mock garden of the screenshots and animations: a compost bin with a core temperature probe, a moisture sensor,
// the day it was last turned and the day it was started (input_datetime), the temperature outside, and the recorder's
// daily means of the core temperature since it was started. The clock is fixed, so that a capture only changes when the
// card does.
const st = (entity_id, state, attributes = {}) => ({ entity_id, state, attributes, last_changed: "2026-12-01T00:00:00Z" });

const NOW = new Date(2026, 11, 20, 15, 30).getTime();
const midnight = (offset) => new Date(2026, 11, 20 + offset).getTime();
const pad = (n) => String(n).padStart(2, "0");
const dateOnly = (id, offset, name) => {
  const d = new Date(midnight(offset));
  return st(id, `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, {
    has_date: true,
    has_time: false,
    year: d.getFullYear(),
    month: d.getMonth() + 1,
    day: d.getDate(),
    timestamp: Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 1000,
    friendly_name: name,
  });
};

// `scene`: turn (hot phase, the turn due today), hot (turned yesterday), cooling, ready (cured, past its 120 days),
// dry (moisture too low).
const SCENES = {
  turn: { core: 58, moisture: 55, turned: -4, started: -17 },
  hot: { core: 61, moisture: 52, turned: -1, started: -12 },
  cooling: { core: 36, moisture: 48, turned: -3, started: -55 },
  ready: { core: 11, moisture: 45, turned: -9, started: -125 },
  dry: { core: 49, moisture: 31, turned: -2, started: -24 },
};

// The core's daily means since the start: a warm-up, the hot phase, then the cooling towards the air outside (8 °C).
const series = (v) => {
  const n = -v.started + 1;
  return Array.from({ length: n }, (_, i) => {
    const t = i < 4 ? 14 + i * 12 : i < 30 ? 58 + 4 * Math.sin(i * 1.3) : Math.max(9, 58 - (i - 30) * 0.6);
    return { start: midnight(i - n + 1), end: midnight(i - n + 2), mean: Math.round(t * 10) / 10 };
  });
};

export const pageScript = () => `(() => {
  const N = ${NOW};
  const R = Date;
  window.Date = class extends R {
    constructor(...a) { super(...(a.length ? a : [N])); }
    static now() { return N; }
  };
  window.__ws = async function (msg) {
    return msg.type === "recorder/statistics_during_period" ? (this.__ws?.stats ?? null) : null;
  };
})();`;

export const setup = (s) => {
  const v = SCENES[s.scene];
  const ids = { temperature: "sensor.compost_core_temperature", moisture: "sensor.compost_moisture", last_turned: "input_datetime.compost_last_turned", started: "input_datetime.compost_started" };
  return {
    hass: {
      language: "en",
      locale: { language: "en" },
      areas: { garden: { area_id: "garden", name: "Garden" } },
      devices: { probe: { id: "probe", area_id: "garden" } },
      entities: {
        [ids.temperature]: { entity_id: ids.temperature, device_id: "probe", platform: "esphome" },
        [ids.moisture]: { entity_id: ids.moisture, device_id: "probe", platform: "esphome" },
        [ids.last_turned]: { entity_id: ids.last_turned, area_id: "garden", platform: "input_datetime" },
        [ids.started]: { entity_id: ids.started, area_id: "garden", platform: "input_datetime" },
      },
      states: {
        [ids.temperature]: st(ids.temperature, String(v.core), { unit_of_measurement: "°C", device_class: "temperature", friendly_name: "Compost core temperature", state_class: "measurement" }),
        [ids.moisture]: st(ids.moisture, String(v.moisture), { unit_of_measurement: "%", device_class: "moisture", friendly_name: "Compost moisture" }),
        [ids.last_turned]: dateOnly(ids.last_turned, v.turned, "Compost last turned"),
        [ids.started]: dateOnly(ids.started, v.started, "Compost started"),
        "sensor.outdoor_temperature": st("sensor.outdoor_temperature", "8", { unit_of_measurement: "°C", device_class: "temperature", friendly_name: "Outdoor temperature" }),
      },
      __ws: { stats: { [ids.temperature]: series(v) } },
    },
    config: { area: "garden", outside: "sensor.outdoor_temperature", ...s.config },
    open: s.open,
  };
};
