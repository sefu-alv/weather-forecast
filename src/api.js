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
      typeof p?.LocalizedName === "string" &&
        /^\d+$/.test(p.Key) &&
        typeof p.TimeZone?.Name === "string",
    );
    return {
      key: p.Key,
      zone: p.TimeZone.Name,
      label: [
        p.LocalizedName,
        p.AdministrativeArea?.LocalizedName,
        p.Country?.LocalizedName,
      ]
        .filter((v) => typeof v === "string")
        .join(", "),
    };
  });
}
const number = (v) => (Number.isFinite(v) ? v : null);
const text = (v) => (typeof v === "string" ? v : "Unavailable");
export function normalize({ label, zone }, { current, hourly, daily } = {}) {
  const c = current?.[0];
  check(
    c &&
      Array.isArray(hourly) &&
      hourly.length &&
      Array.isArray(daily?.DailyForecasts) &&
      daily.DailyForecasts.length,
  );
  function format(epoch, options) {
    check(Number.isFinite(epoch));
    try {
      return new Intl.DateTimeFormat("en-US", {
        timeZone: zone,
        ...options,
      }).format(epoch * 1000);
    } catch {
      throw Error("Invalid forecast time. Try again later.");
    }
  }
  const fahrenheit = (reading) =>
    reading?.Unit === "F" ? number(reading.Value) : null;
  const clock = { hour: "numeric", minute: "2-digit" };
  return {
    label,
    updated: format(c.EpochTime, { ...clock, timeZoneName: "short" }),
    temp: fahrenheit(c.Temperature?.Imperial),
    condition: text(c.WeatherText),
    humidity: number(c.RelativeHumidity),
    wind: number(c.Wind?.Speed?.Imperial?.Value),
    precip: number(c.Precip1hr?.Imperial?.Value),
    hours: hourly.slice(0, 8).map((h) => ({
      time: format(h?.EpochDateTime, clock),
      temp: fahrenheit(h.Temperature),
      condition: text(h.IconPhrase),
    })),
    days: daily.DailyForecasts.slice(0, 5).map((d) => ({
      date: format(d?.EpochDate, {
        weekday: "short",
        month: "short",
        day: "numeric",
      }),
      high: fahrenheit(d.Temperature?.Maximum),
      low: fahrenheit(d.Temperature?.Minimum),
      condition: text(d.Day?.IconPhrase),
    })),
  };
}
export async function forecast(place, signal) {
  return normalize(place, await request("forecast/" + place.key, signal));
}
