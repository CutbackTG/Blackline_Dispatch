# Wayfarer · Chartroom Edition

**Chart your course. Earn your passage. Return home.**

Wayfarer is a mobile-first courier planning workspace for independent owner-drivers and small transport businesses. It brings consignment management, journey planning, vehicle profiles, cargo checks and operating-cost calculations into a single responsive progressive web application (PWA).

Its home-first philosophy is simple: maximise sustainable profit while helping drivers return home at their preferred time. The Chartroom interface takes inspiration from traditional maritime navigation, using restrained brass accents, warm ivory in daylight and deep navy at night.

**Development status:** v0.2 prototype. Not a production dispatch or certified navigation system.

## Screenshots

### Desktop · Day watch

![Day mode on desktop](docs/screenshots/desktop-day.png)

### Desktop · Night watch

![Night mode on desktop](docs/screenshots/desktop-night.png)

### Mobile · Driver workspace

<img src="docs/screenshots/mobile.png" alt="Mobile dashboard" width="360">

## Features

| Workspace | Function |
| --- | --- |
| Dashboard | Daily overview, route planning status and preferred home arrival. |
| Consignments | Record collection and delivery addresses, fees, cargo and job status. |
| Map | Reorder stops, preview ordinary driving routes with Google Maps or request commercial routing through HERE. |
| Cargo | Indicative payload and volume checks along the planned stop sequence. |
| Garage | Store vehicle profiles from small vans through to HGVs, with dimensions, payload, axle count and fuel economy. |
| Weekly planner | Review confirmed and prospective work across the week. |
| Finances | Estimate revenue, operating costs, break-even rates and outward/return journey profitability. |
| Settings | Configure home base, preferred hours, route buffer, appearance and optional mapping credentials. |

The appearance follows the device's local clock (light 06:00–17:59, dark otherwise), with manual overrides. Data is stored locally in the browser; workspace JSON import/export supports manual transfer between devices. The included sample jobs are fictional.

## Quick start

No build tools or package installation are required.

1. Download or clone this repository.
2. Open `index.html` in a modern browser to explore the prototype.
3. In Settings, configure your home base, working hours and preferred arrival time.
4. In Garage, enter your vehicle's actual measured dimensions, plated weight and usable payload. Do not rely on vehicle category averages.
5. Add consignments, review cargo and arrange your collection and delivery sequence.

For the installable PWA, serve the repository over HTTPS or localhost. For example, if Python is installed, run the following from the repository root:

```sh
python -m http.server 8000
```

Open `http://localhost:8000` on your PC. For phone use, deploy the repository to an HTTPS static host such as Netlify or GitHub Pages, then use your browser's installation or Add to Home Screen option. Opening a local file directly does not enable the full PWA service worker experience.

## Mapping and vehicle routing

Google Maps route links can be used without an API key. An optional restricted Google Maps Embed API key enables an embedded ordinary driving preview. This is not a dimension-aware commercial route and the app blocks ordinary previews for larger vehicles and trailers.

HERE geocoding, routing and map display require suitable HERE credentials, network access and enabled services. Commercial vehicle routes depend on accurate vehicle details and provider coverage. Keys are entered in Settings and held in tab memory; they are not included in workspace backups. Configure provider restrictions and billing limits. Never commit API keys or customer data to the repository.

- [Google Maps Platform documentation](https://developers.google.com/maps/documentation)
- [HERE developer documentation](https://www.here.com/docs)

**Safety:** Route suggestions and cargo estimates are planning aids only. Verify road signs, height and weight restrictions, actual axle loads, cargo securing, driving hours, rest requirements and access restrictions before driving. Do not interact with the app while driving.

## Homeward Mode and future AI dispatch

The prototype compares commercial route duration, handling time and a configurable buffer with the planned departure and home arrival target. The current route sequence is manually arranged. Copy Plan can prepare a plan for manual AI review; redact sensitive customer information before sharing.

The roadmap includes:

- Intelligent matching of outward jobs and return loads, prioritising profitable homeward journeys.
- Time-window, vehicle capacity and driving-hours-aware route optimisation.
- Authorised Courier Exchange and other courier network integrations, subject to provider access and terms.
- Direct customer management and quoting.
- Cloud synchronisation between desktop and phone, with authentication and secure credential handling.
- Cash flow and invoice tracking, and expanded fleet management.

These roadmap features are not implemented in v0.2. The prototype does not automatically fetch or book live loads, enforce driving-hours rules, optimise stop ordering or synchronise data across devices.

## Technology

Vanilla HTML, CSS and JavaScript; responsive layouts; browser-local storage; a web app manifest and a service worker for the offline application shell. Live mapping requires internet access. The project has no package-manager dependencies.

```text
index.html                Application and embedded profit calculator
manifest.webmanifest      PWA metadata
sw.js                     Offline application shell
icon-192.png              App icon
icon-512.png              App icon
README.txt                Original prototype usage and testing notes
docs/screenshots/         Desktop and mobile screenshots
```

## Testing and limitations

The original prototype was exercised in Chromium for desktop and mobile layouts, sample consignments, manual theme switching, the profit calculator, Google route links and larger-vehicle preview blocking. Live provider responses with real keys, PWA installation and browser persistence require further device testing. Financial figures are estimates, not tax or accounting advice. Keep regular exports of your workspace.

No open-source licence has been selected yet. No third-party API credentials are distributed with the application.
