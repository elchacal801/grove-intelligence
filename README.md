# Grove Intelligence Explorer

OSINT explorer and network analysis tool for the Bohemian Grove membership list leaked via Daniel Boguslaw / Deeper States Substack (February 24, 2026).

## Features

- **Registry** — Searchable table of 2,203 members across 168+ camp designations
- **Camp View** — Members grouped by camp affiliation with notable figures highlighted
- **Network Graph** — SVG force-directed visualization of 17 power camps showing sector overlap
- **Deep Profiles** — 50+ enriched profiles with biographical detail, organizational affiliations, and direct links to FEC, OpenSecrets, and SEC EDGAR
- **Epstein Cross-Reference** — Preliminary cross-reference against publicly available Epstein contacts book, flight logs, and DOJ releases
- **OSINT Toolkit** — 20+ tools organized by use case for systematic enrichment

## Tech Stack

- React 18
- Vite 6
- Zero external UI libraries — all inline styles, black minimalist aesthetic
- Google Fonts: JetBrains Mono + Cormorant Garamond

## Local Development

```bash
git clone https://github.com/elchacal801/grove-intelligence.git
cd grove-intelligence
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## Deployment to GitHub Pages

This repo includes a GitHub Actions workflow that automatically builds and deploys to Pages on every push to `main`.

### Setup Steps

1. Push this repo to GitHub
2. Go to **Settings → Pages**
3. Under **Build and deployment**, select **GitHub Actions**
4. Push to `main` — the workflow will build and deploy automatically
5. Your site will be live at `https://elchacal801.github.io/grove-intelligence/`

### Important: Update Base Path

In `vite.config.js`, update the `base` value to match your repo name:

```js
base: '/your-repo-name/',
```

If using a custom domain, set `base: '/'`.

## Project Structure

```
├── index.html              # Vite entry point (fonts loaded here)
├── package.json
├── vite.config.js          # Base path config for GitHub Pages
├── .github/workflows/
│   └── deploy.yml          # Auto-deploy on push to main
├── src/
│   ├── main.jsx            # React bootstrap
│   ├── App.jsx             # Unified app (all views)
│   ├── data.js             # All member + notable + camp data
│   └── index.css           # Global styles
├── docs/
│   └── research-brief.md   # OSINT methodology document
└── README.md
```

## Data Sources

- **Primary:** Leaked membership list via Daniel Boguslaw / More Perfect Union investigation
- **Enrichment:** Public biographical data, Wikipedia, news reporting
- **FEC:** Federal Election Commission individual contributions (api.open.fec.gov)
- **SEC:** EDGAR full-text search (efts.sec.gov)
- **Epstein:** DOJ Epstein Files (justice.gov/epstein), DocumentCloud flight logs, CBP FOIA records

## Legal & Ethics

All enrichment relies exclusively on publicly available data sources. The membership list was published via journalistic sources. Epstein files are government releases under the Epstein Files Transparency Act. No intrusive surveillance, private data access, or social engineering. Appearance in any cross-reference does not imply wrongdoing.

## License

Research tool for journalistic and public interest analysis. Source data attribution: Daniel Boguslaw / Deeper States Substack.

---

*CrimsonVector Security LLC — OSINT & Threat Intelligence Research*
