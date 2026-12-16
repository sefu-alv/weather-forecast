import test from "node:test";
import assert from "node:assert/strict";
import { normalize } from "../../src/api.js";
import { weather } from "../e2e/mock.js";

const place = { label: "London" };

test("imperial conditions and future hours in the forecast location", () => {
  const model = normalize(place, weather);
  assert.equal(model.hours.length, 8);
  assert.equal(model.hours[0].time, "2:00 PM");
  assert.equal(model.hours[0].temp, 74);
  assert.equal(model.days.length, 5);
  assert.match(model.days[0].date, /Jun 15/);
  assert.equal(model.days[0].high, 76);
  assert.equal(model.days[0].low, 59);
  assert.equal(model.temp, 72);
  assert.equal(model.precip, 0);
});

test("future hours continue into the next day on shorter plans", () => {
  const late = structuredClone(weather);
  late.forecast.forecastday.length = 3;
  late.location.localtime_epoch =
    late.forecast.forecastday[0].hour[22].time_epoch;
  const model = normalize(place, late);
  assert.equal(model.days.length, 3);
  assert.equal(model.hours.length, 8);
  assert.equal(model.hours[1].time, "12:00 AM");
});

test("missing readings stay unavailable", () => {
  const partial = structuredClone(weather);
  delete partial.forecast.forecastday[0].hour[14].temp_f;
  delete partial.current.wind_mph;
  const model = normalize(place, partial);
  assert.equal(model.hours[0].temp, null);
  assert.equal(model.wind, null);
  assert.throws(() => normalize(place, {}));
});
