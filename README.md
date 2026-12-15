# Weather Forecast

Search by city, choose between matching locations and view current conditions, hourly weather and a five-day forecast. The dashboard follows the system color scheme and supports keyboard navigation. Failed requests can be retried.

**Live weather is blocked pending a secure provider connection.** The [existing Pages demo](https://sefu-alv.github.io/weather-forecast/) may still serve the legacy revision.

## Screenshots

Chromium with deterministic test data, shown at 375 and 1440 CSS pixels.

![Mobile forecast](docs/375.png)
![Desktop forecast](docs/1440.png)

## Local setup

Use Node.js 24.24.0 (see `.nvmrc`) and its bundled npm.

```sh
git clone https://github.com/sefu-alv/weather-forecast.git
cd weather-forecast
npm ci
npm run dev
```

Open the Vite URL under `/weather-forecast/`. Check out the relevant feature branch before installation when reviewing an unmerged change. No client environment variables are required.

## Design and privacy

Vite bundles semantic HTML, CSS and native JavaScript modules. In `src/`, `query.js` validates international names, `state.js` cancels superseded requests and guards against late responses, and `main.js` connects the form to the renderer in `ui/`. The dashboard uses original SVG artwork.

[AccuWeather](https://www.accuweather.com/) is the intended provider. City searches and selected location identifiers require a server-side proxy. GitHub Pages cannot run one. Keep provider credentials on the server. Client environment variables and build-time secrets are public in browser bundles. The app does not request GPS access or store search history.

Two historical credentials appeared in `assests/script/script.js`. Revoke both immediately and review provider usage. Removing current literals leaves old commits accessible. The HTML content security policy cannot set HTTP-only protections such as frame-ancestors on Pages.

## Checks

- `npm run lint` checks JavaScript with ESLint.
- `npm run format` applies Prettier. `npm run format:check` checks without writing.
- `npm test` runs Node unit tests.
- `npm run build` creates `dist/`. Use `npm run preview` to inspect the production build.
- Run `npx playwright install --with-deps chromium` once, then `npm run test:e2e` after building. Playwright exercises mocked forecasts and axe checks without consuming provider quota.

The accessibility target is WCAG 2.2 AA. Automated checks alone cannot establish conformance. Verify focus, keyboard scrolling, 200% zoom, contrast and screen-reader announcements manually before release.

## Contributions and releases

Branch from updated main with a name such as `fix/city-search`. Use Conventional Commits and include test evidence and screenshots for UI changes in the pull request.

The [workflow](.github/workflows/ci.yml) validates pull requests targeting main and pushes to main, including npm audit and Gitleaks. After the owner sets the repository variable `WEATHER_RELEASE_ENABLED` to `true`, successful main pushes publish the validated dist artifact. Dependabot checks npm packages and Actions weekly.

Resolve provider access and revoke exposed keys before enabling deployment. In Settings → Pages choose GitHub Actions and restrict the github-pages environment to main. Require pull requests, the validate check and resolved conversations. Block force pushes and deletion, and require independent review where feasible. Enable secret scanning, push protection, dependency alerts and CodeQL where available. Verify the project URL, assets and city search after release. Roll back through a reviewed revert and successful redeployment.

## License

[MIT](./LICENSE)

## Pending API contract

The browser expects JSON at project-relative GET routes. `api/locations?q=London` returns an AccuWeather city array with time zones. `api/forecast/{numericKey}` returns an object with current (current conditions array with details), hourly (12-hour array) and daily (five-day response), all in imperial units. See [fixtures](tests/e2e/mock.js). Neither route exists on static Pages. A separately hosted gateway would require origin and CSP changes, upstream allowlisting, request validation, timeouts, caching and abuse protection. No gateway has been provisioned.

The [AccuWeather trial](https://developer.accuweather.com/documentation/overview) has a limited duration and quota. [Open-Meteo](https://open-meteo.com/en/terms) could avoid the gateway for noncommercial deployments with attribution and rate limits. Changing provider requires approval.
