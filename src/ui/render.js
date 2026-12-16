import { weatherIcon } from "./icon.js";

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

function conditions(text, withIcon = true) {
  const line = element("span", text || "Conditions unavailable", "condition");
  const icon = withIcon && weatherIcon(text);
  if (icon) line.prepend(icon);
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
  const reading = element("div", null, "reading");
  const icon = weatherIcon(condition);
  if (icon) reading.append(icon);
  const temperature = element("strong", measure(temp), "temperature");
  if (!Number.isFinite(temp)) temperature.classList.add("missing");
  reading.append(temperature);
  current.append(element("h2", label), reading, conditions(condition, false));
  if (updated) current.append(element("p", "Updated " + updated));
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

  document
    .getElementById("results")
    .replaceChildren(
      current,
      forecast("Hourly forecast", hours, true),
      forecast(`${days.length}-day forecast`, days, false),
      metrics,
    );
}
