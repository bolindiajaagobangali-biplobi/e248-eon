BOL INDIA — E248 EON DEPLOYMENT PACKAGE
=======================================

WHAT THIS PACKAGE DEPLOYS
- public/index.html: Bol India Universe Map web interface
- public/bol-india-leaflet-bridge.js: adapter connecting Bol India film/map data to Leaflet 1.9.x
- src/index.js: E248 EON Cloudflare Worker gateway
- wrangler.jsonc: Cloudflare deployment configuration

IMPORTANT SCOPE
This is a deployable starter web application. It serves the map and provides a read-only
GET /api/health endpoint. It does NOT yet connect a central database, OTT services, YouTube
Live broadcasting, real satellite transmission, or CBFC data. Those require separate APIs,
permissions, rights, credentials, and backend work.

RECOMMENDED DEPLOYMENT: CLOUDFLARE WORKERS + STATIC ASSETS
This package is configured as one Worker named `e248-eon`, with static assets in `public/`.
The Worker serves the website and handles /api/* requests. It avoids the previous issue where
an empty Worker URL was opened without a deployed index.html.

WINDOWS DEPLOYMENT
1. Install Node.js LTS from https://nodejs.org/ and restart the terminal.
2. Extract this ZIP to a folder, for example C:\Bol_India_E248_EON_Deployment.
3. Open PowerShell in that folder (Shift + right-click folder > Open in Terminal).
4. Run:
     npm install
     npx wrangler login
     npx wrangler whoami
5. Preview locally:
     npm run dev
   Open the localhost URL shown in the terminal. Check the map and /api/health.
6. Deploy:
     npm run deploy
7. Wrangler prints the live workers.dev URL. Because the Worker name is `e248-eon`,
   the URL will resemble https://e248-eon.<your-account-subdomain>.workers.dev
   (the account subdomain is specific to your Cloudflare account).
8. Test:
     https://YOUR-WORKER-URL/api/health
   It should return JSON with { "ok": true, "service": "E248 EON" }.

CUSTOM DOMAIN (AFTER WORKERS.DEV TEST PASSES)
- In Cloudflare Dashboard > Workers & Pages > e248-eon > Settings/Domains & Routes,
  add a Worker Custom Domain such as map.bolindia.jaagobangali.com.
- The domain must be in a Cloudflare zone in the same account and DNS must be configured
  as Cloudflare instructs. Do not point the domain at a Pages project at the same time.
- Keep the main Bol India website separate; use this subdomain for the map app.

IF THE NAME IS ALREADY TAKEN
Wrangler may report that `e248-eon` is already used in the account or cannot be created.
Choose another unique Worker name such as `bol-india-e248-eon`, update the `name` field
in wrangler.jsonc, then deploy again. E248 remains the product/network identity even if
Cloudflare requires a different resource slug.

TROUBLESHOOTING
- 404 / blank page: confirm deployment completed and public/index.html exists in this package.
- Worker not found: use the exact URL printed after `npm run deploy`; old generated Worker URLs
  may refer to deleted or renamed Workers.
- Build/config error: run `npx wrangler --version`, then `npx wrangler deploy` and read the
  first error in the terminal. Do not delete other Workers to fix this project.
- Map tiles blank: check internet access and browser console; Leaflet loads from unpkg and
  basemap tiles use Esri/NASA services.

LEAFLET NOTE
This app uses Leaflet 1.9.4 and its global `L` API. The bridge is an adapter; it does not fork
or modify the Leaflet source repository. Keep the Leaflet CSS/JS version aligned until a
separately tested upgrade is planned.
