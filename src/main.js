import { search, forecast } from "./api.js";
import { render } from "./ui/render.js";
import { createSearch } from "./state.js";

const input = document.querySelector("#city");
const choices = document.querySelector("#choices");
const retry = document.querySelector("#retry");
const status = document.querySelector("#status");
const error = document.querySelector("#error");
const results = document.querySelector("#results");
let hasResults = false;

const run = createSearch(
  { search, forecast },
  ({ phase, message, query, places, model, retry: again }) => {
    if (
      retry === document.activeElement ||
      choices.contains(document.activeElement)
    )
      input.focus();
    choices.replaceChildren();
    retry.hidden = !again;
    retry.onclick = again ?? null;
    results.setAttribute("aria-busy", String(phase === "loading"));
    input.setAttribute(
      "aria-invalid",
      String(phase === "invalid" || phase === "empty"),
    );
    const failed = ["invalid", "empty", "failed"].includes(phase);
    const stale =
      hasResults && phase !== "ready"
        ? " Showing previous results, which may be out of date."
        : "";
    status.textContent = failed ? "" : message + stale;
    error.textContent = failed ? message + stale : "";
    if (places) {
      for (const place of places) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = place.label;
        button.addEventListener("click", () => run(query, place));
        choices.append(button);
      }
    }
    if (phase === "ready") {
      render(model);
      hasResults = true;
    }
  },
);

input.addEventListener("input", () => {
  run();
  error.textContent = "";
  status.textContent = hasResults ? "Showing previous results." : "";
  results.setAttribute("aria-busy", "false");
  input.removeAttribute("aria-invalid");
  retry.hidden = true;
  choices.replaceChildren();
});
document.querySelector("form").addEventListener("submit", (event) => {
  event.preventDefault();
  run(input.value);
});
