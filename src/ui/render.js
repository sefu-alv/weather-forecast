function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function measure(value, unit = "°F") {
  return Number.isFinite(value)
    ? String(unit === " in" ? value : Math.round(value)) + unit
    : "Unavailable";
}

function conditions(text) {
  const line = element("span", text || "Conditions unavailable", "condition");
  const symbols = [
    [/thunder/i, "⛈️"],
    [/snow|ice|sleet/i, "❄️"],
    [/rain|drizzle|shower/i, "🌧️"],
    [/partly/i, "⛅"],
    [/cloud|overcast/i, "☁️"],
    [/fog|mist/i, "🌫️"],
    [/sunny/i, "☀️"],
  ];
  const glyph = symbols.find(([pattern]) => pattern.test(text))?.[1];
  if (glyph) {
    const icon = element("span", glyph, "icon");
    icon.setAttribute("aria-hidden", "true");
    line.prepend(icon);
  }
  return line;
}

function forecast(title, entries, hourly) {
  const section = element("section");
  const heading = element("h2", title);
  section.append(heading);
  if (!entries?.length) {
    section.append(element("p", "Forecast unavailable"));
    return section;
  }
  const list = element("ul", null, hourly ? "hours" : "days");
  if (hourly) {
    heading.id = "hourly-title";
    const region = element("div", null, "scroll");
    region.tabIndex = 0;
    region.setAttribute("role", "region");
    region.setAttribute("aria-labelledby", heading.id);
    region.append(list);
    section.append(region);
  } else section.append(list);
  for (const entry of entries) {
    const item = element("li");
    item.append(
      element("strong", hourly ? entry.time : entry.date),
      conditions(entry.condition),
    );
    if (hourly) item.append(element("strong", measure(entry.temp)));
    else {
      const range = element("div", null, "range");
      range.append(
        element("strong", "High " + measure(entry.high)),
        element("span", "Low " + measure(entry.low)),
      );
      item.append(range);
    }
    list.append(item);
  }
  return section;
}

export function render({
  label,
  updated,
  temp,
  condition,
  humidity,
  wind,
  precip,
  hours,
  days,
}) {
  const current = element("section", null, "current");
  const summary = element("div");
  summary.append(
    element("h2", label),
    element("strong", measure(temp), "temperature"),
    conditions(condition),
  );
  if (updated) summary.append(element("p", updated));
  const metrics = element("dl");
  for (const [name, value] of [
    ["Humidity", measure(humidity, "%")],
    ["Wind", measure(wind, " mph")],
    ["Precipitation", measure(precip, " in")],
  ]) {
    const row = element("div");
    row.append(element("dt", name), element("dd", value));
    metrics.append(row);
  }
  current.append(summary, metrics);
  document
    .getElementById("results")
    .replaceChildren(
      current,
      forecast("Hourly forecast", hours, true),
      forecast(`${days.length}-day forecast`, days, false),
    );
}
