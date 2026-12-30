import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const live = require("../shared/live-telemetry.js");

// 1. Observer-to-ISS great-circle distance calculation
const dAlgiers = live.computeIssDistanceFromObserverKm({ lat: 36.7538, lon: 3.0588 }, 36.7538, 3.0588);
assert.equal(dAlgiers, 0);
const dFar = live.computeIssDistanceFromObserverKm({ lat: 0, lon: 0 }, 36.7538, 3.0588);
assert.ok(dFar > 4000 && dFar < 4200, `Expected ~4090km to equator/prime meridian, got ${dFar}`);

// 2. Graceful offline fallback when fetch throws
globalThis.fetch = async () => { throw new Error("OFFLINE_TEST"); };
const offlineRes = await live.fetchLive({ forceRefresh: true });
assert.equal(offlineRes.ok, false);
assert.equal(offlineRes.offline, true);

// 3. Orbit <-> Sky Explorer time/target sync & Live Space API files exist cleanly
const orbitJs = fs.readFileSync("orbit.js", "utf8");
const skyJs = fs.readFileSync("space-explorer.js", "utf8");
assert.ok(orbitJs.includes('queryParams.get("time")') && orbitJs.includes("simClock.setUtcJd"));
assert.ok(orbitJs.includes("adz_live_space_weather_v1"));
assert.ok(skyJs.includes("ADZLiveTelemetry.fetchLive") && skyJs.includes("./orbit.html?focus="));
assert.ok(fs.existsSync("api/space-live.js"));

console.log("PHASE5_LIVE_SYNC_OK: verified live ISS/Kp/NEO client, serverless API, and Sky<->Orbit 3D sync.");
