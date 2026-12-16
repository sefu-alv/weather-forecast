import { existsSync, readFileSync } from "node:fs";
import { parseEnv } from "node:util";
import { gateway } from "./server/gateway.js";

const base = "/weather-forecast/";

function attachGateway(server) {
  const file = new URL("./server/.env", import.meta.url);
  const env = existsSync(file) ? parseEnv(readFileSync(file, "utf8")) : {};
  const key = (process.env.WEATHERAPI_KEY ?? env.WEATHERAPI_KEY)?.trim();
  if (!key) console.warn("Set WEATHERAPI_KEY in server/.env and restart Vite.");
  const handle = gateway({
    key,
    days: Number(process.env.WEATHERAPI_DAYS ?? env.WEATHERAPI_DAYS ?? 3),
  });
  server.middlewares.use(base + "api", (req, res) => {
    const localHost = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i;
    if (
      !localHost.test(req.headers.host) ||
      req.headers["sec-fetch-site"] === "cross-site"
    ) {
      res.writeHead(403).end();
      return;
    }
    req.url = "/api" + req.url;
    return handle(req, res);
  });
}

export default {
  base,
  plugins: [
    {
      name: "local-weather-gateway",
      configureServer: attachGateway,
      configurePreviewServer: attachGateway,
    },
  ],
};
