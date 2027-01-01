# ha-compost-card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-compost-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-compost-card/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-compost-card/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-compost-card/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-compost-card/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-compost-card/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-compost-card)](https://github.com/juju35/ha-compost-card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-compost-card/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-compost-card/main/images/icon.svg" alt="Compost Card" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-compost-card">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

<p align="center">
  <a href="https://esphome.io"><img src="https://raw.githubusercontent.com/juju35/ha-compost-card/main/images/esphome.png" alt="ESPHome" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.home-assistant.io/integrations/zha/"><img src="https://raw.githubusercontent.com/juju35/ha-compost-card/main/images/zha.png" alt="ZHA" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.ecowitt.com"><img src="https://raw.githubusercontent.com/juju35/ha-compost-card/main/images/ecowitt.png" alt="Ecowitt" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.mi.com"><img src="https://raw.githubusercontent.com/juju35/ha-compost-card/main/images/xiaomi_ble.png" alt="Xiaomi" height="48"></a>
</p>

An illustrated Lovelace card for **compost bins**: the core temperature and its phase, the moisture, when the heap was last turned and when to turn it next, and how far it has matured.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-compost-card&category=plugin)

| Card | Type | What it shows |
|---|---|---|
| [Compost](#screenshots) | `custom:compost-card` | The core temperature, the moisture, the last and the next turn as tiles, the maturity bar (warm-up, hot, cooling, curing) with the day it should be ready, and a *Turned today* button, under the compost bin drawn in the garden. |
| [Compost mini](#compost-mini) | `custom:compost-mini-card` | The bin on two lines: the maturity as a ring around the badge, the core temperature and the next turn, with a zoom to the full card. |

| Turn it | Ready |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-compost-card/main/screenshots/compost-turn.png" alt="Hot phase, turn it" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-compost-card/main/screenshots/compost-ready.png" alt="Ready" width="400"> |

## Features

- **Should I turn it?** Four tiles answer it: the **core** temperature with its phase, the **moisture** (good, too dry or too wet against `moisture_min` / `moisture_max`), when it was **last turned** and when to turn it **next** — every `turn_every_hot` days in the hot phase, every `turn_every` days otherwise; *Today* and *Overdue 2 days* in amber
- **The phase**, from the core temperature and its daily means since the heap was started: **warm-up** until the core first reaches 45 °C, the **hot** phase while it stays above, then **cooling**, and **curing** once the core is within 5 °C of the air outside (`outside`) or the heap is past 60 % of its time
- **Maturity bar**: the four phases, the past and current ones filled, a marker at the heap's place in its phase, and the day it should be ready (*ready ~ mid-March*) from `started` and `duration`
- **Turned today**: one tap sets the `last_turned` input_datetime to today, presses its input_button, or runs `turn_action` (a script or a button)
- **Status**: turn it (the turn is due), too dry, too wet, hot phase, maturing, ready (past its `duration` and cooled down), unavailable
- **Illustrated header**: the slatted wooden bin with its lid propped open, the heap showing between the slats (green on top while fresh, darker and lower as it matures), the peelings on top, a probe thermometer whose needle shows the core temperature, a pitchfork and a bucket of peelings; **steam rises** from the heap in its hot phase; night with a dark theme
- **Auto-discovery**: give an `area` and the card finds its sensors — the temperature sensor named like a probe or a core, the moisture sensor, the *turned* input_datetime or input_button, the *started* input_datetime; without an area, the entities named *compost*; every role can be set by hand
- **Mini card**: the maturity as a ring around the badge, the state, the core temperature, the next turn and the moisture when it is out of its range; its zoom button opens the full card in place
- **Tap a tile** to open its sensor's details
- Visual editor for both cards, light and dark themes, 22 languages, no external dependency

## Supported integrations

Any temperature sensor in the heap works, with any moisture sensor and an input_datetime or input_button helper for the turns. Among the integrations that expose such sensors:

| | Integration | What the cards show |
|:---:|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-compost-card/main/images/esphome.png" alt="ESPHome" width="16"> | [ESPHome](https://www.home-assistant.io/integrations/esphome/) (built in) | A waterproof DS18B20 probe for the core, a capacitive soil moisture sensor |
| <img src="https://raw.githubusercontent.com/juju35/ha-compost-card/main/images/zha.png" alt="ZHA" width="16"> | [ZHA](https://www.home-assistant.io/integrations/zha/) (built in) | Zigbee soil moisture and temperature probes, also through Zigbee2MQTT |
| <img src="https://raw.githubusercontent.com/juju35/ha-compost-card/main/images/ecowitt.png" alt="Ecowitt" width="16"> | [Ecowitt](https://www.home-assistant.io/integrations/ecowitt/) (built in) | WN34 temperature probes and WH51 soil moisture sensors |
| <img src="https://raw.githubusercontent.com/juju35/ha-compost-card/main/images/xiaomi_ble.png" alt="Xiaomi" width="16"> | [Xiaomi BLE](https://www.home-assistant.io/integrations/xiaomi_ble/) (built in) | Plant sensors (moisture and temperature) over Bluetooth |
| | [Input datetime](https://www.home-assistant.io/integrations/input_datetime/) / [Input button](https://www.home-assistant.io/integrations/input_button/) (built in) | The day it was last turned and the day it was started |

## Prerequisites

- Home Assistant 2024.8 or later
- A temperature sensor in the heap; for the turns, an [input_datetime](https://www.home-assistant.io/integrations/input_datetime/) (date only is enough) or an [input_button](https://www.home-assistant.io/integrations/input_button/)
- For the phase: the recorder keeping the temperature's statistics (a `state_class: measurement` sensor, as probes usually are)

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-compost-card&category=plugin)

Then click **Install** and restart Home Assistant.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-compost-card` — Type: **Dashboard**
3. Open **Compost Card** and click **Install**
4. Clear your browser cache and refresh

The Marketplace registers the dashboard resource for you: `/local/community/ha-compost-card/ha-compost-card.js`.

### Manual

1. Download `ha-compost-card.js` and the `ha-compost-card.i18n.*.js` translation files from the [latest release](https://github.com/juju35/ha-compost-card/releases/latest)
2. Copy them all to `/config/www/` (without the translation files, the cards show in English)
3. Go to **Settings → Dashboards → Resources** → Add resource:
   - URL: `/local/ha-compost-card.js`
   - Type: **JavaScript Module**
4. Clear your browser cache and refresh
<!-- ha-marketplace:exclude-end -->

## Configuration

Every option is in the visual editor. In YAML:

```yaml
# The sensors of the garden, found by themselves
type: custom:compost-card
area: garden
outside: sensor.outdoor_temperature

# Every role by hand, a heap started on 1 November that takes 150 days
type: custom:compost-card
temperature: sensor.compost_probe_temperature
moisture: sensor.compost_soil_moisture
last_turned: input_datetime.compost_last_turned
started: "2026-11-01"
duration: 150
turn_every: 10
turn_every_hot: 4

# Two lines on a phone dashboard
type: custom:compost-mini-card
area: garden
```

A helper for the turns, in `configuration.yaml` (or **Settings → Devices & services → Helpers → Date and/or time**, date only):

```yaml
input_datetime:
  compost_last_turned:
    name: Compost last turned
    has_date: true
    has_time: false
```

| Option | Type | Default | Description |
|---|---|---|---|
| `area` | string | | Both: the area whose sensors the card finds by itself |
| `temperature` | string | found in `area` | Both: the core temperature sensor (the probe in the heap) |
| `moisture` | string | found in `area` | Both: the moisture sensor (%) |
| `last_turned` | string | found in `area` | Both: an input_datetime, an input_button (its last press) or a timestamp sensor |
| `started` | string | found in `area` | Both: when the heap was started — an input_datetime, or a date such as `2026-11-01` |
| `outside` | string | | Both: the temperature outside, which tells when the core has cooled to the air (curing) |
| `turn_action` | string | | Both: a script, a button or an automation run by *Turned today* (else the `last_turned` helper is set) |
| `turn_every` | number | `7` | Both: days between two turns out of the hot phase |
| `turn_every_hot` | number | `4` | Both: days between two turns in the hot phase |
| `duration` | number | `120` | Both: days from the start to ready compost |
| `moisture_min` | number | `40` | Both: below this (%), too dry |
| `moisture_max` | number | `60` | Both: above this (%), too wet |
| `title` | string | `Compost` | Card title |
| `show_title` | boolean | `true` | Both: show the title |
| `show_subtitle` | boolean | `true` | Both: the phase and the day under the title |
| `show_phases` | boolean | `true` | Both: the maturity bar |
| `navigation_path` | string | | Both: a tap on the header opens this dashboard path |
| `illustration` | boolean | `true` | Both: the illustrated header (`false`: the classic header) |
| `illustration_theme` | string | `auto` | Both: `auto` (follows the Home Assistant theme: night with a dark theme, day with a light theme), `day` or `night` |
| `animations` | boolean | `true` | Both: the steam rising in the hot phase. `false` stops everything that moves in this card, its transitions too |
| `zoom` | boolean | `true` | Mini card: the zoom button |
| `language` | string | Home Assistant's | Advanced: one of the [languages](#translations) |

## Screenshots

| Hot phase, turn it | Cooling | Ready |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-compost-card/main/screenshots/compost-turn.png" alt="Hot phase, turn it" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-compost-card/main/screenshots/compost-cooling.png" alt="Cooling" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-compost-card/main/screenshots/compost-ready.png" alt="Ready" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-compost-card/main/screenshots/compost-turn-dark.png" alt="Hot phase, turn it, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-compost-card/main/screenshots/compost-cooling-dark.png" alt="Cooling, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-compost-card/main/screenshots/compost-ready-dark.png" alt="Ready, dark" width="400"> |

| Too dry | Narrow |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-compost-card/main/screenshots/compost-dry.png" alt="Too dry" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-compost-card/main/screenshots/compost-narrow.png" alt="Narrow" width="300"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-compost-card/main/screenshots/compost-dry-dark.png" alt="Too dry, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-compost-card/main/screenshots/compost-narrow-dark.png" alt="Narrow, dark" width="300"> |

### Animations

**Steam**: in the hot phase, steam rises from the heap, three wisps one after the other (still with `animations: false`, or when the system asks for reduced motion; out of the hot phase nothing moves).

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-compost-card/main/screenshots/compost-steam.gif" alt="Steam animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-compost-card/main/screenshots/compost-steam-dark.gif" alt="Steam animation, dark" width="400"> |

### Compost mini

| Turn it | Ready | Zoomed in |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-compost-card/main/screenshots/compost-mini-turn.png" alt="Mini, turn it" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-compost-card/main/screenshots/compost-mini-ready.png" alt="Mini, ready" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-compost-card/main/screenshots/compost-mini-zoom.png" alt="Mini, zoomed in" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-compost-card/main/screenshots/compost-mini-turn-dark.png" alt="Mini, turn it, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-compost-card/main/screenshots/compost-mini-ready-dark.png" alt="Mini, ready, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-compost-card/main/screenshots/compost-mini-zoom-dark.png" alt="Mini, zoomed in, dark" width="400"> |

## How it works

- **Sensors**: each role's entity from the config, else from `area` (the entity's area or its device's): the temperature sensor named like a probe or a core (*core*, *probe*, *cœur*, *sonde*, *heap*…), else the area's first temperature sensor; the first moisture or humidity sensor; an input_datetime or button named like a turn (*turn*, *retourné*, *gewendet*…); an input_datetime named like a start. Without an area, the entities named *compost* are looked through. Hidden and diagnostic entities are left out
- **Phase**: from the core now and its daily means since `started` (`recorder/statistics_during_period`, period `day`; 31 days without a start), fetched at first, every hour and on a new day — hot from 45 °C; before any hot day, warm-up; after it, cooling, then curing once the core is within 5 °C of `outside` or the heap is past 60 % of `duration`. A °F sensor is read in °C for these rules
- **Turns**: the next turn is `turn_every_hot` days after the last one in the hot phase, `turn_every` otherwise; days are counted from midnight to midnight
- **Ready**: `started` + `duration`; the status turns to *Ready* once that day is past and the heap is out of its hot phase
- **Turned today**: `input_datetime.set_datetime` (date, time or both, as the helper has), `input_button.press` / `button.press`, `script.turn_on`, `automation.trigger` — a timestamp sensor cannot be set, so no button then
- **Refresh**: the card redraws on each change of its sensors; the history is fetched again every hour and on a new day

## Development

```bash
npm install
npm run build        # stamps the version of package.json into dist/ha-compost-card.js
npm run check        # builds and checks the bundle (run in CI)
npm test             # unit tests
npm run screenshots  # renders the cards with a mock compost bin into screenshots/ (and the GIFs, needs ffmpeg)
```

The source is split into ES modules under `src/shared/` (entry `src/shared/index.js`) and the card in `src/compost-card.js`; `npm run build` assembles them (`scripts/bundle.mjs`) into the single file the Marketplace serves.

`dist/` is not committed: `npm run build` creates it locally, CI builds it on every push, and the release workflow attaches the built files to the release, which is where the Marketplace installs them from. The screenshots are rendered by the **Screenshots** workflow on each pull request and committed to its branch by the screenshots bot.

### Releasing

1. Bump `version` in `package.json` and run `npm install` so that `package-lock.json` follows
2. Add a `## <version> - <date>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-compost-card/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`): it builds the card, creates the tag and the GitHub release with the changelog sections as notes, and attaches `ha-compost-card.js` and its translation files

## Translations

The card's texts follow the language of Home Assistant. Currently supported:

| Language | Code |
|---|---|
| Français | `fr` |
| English | `en` |
| Deutsch | `de` |
| Español | `es` |
| Српски | `sr` |
| Srpski (latinica) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (Portugal) | `pt` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

Contributions for additional languages are welcome!

## License

[MIT](https://github.com/juju35/ha-compost-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
