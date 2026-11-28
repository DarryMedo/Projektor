// Headless tests for the three curators (Node ≥ 18, no packages).
//   node tools/kurator/test.mjs            run self-tests, golden prompts/rows and cross-curator station tests
//   node tools/kurator/test.mjs --update   rewrite tools/kurator/golden/* from the current code (review the diff!)
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const CORE = ["data", "format", "state", "form", "prompt", "import", "station", "selftest", "boot"];
const PAGES = [["projector", "projector.js"], ["sensor", "sensor.js"], ["pc", "pc.js"]];
const NOW = "2026-11-28T12:00:00Z";
const UPDATE = process.argv.includes("--update");
let failures = 0, passed = 0;
const fail = (msg) => { failures++; console.log("  ✗ " + msg); };
const ok = () => { passed++; };

function load(file) {
  const src = CORE.map((n) => readFileSync(join(HERE, "core", n + ".js"), "utf8")).join("\n") + "\n" +
    readFileSync(join(HERE, file), "utf8") +
    "\nreturn {PAGE,initEngine,runSelftests,stationGroups,applyPatch,readSaved,memStore,merge};";
  const api = new Function("CURATOR_NOW", src)(NOW);
  api.initEngine();
  return api;
}
const norm = (p) => p.replace(/^- Brief generated: \d{4}-\d{2}-\d{2}\.$/m, "- Brief generated: <DATE>.");
const rowsOf = (D) => D.rows.map((r) => ({ k: r.k, v: r.v, type: r.type, how: r.how, why: r.why }));

function golden(name, actual) {
  const path = join(HERE, "golden", name);
  if (UPDATE || !existsSync(path)) { writeFileSync(path, actual); console.log("  wrote golden/" + name); ok(); return; }
  const expected = readFileSync(path, "utf8");
  if (expected === actual) return ok();
  const a = expected.split("\n"), b = actual.split("\n");
  const i = a.findIndex((line, j) => line !== b[j]);
  fail(`golden/${name} differs at line ${i + 1}:\n      expected: ${a[i]}\n      actual:   ${b[i]}`);
}

const apis = {};
for (const [cat, file] of PAGES) {
  console.log(`${cat} (${file})`);
  const api = (apis[cat] = load(file));
  const res = api.runSelftests();
  res.forEach((r) => (r.ok ? ok() : fail(`selftest: ${r.name}${r.detail !== undefined ? " — " + r.detail : ""}`)));
  console.log(`  self-tests: ${res.filter((r) => r.ok).length}/${res.length}`);
  for (const [preset, make] of [["gallery", () => api.PAGE.presets[0].state()], ["blank", () => api.PAGE.blank()]]) {
    const s = make(); s.purchase = "2026-11";
    const D = api.PAGE.derive(s);
    golden(`${cat}-${preset}.md`, norm(api.PAGE.buildPrompt(s, D)) + "\n");
    golden(`${cat}-${preset}.rows.json`, JSON.stringify(rowsOf(D), null, 1) + "\n");
  }
}

// Cross-curator station context: real exports from one page feed the import mappings of another.
console.log("station context (cross-page)");
const exportOf = (cat) => { const a = apis[cat], s = a.PAGE.presets[0].state(); return { at: NOW, values: a.PAGE.stationExport(s, a.PAGE.derive(s)) }; };
const station = { version: 1, projector: exportOf("projector"), sensor: exportOf("sensor"), pc: exportOf("pc") };
const groupsFor = (cat) => { const a = apis[cat], s = Object.assign(a.PAGE.blank(), { notes: "n", retailers: "r" }); return { a, s, g: a.stationGroups(station, s) }; };
const check = (cond, msg) => (cond ? ok() : fail(msg));
{
  const { a, s, g } = groupsFor("sensor");
  const by = (id) => (g.find((x) => x.id === id) || { patch: {} }).patch;
  check(by("zone").zoneW === 5.33, "projector → sensor: zone width 5.33 m");
  check(by("modes").tr_skeleton === true, "projector → sensor: interactive → skeleton");
  check(by("host").hostOS === "linux" && by("host").host === "cpu", "pc → sensor: host OS linux, x86 without GPU");
  let t = s; g.forEach((x) => (t = a.applyPatch(t, x.patch)));
  check(t.notes === "n" && t.retailers === "r", "sensor: adopting everything keeps notes/retailers");
}
{
  const { a, s, g } = groupsFor("pc");
  const by = (id) => (g.find((x) => x.id === id) || { patch: {} }).patch;
  check(by("outputs").outW === 1920 && by("outputs").outH === 1080, "projector → pc: 1080p output");
  check(by("ops").hpd === 10 && by("ops").operator === "unattended", "projector → pc: operation");
  check(by("os").osPref === "linux" && by("tracking").tracking === "cpu" && by("sensors").usbSensors === 1, "sensor → pc: OS, tracking, USB sensors");
  let t = s; g.forEach((x) => (t = a.applyPatch(t, x.patch)));
  check(t.notes === "n" && t.retailers === "r" && t.life === 7, "pc: adopting everything keeps notes/retailers");
}
check(apis.projector.stationGroups(station, apis.projector.PAGE.blank()).length === 0, "projector: no incoming mappings");

console.log(`\n${failures ? "FAILED" : "OK"} — ${passed} passed, ${failures} failed`);
process.exit(failures ? 1 : 0);
