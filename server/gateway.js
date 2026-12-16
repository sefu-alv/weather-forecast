import { city } from "../src/query.js";

export function gateway({ key, days = 3, request = fetch }) {
  if (![3, 5].includes(days)) throw Error("WEATHERAPI_DAYS must be 3 or 5");
  const cache = new Map();
  // Single-process budget across all clients, including behind a reverse proxy.
  let remaining = 30;
  let reset = Date.now() + 60000;
  return async (req, res) => {
    function send(status, data = {}) {
      res.writeHead(status, {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      });
      res.end(JSON.stringify(data));
    }
    try {
      if (req.method !== "GET") return send(405);
      const url = new URL(req.url, "http://localhost");
      const search = url.pathname === "/api/locations";
      const id = url.pathname.match(/^\/api\/forecast\/([1-9]\d{0,14})$/)?.[1];
      if (!search && !id) return send(404);
      const q = search ? city(url.searchParams.get("q") ?? "") : "id:" + id;
      if (!q || /[\p{Cc}]/u.test(q)) return send(400);
      if (!key) return send(503);
      const token = JSON.stringify([search, q]);
      const now = Date.now();
      for (const [k, v] of cache) if (v.expires <= now) cache.delete(k);
      if (cache.has(token)) return send(200, cache.get(token).data);
      if (now >= reset) {
        remaining = 30;
        reset = now + 60000;
      }
      if (remaining <= 0) return send(429);
      remaining--;
      const upstream = new URL(
        search ? "search.json" : "forecast.json",
        "https://api.weatherapi.com/v1/",
      );
      upstream.search = new URLSearchParams({
        key,
        q,
        ...(search ? {} : { days }),
      });
      const response = await request(upstream, {
        redirect: "error",
        signal: AbortSignal.timeout(8000),
      });
      if (response.status === 429) return send(429);
      const data = await response.json();
      if (!response.ok) {
        if (search && data?.error?.code === 1006) return send(200, []);
        if ([2006, 2008].includes(data?.error?.code)) return send(503);
        return send(data?.error?.code === 2007 ? 429 : 502);
      }
      if (
        search
          ? !Array.isArray(data)
          : !data?.current ||
            !data.location ||
            !Array.isArray(data.forecast?.forecastday)
      )
        return send(502);
      if (cache.size >= 100) cache.delete(cache.keys().next().value);
      cache.set(token, { data, expires: now + 300000 });
      send(200, data);
    } catch {
      send(502);
    }
  };
}
