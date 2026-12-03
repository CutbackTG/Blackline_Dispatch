# BlackLine Dispatch

<img src="logo.svg" alt="BlackLine Dispatch" width="350">

**Discreet. Dedicated. Accountable.**

BlackLine Dispatch is a mobile-first courier planning workspace for independent owner-drivers and small transport businesses. It brings consignment management, journey planning, vehicle profiles, cargo checks and operating-cost calculations into one responsive progressive web application (PWA).

Its home-first philosophy is simple: maximise sustainable profit while helping drivers return home at their preferred time. The interface uses restrained brass accents, warm ivory in daylight and deep navy at night. The supplied black-and-red italic wordmark is used in both interface themes and the installable app icon.

**Development status:** v0.4.2 prototype. Not a production dispatch or certified navigation system.

## Features

| Workspace | Function |
| --- | --- |
| Dashboard | Daily overview, route planning status and preferred home arrival. |
| Consignments | Record collection and delivery addresses, fees, cargo and job status. |
| Map | Reorder stops, preview ordinary driving routes with Google Maps or request commercial routing through HERE. |
| Custody | Named collection and handover records, seal checks, delivery photo and opt-in local GPS log. |
| Cargo | Indicative payload and volume checks along the planned stop sequence. |
| Garage | Store vehicle profiles from small vans through to HGVs, with dimensions, payload, axle count and fuel economy. |
| Weekly planner | Review confirmed and prospective work across the week. |
| Finances | Estimate revenue, operating costs, break-even rates and outward/return journey profitability. |
| Settings | Configure home base, preferred hours, route buffer, appearance and optional mapping credentials. |

The appearance follows the device's local clock (light 06:00–17:59, dark otherwise), with manual overrides. Data is stored locally in the browser; workspace JSON import/export supports manual transfer between devices. Included sample jobs are fictional.

## Quick start

No build tools or package installation are required.

**Rebrand (v0.4):** BlackLine Dispatch was previously known as Wayfarer. Existing browser storage keys and backup schema remain compatible on the same origin. Before changing the hosting URL or repository path, export a workspace backup and re-import it if necessary. Previously installed PWAs may require a refresh or reinstallation to display the new icon and name.

1. Clone or download this repository.
2. Open `index.html` in a modern browser to explore the prototype.
3. In Settings, configure your home base, working hours and preferred arrival time.
4. In Garage, enter your vehicle's actual measured dimensions, plated weight and usable payload. Do not rely on vehicle category averages.
5. Add consignments, review cargo and arrange your collection and delivery sequence.

For the installable PWA, serve the repository over HTTPS or localhost. For example, with Python installed:

```sh
python -m http.server 8000
```

Open `http://localhost:8000` on your PC. For phone use, deploy the repository to an HTTPS static host such as GitHub Pages or Netlify, then use the browser's install or Add to Home Screen option. Opening a local file directly does not enable the full PWA service worker experience.

## Custody & tracking (introduced in v0.3)

1. Create a prospective or confirmed job in Jobs, then open **Custody / proof**.
2. Select Direct, Secure or Private; record an authorised recipient, declared value and confirm the insurance and handling requirements. Confirm the job in Jobs before collection.
3. Record sender acknowledgement and package condition. Secure and Private require a numbered seal and exclusive vehicle use. Conflicting collections and planned overlapping loads are blocked by the normal workflow.
4. When parked, start GPS tracking if appropriate. The browser requests location permission; HTTPS or localhost is required. It records at most one sample every 30 seconds, up to 1,000 samples per consignment. The trace is schematic; the last point can be opened in Google Maps. Recording stops on delivery or manual stop, and is not guaranteed when the app is backgrounded or the phone is locked.
5. Select a delivery photo from the camera or gallery (JPEG, PNG or WebP, up to 12 MB), then save it. BlackLine Dispatch stores a resized JPEG copy, not the original. A saved image cannot be replaced through the normal workflow.
6. Record recipient acknowledgement, condition, and for Secure/Private, confirm authorised-recipient verification and matching intact seal before releasing. Record exceptions and seek customer-authorised resolution before handover.
7. Export a local JSON custody report with the ledger, photo and GPS samples. Workspace backups also include this information. Keep them confidential.

**Important:** This is a local-only prototype, not a secure chain-of-custody system. Browser storage is unencrypted and limited; records and device timestamps can be edited externally, and GPS fixes and recipient checks are not independently verified. Only use fictional data until a secure backend, authentication, authorisation, retention controls, encrypted evidence storage and independent security testing are implemented. Do not photograph sensitive contents, faces or identity documents. Live customer tracking, background location service, authenticated proof-of-delivery uploads and remotely accessible tracking links are future work. Do not interact with the app while driving.

## Mapping and vehicle routing

Google Maps route links can be used without an API key. An optional restricted Google Maps Embed API key enables an embedded ordinary driving preview. This is not a dimension-aware commercial route and the app blocks ordinary previews for larger vehicles and trailers.

HERE geocoding, routing and map display require suitable HERE credentials, network access and enabled services. Commercial vehicle routes depend on accurate vehicle details and provider coverage. Enter keys in Settings > Mapping access and select Save mapping keys. By default keys are saved for the current browser tab session, including refreshes. Opt in to Remember keys on this device to retain them across browser restarts in unencrypted local storage. Use only on a trusted device; Clear keys removes the stored credentials. Keys are excluded from workspace backups. Saving does not verify API access. Configure provider restrictions and billing limits. Never commit API keys or customer data to the repository.

- [Google Maps Platform documentation](https://developers.google.com/maps/documentation)
- [HERE developer documentation](https://www.here.com/docs)

**Safety:** Route suggestions and cargo estimates are planning aids only. Verify road signs, height and weight restrictions, actual axle loads, cargo securing, driving hours, rest requirements and access restrictions before driving. Do not interact with the app while driving.

## Homeward Mode and future AI dispatch

By default, a route starts at the home base and ends at the last delivery. Add a backload as another consignment. Under Map > Stop sequence, enable **Include empty return to base** to include the remaining journey home for that date. Google and HERE use the same itinerary. Open-route mileage, cost and arrival estimates exclude the remaining drive home; only closed routes assess the home arrival target. The prototype compares commercial route duration, handling time and a configurable buffer with the planned departure and, when the return is included, the home arrival target. The current route sequence is manually arranged. Copy Plan can prepare a plan for manual AI review; redact sensitive customer information before sharing.

The roadmap includes:

- Intelligent matching of outward jobs and return loads, prioritising profitable homeward journeys.
- Time-window, vehicle capacity and driving-hours-aware route optimisation.
- Authorised Courier Exchange and other courier network integrations, subject to provider access and terms.
- Direct customer management and quoting.
- Cloud synchronisation between desktop and phone, with authentication and secure credential handling.
- Cash flow and invoice tracking, and expanded fleet management.

These roadmap features are not implemented in v0.4.2. The prototype does not automatically fetch or book live loads, enforce driving-hours rules, optimise stop ordering or synchronise data across devices.

## Technology and project files

Vanilla HTML, CSS and JavaScript; responsive layouts; browser-local storage; a web app manifest and a service worker for the offline application shell. Live mapping requires internet access. The project has no package-manager dependencies.

```text
index.html                Application and embedded profit calculator
custody.js                Local custody workflow, photo evidence and GPS log
manifest.webmanifest      PWA metadata
sw.js                     Offline application shell
icon.svg                  Square app icon using the supplied wordmark
logo.svg                  Header and README wordmark
README.md                 Project overview and developer notes
README.txt                Quick-start and usage notes
.gitignore                Local secrets and workspace export exclusions
```

## Testing and limitations

The prototype was exercised in Chromium for desktop and mobile layouts, sample consignments, theme switching, the profit calculator, Google route links and larger-vehicle preview blocking. Core custody rules were tested with six JavaScript assertions (exclusive overlap, sequential loads, collection, valid release, seal mismatch and missing photo). Browser integration, camera, GPS, PWA installation, live provider responses and persistence still require end-to-end device testing. Financial figures are estimates, not tax or accounting advice. Keep regular exports of your workspace.

No open-source licence has been selected yet. No third-party API credentials are distributed with the application.
