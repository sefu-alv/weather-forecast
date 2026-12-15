import test from "node:test";
import assert from "node:assert/strict";
import { city } from "../../src/query.js";
test("international city names", () => {
  assert.equal(city(" 東京 "), "東京");
  assert.equal(city(" "), "");
  assert.equal(city("a".repeat(101)), "");
});
