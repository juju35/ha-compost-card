// Renders the compost cards with a mock compost bin and saves the README screenshots.
// Usage: npm install && npm run build && node scripts/screenshots/compost.mjs
// Renders compost-turn, compost-cooling, compost-ready, compost-dry, compost-narrow, compost-mini-turn,
// compost-mini-ready and compost-mini-zoom, each with its -dark twin (the steam GIFs: animations.mjs).
import { pair, shoot } from "./harness.mjs";
import { pageScript, setup } from "./mock.mjs";

// Stills: animations: false stills the steam, so a capture only changes when the card does.
const still = (file, s) => pair(file, { ...s, config: { animations: false, ...s.config } });
const scenes = ["turn", "cooling", "ready", "dry"].flatMap((scene) => still(scene, { scene }));
await shoot({ prefix: "compost", tag: "compost-card", shots: [...scenes, ...still("narrow", { scene: "turn", width: 300 })], setup, ws: pageScript() });
await shoot({
  prefix: "compost-mini",
  tag: "compost-mini-card",
  shots: [...still("turn", { scene: "turn" }), ...still("ready", { scene: "ready" }), ...still("zoom", { scene: "turn", open: ".zoom" })],
  setup,
  ws: pageScript(),
});
