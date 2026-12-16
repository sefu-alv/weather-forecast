const namespace = "http://www.w3.org/2000/svg";
const cloud = "M10 31 C-1 31 -1 16 10 16 C13 4 29 5 31 17 C41 18 40 31 31 31 Z";
const highCloud =
  "M10 24 C-1 24 -1 9 10 9 C14 -1 28 0 31 10 C41 11 40 24 31 24 Z";

// Only local paths reach the SVG. The adjacent provider text names the condition.
const symbols = [
  [/thunder/i, highCloud + " M20 24 L15 31 H23 L18 38"],
  [
    /snow|ice|sleet|blizzard|pellets/i,
    highCloud + " M20 27 V38 M15 30 L25 35 M15 35 L25 30",
  ],
  [
    /rain|drizzle|shower/i,
    highCloud + " M13 29 L10 35 M21 29 L18 35 M29 29 L26 35",
  ],
  [
    /partly/i,
    cloud + " M9 16 A6 6 0 0 1 19 9 M4 13 H7 M7 6 L9 8 M14 2 V5 M21 4 L20 6",
  ],
  [/cloud|overcast/i, cloud],
  [
    /fog|mist|haze/i,
    "M7 10 H22 M28 10 H33 M3 17 H37 M7 24 H12 M18 24 H33 M11 31 H29",
  ],
  [
    /sunny/i,
    "M20 4 V8 M20 32 V36 M4 20 H8 M32 20 H36 M9 9 L12 12 M28 28 L31 31 M9 31 L12 28 M28 12 L31 9",
    true,
  ],
];

export function weatherIcon(text) {
  const symbol = symbols.find(([pattern]) => pattern.test(text));
  if (!symbol) return null;
  const [, d, sunny] = symbol;
  const svg = document.createElementNS(namespace, "svg");
  svg.setAttribute("class", "icon");
  svg.setAttribute("viewBox", "0 0 40 40");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2.2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  const path = document.createElementNS(namespace, "path");
  path.setAttribute("d", d);
  svg.append(path);
  if (sunny) {
    const disk = document.createElementNS(namespace, "circle");
    disk.setAttribute("cx", "20");
    disk.setAttribute("cy", "20");
    disk.setAttribute("r", "8");
    disk.setAttribute("fill", "currentColor");
    disk.setAttribute("stroke", "none");
    svg.append(disk);
  }
  return svg;
}
