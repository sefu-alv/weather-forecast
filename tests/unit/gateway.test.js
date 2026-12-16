import test from "node:test";
import assert from "node:assert/strict";
import { gateway } from "../../server/gateway.js";
import { weather } from "../e2e/mock.js";

async function get(handler, url) {
  const res = {
    writeHead(status) {
      this.status = status;
    },
    end(body) {
      this.body = JSON.parse(body);
    },
  };
  await handler({ method: "GET", url }, res);
  return [res.status, res.body];
}
test("gateway validates searches, caches responses and uses fixed WeatherAPI routes", async () => {
  const calls = [];
  const handler = gateway({
    key: "dummy",
    days: 5,
    request: async (url, opts) => {
      calls.push([url, opts.redirect]);
      return Response.json(url.pathname.endsWith("search.json") ? [] : weather);
    },
  });
  assert.equal((await get(handler, "/api/forecast/no"))[0], 404);
  assert.equal((await get(handler, "/api/locations?q=123"))[0], 400);
  for (let i = 0; i < 2; i++)
    assert.deepEqual(await get(handler, "/api/locations?q=São+Paulo"), [
      200,
      [],
    ]);
  assert.deepEqual(await get(handler, "/api/forecast/123"), [200, weather]);
  assert.equal(calls.length, 2);
  const [[search], [forecast, redirect]] = calls;
  assert.equal(search.searchParams.get("q"), "São Paulo");
  assert.equal(
    forecast.origin + forecast.pathname,
    "https://api.weatherapi.com/v1/forecast.json",
  );
  assert.equal(forecast.searchParams.get("q"), "id:123");
  assert.equal(forecast.searchParams.get("days"), "5");
  assert.equal(forecast.searchParams.get("key"), "dummy");
  assert.equal(redirect, "error");
});
test("gateway hides credentials and handles quota and malformed data", async () => {
  const path = "/api/locations?q=London";
  assert.deepEqual(await get(gateway({}), path), [503, {}]);
  for (const [request, status] of [
    [
      () =>
        Response.json(
          { error: { code: 2007, message: "dummy" } },
          { status: 403 },
        ),
      429,
    ],
    ...[2006, 2008].map((code) => [
      () =>
        Response.json({ error: { code, message: "dummy" } }, { status: 401 }),
      503,
    ]),
    [() => Response.json({ key: "dummy" }), 502],
    [
      () => {
        throw Error("dummy");
      },
      502,
    ],
  ]) {
    assert.deepEqual(await get(gateway({ key: "dummy", request }), path), [
      status,
      {},
    ]);
  }
});
