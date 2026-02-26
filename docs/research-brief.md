# Bohemian Grove Membership Intelligence — OSINT Research Brief

**Analyst:** Diego Parra / CrimsonVector Security LLC  
**Date:** February 26, 2026  
**Classification:** OPEN SOURCE  
**Source Material:** Daniel Boguslaw / Deeper States Substack (Feb 24, 2026)

---

## Executive Summary

The leaked Bohemian Grove attendance list contains approximately 1,500+ members organized across 100+ camps. Initial analysis has identified 100+ notable public figures spanning government, business/finance, military/intelligence, technology, media/entertainment, and academia. This brief documents the OSINT tools, APIs, and methodologies available for systematic enrichment of the membership list.

---

## 1. Key Findings from Initial Analysis

### Power Camp Concentrations

| Camp | Notable Count | Key Figures | Sector Mix |
|------|:---:|---|---|
| Mandalay | 12 | Kissinger, Bloomberg, Bechtel, McCormick, Ferguson | Gov + Finance + Defense |
| Stowaway | 10 | Pelosi, Rubenstein, Rockefeller, Ralston, DeGioia | Finance + Military + Academia |
| Owl's Nest | 8 | Alexander (NSA), Gergen, Hearst, Matthews, Coulter (TPG) | Intel + Media + PE |
| Midway | 8 | Koch, Coors, Gerstner (IBM), Myers (JCS Chairman) | Business + Military |
| Hill Billies | 8 | Frist, Buckley, Meacham, Draper, Hart, Tjian | Senate + Media + Biotech |
| Wayside Log | 7 | McMaster, Mullen (JCS), Buffett, Church, O'Keefe | Military + Entertainment |
| Pelican | 7 | Burns, Case (AOL), Cook (Intuit), Rauner, Hanson, Augustine | Media + Tech + Gov |
| Cave Man | 5 | Meese (AG), Feulner (Heritage), Greenberg (AIG), Ginsburg | Conservative Policy |

### Military/Intelligence Concentration

The list contains an extraordinary density of senior national security officials:

- **Four former Chairmen of the Joint Chiefs of Staff:** Myers, Mullen, Pace, plus Ralston (Vice Chair)
- **Two former NSA Directors:** Keith Alexander, Bobby Inman
- **Former SOCOM Commander:** Eric Olson
- **Former National Security Advisor:** H.R. McMaster
- **Multiple retired flag officers** across services

### Epstein Data Overlap (Preliminary)

Initial cross-reference against publicly available Epstein contacts book and flight logs identified 3 potential matches. This number is conservative and reflects only high-confidence matches from published sources. A comprehensive cross-reference against the full DOJ release (3M+ pages, Jan 30, 2026) would likely surface additional connections. Appearance in both datasets does not imply wrongdoing.

---

## 2. OSINT Enrichment Tools

### 2.1 Person Name Enrichment (Tier 1 — Start Here)

**SpiderFoot** (FREE / Open Source)
- GitHub: github.com/smicallef/spiderfoot
- 200+ modules, accepts person names as seed targets
- Cross-references social media, breach databases, email, phone
- Python 3, MIT-licensed, self-hosted
- **Use case:** Bulk automated sweeps on all 1,500 names
- **Limitation:** Better at cyber/domain recon than person enrichment; name-only searches can produce false positives

**Maltego** (FREEMIUM — Community Edition is free)
- maltego.com
- Link analysis and visualization (force-directed graphs)
- Transforms connect people → domains → companies → social profiles
- **Use case:** Building relationship graphs between Grove members who share corporate board seats
- **Limitation:** Community Edition has limited transforms; full version is expensive

**OSINT Industries** (PAID)
- osint.industries
- Real-time lookup by email/phone/name/username/crypto
- Dynamic geospatial visualization, timeline features
- Zero false positive commitment
- **Use case:** Targeted enrichment on top 50 priority names

**Social Links / SL API** (PAID)
- sociallinks.io
- 500+ sources: social media, messengers, blockchains, dark web
- 1700 extraction methods
- Programmatic API for pipeline integration
- **Use case:** Enterprise-grade enrichment for the complete list

### 2.2 Political Donation Lookups

**OpenFEC API** (FREE)
- api.open.fec.gov/developers/
- Official FEC API. Free key from api.data.gov
- Search: `/v1/schedules/schedule_a/?contributor_name=LASTNAME`
- Returns: recipient committee, amount, date, employer, occupation
- Rate limit: 1,000 requests/hour with API key
- **Use case:** Automated batch lookups on all 1,500 names to map political donation patterns
- **Implementation:** Python script iterating over names, storing results in JSON/CSV

**FEC Individual Contributions UI** (FREE)
- fec.gov/data/receipts/individual-contributions/
- Web interface for manual lookups
- Downloadable bulk data files available
- **Use case:** Spot-checking notable names manually

**OpenSecrets / Center for Responsive Politics** (FREE)
- opensecrets.org
- Donor lookup, revolving door database, lobbying records
- Tracks bundled contributions, PAC connections
- **Use case:** Tracking political influence patterns, identifying members who are major donors
- **API available:** opensecrets.org/api

### 2.3 Corporate / SEC Filings

**SEC EDGAR Full-Text Search** (FREE)
- efts.sec.gov/LATEST/search-index?q=NAME
- Searches all SEC filings by person name
- Surfaces: board memberships (proxy/DEF 14A), executive compensation, insider trading (Form 4), beneficial ownership (Schedule 13D/G)
- **Use case:** Mapping corporate directorships across the Grove list — identifying who sits on the same boards

**OpenCorporates** (FREEMIUM)
- opencorporates.com
- 200M+ company records globally
- Officer/director search
- API available for batch lookups
- **Use case:** Finding corporate directorships, shell companies, registered agent patterns

**SEC EDGAR Company Search** (FREE)
- sec.gov/cgi-bin/browse-edgar?action=getcompany
- Look up companies, proxy statements list all board members
- 10-K filings contain executive biographical information
- **Use case:** Confirming corporate affiliations listed in profiles

### 2.4 Epstein Cross-Reference Sources

**DOJ Epstein Disclosures** (FREE)
- justice.gov/epstein/doj-disclosures
- 3M+ pages released January 30, 2026 under Epstein Files Transparency Act
- Includes flight logs, contacts, evidence lists
- **Use case:** Primary source for systematic name matching

**DocumentCloud Flight Logs** (FREE)
- documentcloud.org/documents/21165424-epstein-flight-logs-released-in-usa-vs-maxwell/
- 118-page exhibit from USA v. Maxwell
- Handwritten manifests with text layer
- **Use case:** Passenger manifest cross-referencing

**EpsteinInvestigation.org** (FREE)
- Community-maintained searchable archive
- 3,000+ flight log entries normalized and geocoded
- Passenger search function
- **Use case:** Quick name lookups against flight database

**CBP FOIA Records** (FREE)
- cbp.gov/document/foia-record/jeffrey-epstein-records
- Customs & Border Protection records
- Entry/exit data
- **Use case:** Travel pattern verification

### 2.5 Additional Infrastructure

| Tool | Type | Best For |
|------|------|----------|
| Hunchly | PAID | Evidence capture during web research (SHA-256 hashed) |
| Intelligence X | FREEMIUM | Historical web data, leaked databases, deep web indexing |
| OSINT Framework | FREE | Categorized directory of free OSINT tools |
| Google Dorks | FREE | Advanced search operators for finding exposed documents |
| Wayback Machine | FREE | Archived web pages, deleted profiles |
| Have I Been Pwned | FREE | Checking breach exposure for associated emails |
| ExifTool / FOCA | FREE | Metadata extraction from documents and images |
| DataSploit | FREE/OSS | Multi-source OSINT aggregation |
| 1TRACE | PAID | ISO 27001 certified, crypto tracing, financial forensics |
| Babel Street | PAID | 200+ language analysis, multilingual identity resolution |

---

## 3. Recommended Enrichment Pipeline

### Phase 1: Structured Data Extraction (Complete)
- Parse full PDF into CSV/JSON with fields: camp, name, suffix, title
- Tag known public figures with category and description
- Output: Searchable interactive explorer ✅

### Phase 2: Automated Public Records Sweep
1. **FEC API batch:** Run all 1,500 names through OpenFEC to map political donations
2. **SEC EDGAR text search:** Run top 200 names to identify board memberships
3. **OpenCorporates:** Cross-reference for corporate officer/director roles
4. **OpenSecrets:** Check for revolving door entries (government ↔ private sector)

### Phase 3: Network Analysis
- Build adjacency matrix: members who share corporate boards
- Map camp co-membership with FEC donation recipient overlap
- Identify "bridge" members who connect otherwise separate power clusters
- Generate force-directed graph visualization

### Phase 4: Deep Enrichment (Top 50)
- Full biographical profiles with career timeline
- Financial disclosure summaries where available
- Media mention analysis (sentiment and frequency)
- Epstein file cross-reference against full DOJ release

### Phase 5: Cross-Reference Layers
- Epstein contacts book (full)
- Epstein flight logs (all available manifests)
- Council on Foreign Relations membership
- Bilderberg Group attendance lists
- Trilateral Commission membership
- World Economic Forum participation

---

## 4. Implementation Notes

### SpiderFoot Setup for This Project

```bash
git clone https://github.com/smicallef/spiderfoot.git
cd spiderfoot
pip install -r requirements.txt
python3 ./sf.py -l 127.0.0.1:5001
```

Configure a scan targeting "HUMAN_NAME" entity type. For batch processing, use CLI mode:

```bash
python3 ./sf.py -s "Henry Kissinger" -t HUMAN_NAME -o csv
```

### FEC API Batch Lookup (Python)

```python
import requests, time, json

API_KEY = "YOUR_FEC_API_KEY"  # Free from api.data.gov
BASE = "https://api.open.fec.gov/v1/schedules/schedule_a/"

def lookup_donor(name):
    params = {
        "contributor_name": name,
        "api_key": API_KEY,
        "per_page": 20,
        "sort": "-contribution_receipt_amount"
    }
    r = requests.get(BASE, params=params)
    return r.json().get("results", [])

# Iterate over Grove members
for member in grove_members:
    last_name = member["name"].split(",")[0].strip()
    results = lookup_donor(last_name)
    # Store results
    time.sleep(0.5)  # Rate limiting
```

---

## 5. Legal and Ethical Considerations

- All enrichment relies exclusively on publicly available data sources
- FEC data is public record; SEC filings are public record
- Person names from the Grove list are already published via journalistic sources
- Epstein files are government releases under the Epstein Files Transparency Act
- No intrusive surveillance, no private data access, no social engineering
- All tools used are standard OSINT industry practice
- Research conducted for journalistic and public interest analysis

---

*Prepared by CrimsonVector Security LLC — OSINT & Threat Intelligence Research*
