import test from "node:test";
import assert from "node:assert/strict";
import { createSearch } from "../../src/state.js";

test("newer forecasts win even when cancellation is ignored", async () => {
  const events = [];
  const slow = Promise.withResolvers();
  let signal;
  const run = createSearch(
    {
      search: async (label) => [{ label }],
      forecast: ({ label }, s) => {
        if (label === "Rome") {
          signal = s;
          return slow.promise;
        }
        return label;
      },
    },
    (state) => events.push(state),
  );
  const first = run("Rome");
  await Promise.resolve();
  await run("Tokyo");
  slow.resolve("Rome");
  await first;
  assert.ok(signal.aborted);
  assert.deepEqual(
    events.map((s) => s.phase),
    ["loading", "loading", "ready"],
  );
  assert.equal(events.at(-1).model, "Tokyo");
});

test("validation cancels a pending lookup and suppresses late errors", async () => {
  const slow = Promise.withResolvers();
  let state;
  const run = createSearch({ search: () => slow.promise }, (s) => (state = s));
  const pending = run("London");
  await run(" ");
  slow.reject(new Error("Offline"));
  await pending;
  assert.equal(state.phase, "invalid");
});

test("ambiguous cities wait for a choice and retry that location", async () => {
  const places = [{ label: "Paris, TX" }, { label: "Paris, France" }];
  let state;
  let failed = false;
  const run = createSearch(
    {
      search: async (q) => (q === "Paris" ? places : []),
      forecast: async (p) => {
        if (!failed) {
          failed = true;
          throw new Error("Offline");
        }
        return p;
      },
    },
    (s) => (state = s),
  );
  await run("Unknown");
  assert.equal(state.phase, "empty");
  await run(" Paris ");
  assert.equal(state.phase, "choose");
  await run(state.query, state.places[1]);
  assert.equal(state.message, "Offline");
  await state.retry();
  assert.equal(state.model, places[1]);
});
