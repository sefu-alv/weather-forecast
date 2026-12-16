# Weather Forecast

Search by city, choose between matching locations and view current conditions, hourly weather and up to five days of forecasts. Failed requests can be retried.

Live weather requires the Node server and a WeatherAPI.com key. The [existing Pages demo](https://sefu-alv.github.io/weather-forecast/) may still serve the legacy revision.

## Horizon dashboard

[Desktop](docs/horizon/1440.png) · [Mobile](docs/horizon/375.png) · [Dark theme](docs/horizon/320.png). These screenshots show a mocked London forecast from the browser tests.

## Using the dashboard

The mobile-first layout adapts to phones, tablets and desktops and follows your system’s light or dark theme. Swipe across the hourly forecast to see later hours. With a keyboard, press Tab to focus the hourly forecast, then use the left and right arrow keys to scroll.

## Multi-agent workflow

This project was developed with a multi-agent workflow. For the responsive redesign, a coordinating agent handled styling and integration. Specialist agents reviewed mobile accessibility, checked which image files the app still used and updated the documentation. See [AGENTS.md](./AGENTS.md) for the review process.

## Local setup

Use Node.js 24.24.0 (see `.nvmrc`) and its bundled npm.

```sh
git clone https://github.com/sefu-alv/weather-forecast.git
cd weather-forecast
npm ci
cp -n server/.env.example server/.env
# Set WEATHERAPI_KEY in server/.env, then start the dashboard and gateway
npm run dev
```

Open the Vite URL under `/weather-forecast/`. Check out the relevant feature branch before installation when reviewing an unmerged change. No client environment variables are required.

## Design and privacy

Vite bundles semantic HTML, CSS and native JavaScript modules. In `src/`, `query.js` validates international names, `state.js` cancels superseded requests and guards against late responses, and `main.js` connects the form to the renderer in `ui/`. Weather conditions appear as text with original decorative SVGs from `src/ui/icon.js`. Unrecognized descriptions remain text-only. [Horizon design decisions](docs/design-system.md) and [test evidence](docs/qa-report.md) are documented separately.

[WeatherAPI.com](https://www.weatherapi.com/) receives city names and selected location IDs. Use a new key from your account. The server reads it from the ignored `server/.env` or the host environment. Never prefix it with VITE_ or log upstream URLs. The app does not request GPS access. Results are cached in server memory for five minutes.

Two historical credentials appeared in `assests/script/script.js`. Revoke both immediately and review provider usage. Removing current literals leaves old commits accessible. The HTML content security policy cannot set HTTP-only protections such as frame-ancestors on Pages.

## Checks

- `npm run lint` checks JavaScript with ESLint.
- `npm run format` applies Prettier. `npm run format:check` checks without writing.
- `npm test` runs Node unit tests.
- `npm run build` creates `dist/`. Use `npm run preview` to inspect the production build.
- Run `npx playwright install --with-deps chromium` once, then `npm run test:e2e` after building. Playwright exercises mocked forecasts and axe checks without consuming provider quota.

The accessibility target is WCAG 2.2 AA. Automated checks alone cannot establish conformance. Verify focus, keyboard scrolling, 200% zoom, contrast and screen-reader announcements manually before release.

## Contributions and releases

Branch from updated main with a name such as `fix/city-search`. Use Conventional Commits and include test evidence for UI changes in the pull request.

The [workflow](.github/workflows/ci.yml) validates pull requests targeting main and pushes to main, including npm audit and Gitleaks. After the owner sets the repository variable `WEATHER_RELEASE_ENABLED` to `true`, successful main pushes publish the validated dist artifact. Dependabot checks npm packages and Actions weekly.

Resolve provider access and revoke exposed keys before enabling deployment. In Settings → Pages choose GitHub Actions and restrict the github-pages environment to main. Require pull requests, the validate check and resolved conversations. Block force pushes and deletion, and require independent review where feasible. Enable secret scanning, push protection, dependency alerts and CodeQL where available. Verify the project URL, assets and city search after release. Roll back through a reviewed revert and successful redeployment.

## License

[MIT](./LICENSE)

## Weather server

The [free plan](https://www.weatherapi.com/pricing.aspx) supports three days and 100,000 calls per month. Set `WEATHERAPI_DAYS=5` only with five-day access. Restart the server after configuration changes. Search and forecast each use one call on a cache miss.

Vite dev and preview serve the gateway at `/weather-forecast/api/` in the same process. Restart Vite after editing `server/.env`. A shell variable with the same name takes precedence. Use `npm run server` for a standalone gateway on loopback port 3000. GET `/api/locations?q=London` returns [WeatherAPI](https://www.weatherapi.com/docs/) search matches. GET `/api/forecast/123` uses the selected numeric ID and returns current and forecast data. The server allows 30 upstream calls per minute across clients. This limit does not enforce the monthly quota.

GitHub Pages cannot run Node. Keep releases disabled until hosting is configured. For same-origin hosting serve dist under /weather-forecast/ and reverse proxy /weather-forecast/api/ to http://127.0.0.1:3000/api/ on the same host. Restrict traffic at the edge and monitor provider usage before public release.
