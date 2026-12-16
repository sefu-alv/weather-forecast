export const london = {
  id: 123,
  name: "London",
  region: "City of London",
  country: "United Kingdom",
};

export async function mock(page, ready = false) {
  await page.route("**/api/locations?*", async (route) => {
    if (route.request().url().includes("Unknown"))
      return route.fulfill({ json: [] });
    if (!ready) {
      ready = true;
      return route.abort();
    }
    await route.fulfill({ json: [london] });
  });
  await page.route("**/api/forecast/*", (route) =>
    route.fulfill({ json: weather }),
  );
}

const start = Date.parse("2026-06-15T00:00:00+01:00") / 1000;
const now = start + 13 * 3600;
export const weather = {
  location: { tz_id: "Europe/London", localtime_epoch: now },
  current: {
    last_updated_epoch: now - 900,
    condition: { text: "Partly cloudy" },
    temp_f: 72,
    humidity: 54,
    wind_mph: 8,
    precip_in: 0,
  },
  forecast: {
    forecastday: ["Sunny", "Rain", "Cloudy", "Sunny", "Partly cloudy"].map(
      (text, i) => ({
        date: "2026-06-" + (15 + i),
        day: { condition: { text }, maxtemp_f: 76 - i, mintemp_f: 59 - i },
        hour: Array.from({ length: 24 }, (_, h) => ({
          time_epoch: start + (24 * i + h) * 3600,
          temp_f: 88 - h,
          condition: { text: h < 18 ? "Sunny" : "Cloudy" },
        })),
      }),
    ),
  },
};
