// A mock Home Assistant with a compost bin in the garden: a core temperature probe, a moisture sensor, the day it was
// last turned and the day it was started (input_datetime), the temperature outside, and callWS answering the recorder's
// daily means of the core temperature: a heap that warmed up and is in its hot phase.
export const st = (entity_id, state, attributes = {}) => ({ entity_id, state, attributes, last_changed: "2026-01-01T00:00:00Z" });

export const DAY = 24 * 3.6e6;
export const midnight = (now, offset = 0) => {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + offset);
  return d.getTime();
};
const pad = (n) => String(n).padStart(2, "0");
// An input_datetime with a date only, `offset` days from `now`.
export const dateOnly = (id, now, offset) => {
  const d = new Date(midnight(now, offset));
  return st(id, `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, {
    has_date: true,
    has_time: false,
    year: d.getFullYear(),
    month: d.getMonth() + 1,
    day: d.getDate(),
    timestamp: Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 1000,
    friendly_name: id,
  });
};

// The core's daily means, oldest first: a warm-up then the hot phase (°C).
export const CORE = [14, 22, 35, 48, 57, 63, 61, 55, 49, 58, 62, 59, 52, 47, 56, 60, 58];

export const makeHass = ({ now = Date.now(), core = "58", moisture = "55", turned = -6, started = -17, rows = CORE, ws = true, ...overrides } = {}) => {
  const hass = {
    language: "en",
    locale: { language: "en" },
    themes: { darkMode: false },
    areas: { garden: { area_id: "garden", name: "Garden" } },
    devices: { probe: { id: "probe", area_id: "garden" } },
    entities: {
      "sensor.compost_core_temperature": { entity_id: "sensor.compost_core_temperature", device_id: "probe", platform: "esphome" },
      "sensor.compost_moisture": { entity_id: "sensor.compost_moisture", device_id: "probe", platform: "esphome" },
      "input_datetime.compost_last_turned": { entity_id: "input_datetime.compost_last_turned", area_id: "garden", platform: "input_datetime" },
      "input_datetime.compost_started": { entity_id: "input_datetime.compost_started", area_id: "garden", platform: "input_datetime" },
      "sensor.outdoor_temperature": { entity_id: "sensor.outdoor_temperature", platform: "met" },
    },
    states: {
      "sensor.compost_core_temperature": st("sensor.compost_core_temperature", core, { unit_of_measurement: "°C", device_class: "temperature", friendly_name: "Compost core temperature" }),
      "sensor.compost_moisture": st("sensor.compost_moisture", moisture, { unit_of_measurement: "%", device_class: "moisture", friendly_name: "Compost moisture" }),
      "input_datetime.compost_last_turned": dateOnly("input_datetime.compost_last_turned", now, turned),
      "input_datetime.compost_started": dateOnly("input_datetime.compost_started", now, started),
      "sensor.outdoor_temperature": st("sensor.outdoor_temperature", "8", { unit_of_measurement: "°C", device_class: "temperature", friendly_name: "Outdoor temperature" }),
    },
    calls: [],
    ws: [],
    callService(domain, service, data) {
      this.calls.push([domain, service, data]);
    },
    ...overrides,
  };
  if (ws)
    hass.callWS = async (msg) => {
      hass.ws.push(msg);
      if (msg.type !== "recorder/statistics_during_period") return null;
      const id = msg.statistic_ids[0];
      if (id !== "sensor.compost_core_temperature") return { [id]: [] };
      return { [id]: rows.map((mean, i) => ({ start: midnight(now, i - rows.length + 1), end: midnight(now, i - rows.length + 2), mean })) };
    };
  return hass;
};
