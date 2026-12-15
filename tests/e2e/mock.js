export async function mock(page, ready = false) {
  await page.route("**/api/locations?*", async (route) => {
    if (route.request().url().includes("Unknown"))
      return route.fulfill({ json: [] });
    if (!ready) {
      ready = true;
      return route.abort();
    }
    await route.fulfill({
      json: [
        {
          LocalizedName: "London",
          Key: "123",
          TimeZone: { Name: "Europe/London" },
          Country: { LocalizedName: "United Kingdom" },
        },
      ],
    });
  });
  await page.route("**/api/forecast/*", (route) =>
    route.fulfill({ json: weather }),
  );
}
const start = 1781524800;
export const weather = {
  current: [
    {
      EpochTime: start,
      WeatherText: "Partly sunny",
      Temperature: { Imperial: { Unit: "F", Value: 72 } },
      RelativeHumidity: 54,
      Wind: { Speed: { Imperial: { Value: 8 } } },
      Precip1hr: { Imperial: { Value: 0 } },
    },
  ],
  hourly: Array.from({ length: 12 }, (_, i) => ({
    EpochDateTime: start + 3600 * i,
    Temperature: { Unit: "F", Value: 74 - i },
    IconPhrase: i < 4 ? "Sunny" : "Cloudy",
  })),
  daily: {
    DailyForecasts: ["Sunny", "Rain", "Cloudy", "Sunny", "Partly cloudy"].map(
      (IconPhrase, i) => ({
        EpochDate: start + i * 86400,
        Day: { IconPhrase },
        Temperature: {
          Maximum: { Unit: "F", Value: 76 - i },
          Minimum: { Unit: "F", Value: 59 - i },
        },
      }),
    ),
  },
};
