import test from "node:test";
import assert from "node:assert/strict";
import { normalize } from "../../src/api.js";
import { weather } from "../e2e/mock.js";
test("imperial conditions and provider days in local time", () => {
  const model = normalize({ zone: "Europe/London" }, weather);
  assert.equal(model.hours.length, 8);
  assert.equal(model.hours[0].time, "1:00 PM");
  assert.equal(model.days.length, 5);
  assert.equal(model.temp, 72);
  assert.equal(model.precip, 0);
  const partial = structuredClone(weather);
  partial.hourly[0].Temperature.Unit = "C";
  assert.equal(normalize({ zone: "UTC" }, partial).hours[0].temp, null);
  delete partial.current[0].Wind;
  assert.equal(normalize({ zone: "UTC" }, partial).wind, null);
  assert.throws(() => normalize({}, {}));
});
