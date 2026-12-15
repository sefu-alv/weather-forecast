import { city } from "./query.js";

// A provider can settle after cancellation. Only the latest signal may publish.
export function createSearch({ search, forecast }, publish) {
  let active;
  return async function run(value, choice) {
    active?.abort();
    if (value === undefined) return;
    active = new AbortController();
    const { signal } = active;
    const query = city(value);
    if (!query)
      return publish({
        phase: "invalid",
        message:
          "Enter a city name with at least one letter and up to 100 characters.",
      });
    publish({ phase: "loading", message: "Loading weather…" });
    try {
      const places = choice ? [choice] : await search(query, signal);
      if (signal.aborted) return;
      if (!places.length)
        return publish({
          phase: "empty",
          message: "No cities found. Check the spelling or try another city.",
        });
      if (places.length > 1)
        return publish({
          phase: "choose",
          query,
          places,
          message: "Choose a location to see its forecast.",
        });
      const model = await forecast(places[0], signal);
      if (!signal.aborted)
        publish({
          phase: "ready",
          model,
          message: "Weather loaded for " + places[0].label + ".",
        });
    } catch (error) {
      if (!signal.aborted)
        publish({
          phase: "failed",
          message: error?.message || "Unable to load weather. Try again.",
          retry: () => run(query, choice),
        });
    }
  };
}
