# Changelog

## 1.0.4 - 2027-01-01

### Fixes
- **`animations: false`** stops everything that moves in the card: its transitions too, and what still moved outside the illustrated header. Its states and its buttons stay.

### Performance
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster. Nothing else changes.

## 1.0.3 - 2026-12-27

### Fixes
- With the classic header (`illustration: false`), a page scrolled to its end no longer moves up when the card is drawn again.
- When a value changes, the card is updated in place instead of being written again: hover, focus, scroll and animations are kept.

## 1.0.2 - 2026-12-27

### Performance
- The card is no longer written again when an update changes nothing it shows, such as a sensor's last decimals.

## 1.0.1 - 2026-12-26

### Fixes
- The dashboard no longer jumps back up when the card is drawn again.

## 1.0.0 - 2026-12-20

### Features
- **Compost Card** (`custom:compost-card`): a compost bin, illustrated. Four tiles answer « should I turn it? » — the **core temperature** with its phase, the **moisture** (good, too dry or too wet), when the heap was **last turned** and when to turn it **next** (every 4 days in the hot phase, every 7 days otherwise, both configurable).
- **Phase and maturity**: warm-up, hot (from 45 °C), cooling and curing, from the core temperature and the recorder's daily means since the heap was started; a maturity bar with the heap's place in its phase and the day it should be ready (`started` + `duration`).
- **Turned today**: sets the `last_turned` input_datetime to today, presses its input_button, or runs `turn_action`.
- **Illustrated header**: the slatted bin with its lid propped open, the heap darker and lower as it matures, a probe thermometer whose needle shows the core temperature, steam rising in the hot phase; night with a dark theme.
- **Auto-discovery** of the sensors in an `area` (or by name), every role settable by hand.
- **Compost Mini Card** (`custom:compost-mini-card`): the maturity as a ring, the core temperature, the next turn and the moisture when out of range, with a zoom to the full card.
- Visual editor for both cards, light and dark themes, 22 languages.
