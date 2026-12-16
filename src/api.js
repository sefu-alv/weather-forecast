// Same-origin gateway contract. No upstream keys or arbitrary URLs in the browser.
async function request(path, signal) {
  const url = new URL("./api/" + path, document.baseURI);
  const timeout = AbortSignal.timeout(10000);
  let response;
  try {
    response = await fetch(url, {
      signal: AbortSignal.any([signal, timeout]),
      credentials: "omit",
      redirect: "error",
      cache: "no-store",
    });
    if (
      response.ok &&
      response.headers.get("content-type")?.includes("application/json")
    )
      return await response.json();
  } catch {
    throw Error(
      timeout.aborted
        ? "Weather request timed out. Try again."
        : "Cannot reach weather service. Check your connection and retry.",
    );
  }
  if (response.status === 503)
    throw Error(
      "Weather service configuration error. Check the server’s WeatherAPI key and restart the server.",
    );
  throw Error(
    response.status === 429
      ? "Too many searches. Wait before retrying."
      : "Weather service unavailable. Try again later.",
  );
}
function check(valid) {
  if (!valid) throw Error("Incomplete weather response. Try again later.");
}
export async function search(name, signal) {
  const data = await request(
    "locations?" + new URLSearchParams({ q: name }),
    signal,
  );
  check(Array.isArray(data));
  return data.slice(0, 10).map((p) => {
    check(
      Number.isSafeInteger(p?.id) &&
        p.id > 0 &&
        typeof p.name === "string" &&
        p.name.trim(),
    );
    return {
      key: String(p.id),
      label: [p.name, p.region, p.country]
        .filter((x) => typeof x === "string" && x.trim())
        .join(", "),
    };
  });
}
const number = (v) => (Number.isFinite(v) ? v : null);
const condition = (item) =>
  typeof item?.condition?.text === "string"
    ? item.condition.text
    : "Unavailable";
export function normalize({ label }, { location, current, forecast } = {}) {
  const zone = location?.tz_id;
  const now = location?.localtime_epoch;
  const days = forecast?.forecastday;
  check(
    typeof zone === "string" &&
      Number.isFinite(now) &&
      current &&
      Array.isArray(days) &&
      days.length,
  );
  const hours = days
    .flatMap((d) => (Array.isArray(d?.hour) ? d.hour : []))
    .filter((h) => Number.isFinite(h?.time_epoch) && h.time_epoch > now)
    .slice(0, 8);
  check(hours.length);
  function clock(epoch, updated = false) {
    check(Number.isFinite(epoch));
    try {
      return new Intl.DateTimeFormat("en-US", {
        timeZone: zone,
        hour: "numeric",
        minute: "2-digit",
        timeZoneName: updated ? "short" : undefined,
      }).format(epoch * 1000);
    } catch {
      throw Error("Invalid forecast time. Try again later.");
    }
  }
  // Provider dates are local calendar days. Preserve them across time zones.
  const calendar = new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    weekday: "short",
    month: "short",
    day: "numeric",
  });
  return {
    label,
    updated: clock(current.last_updated_epoch, true),
    temp: number(current.temp_f),
    condition: condition(current),
    humidity: number(current.humidity),
    wind: number(current.wind_mph),
    precip: number(current.precip_in),
    hours: hours.map((h) => ({
      time: clock(h.time_epoch),
      temp: number(h.temp_f),
      condition: condition(h),
    })),
    days: days.slice(0, 5).map((d) => {
      check(
        /^\d{4}-\d{2}-\d{2}$/.test(d?.date) &&
          Number.isFinite(Date.parse(d.date)),
      );
      return {
        date: calendar.format(Date.parse(d.date)),
        high: number(d.day?.maxtemp_f),
        low: number(d.day?.mintemp_f),
        condition: condition(d.day),
      };
    }),
  };
}
export async function forecast(place, signal) {
  return normalize(place, await request("forecast/" + place.key, signal));
}
