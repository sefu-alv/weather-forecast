import { createServer } from "node:http";
import { gateway } from "./gateway.js";
const key = process.env.WEATHERAPI_KEY?.trim();
if (!key)
  throw Error("Set WEATHERAPI_KEY in server/.env or the server environment.");
const port = Number(process.env.PORT ?? 3000);
createServer(
  gateway({ key, days: Number(process.env.WEATHERAPI_DAYS ?? 3) }),
).listen(port, "127.0.0.1", () =>
  console.log("Weather server listening on http://127.0.0.1:" + port),
);
