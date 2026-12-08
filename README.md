# Smart Accessibility Mapping System

A student-project demo built with HTML, CSS, JavaScript, Node.js and Express.

## Features
- Accessibility places list and interactive OpenStreetMap map
- Search places and filter by ramp, lift, accessible toilet or pathway
- Browser geolocation (only after the visitor grants permission)
- Browser text-to-speech voice assistance
- High-visibility mode for stronger contrast
- Community reports with optional image upload
- JSON-file storage for submitted reports

## Requirements
- Node.js 18 or newer
- Internet connection for Leaflet map tiles and Google Fonts

## Run locally
1. Extract the project ZIP.
2. Open a terminal in the project folder.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the server:

   ```bash
   npm start
   ```

5. Open http://localhost:3000 in your browser.

## API endpoints
- `GET /api/health` — server status
- `GET /api/places` — sample accessibility places
- `GET /api/reports` — submitted community reports
- `POST /api/reports` — submit a report (`multipart/form-data`: placeName, category, description, optional photo)

## Important notes
- The locations in `data/places.json` are sample/demo entries, not verified accessibility audits. Replace them with verified places before public use.
- The current project does not perform real AI image recognition. Photo uploads are community evidence only. A trained computer-vision model and a validation dataset would be needed for real AI detection.
- The map displays markers, not turn-by-turn wheelchair route directions. For production routing, integrate a routing service and validate step-free paths.
- JSON files are suitable for a small demo. Use a database and authentication before production deployment.
- Geolocation works on localhost or a secure HTTPS deployment and requires visitor permission.
- Never rely on this demo alone for safety-critical travel decisions.