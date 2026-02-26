import { useState, useMemo } from 'react'
import { allMembers, notableFigures, profiles, powerCamps } from './data'

// Enrich members with notable figure data
const enrichedMembers = allMembers.map(m => {
  const notable = notableFigures[m.name]
  // Also check deep profiles for additional enrichment
  const deepProfile = profiles.find(p => p.name === m.name)
  return {
    ...m,
    isNotable: !!notable || !!deepProfile,
    cat: notable?.cat || deepProfile?.cat || null,
    desc: deepProfile?.desc || notable?.desc || null,
    notoriety: notable?.notoriety || (deepProfile?.tier === 1 ? 5 : deepProfile?.tier === 2 ? 3 : 0),
    deepProfile: deepProfile || null,
  }
})

// Styles
const mono = { fontFamily: "'JetBrains Mono', monospace", fontWeight: 300 }
const serif = { fontFamily: "'Cormorant Garamond', serif" }

const badge = (text, highlight) => ({
  ...mono, fontSize: '8px', color: highlight ? '#fff' : '#444',
  border: '1px solid #1a1a1a', padding: '2px 8px', letterSpacing: '1px',
  background: highlight ? '#1a1a1a' : 'transparent',
})

export default function App() {
  const [view, setView] = useState('registry')
  const [search, setSearch] = useState('')
  const [filterCamp, setFilterCamp] = useState('All')
  const [filterCat, setFilterCat] = useState('All')
  const [notableOnly, setNotableOnly] = useState(false)
  const [sortBy, setSortBy] = useState('camp')
  const [selectedCamp, setSelectedCamp] = useState(null)
  const [selectedProfile, setSelectedProfile] = useState(null)

  // Stats
  const stats = useMemo(() => {
    const notable = enrichedMembers.filter(m => m.isNotable)
    const camps = [...new Set(enrichedMembers.map(m => m.camp.split('/')[0]))]
    const byCat = {}
    notable.forEach(m => { if (m.cat) byCat[m.cat] = (byCat[m.cat] || 0) + 1 })
    return { total: enrichedMembers.length, notable: notable.length, campCount: camps.length, byCat }
  }, [])

  // Filtered/sorted members
  const filtered = useMemo(() => {
    let list = enrichedMembers
    if (search) {
      const q = search.toLowerCase()
      list = list.filter(m => m.name.toLowerCase().includes(q) || (m.desc && m.desc.toLowerCase().includes(q)))
    }
    if (filterCamp !== 'All') list = list.filter(m => m.camp === filterCamp || m.camp.startsWith(filterCamp + '/'))
    if (filterCat !== 'All') list = list.filter(m => m.cat === filterCat)
    if (notableOnly) list = list.filter(m => m.isNotable)
    if (sortBy === 'camp') list = [...list].sort((a, b) => a.camp.localeCompare(b.camp) || a.name.localeCompare(b.name))
    else if (sortBy === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name))
    else if (sortBy === 'notoriety') list = [...list].sort((a, b) => (b.notoriety || 0) - (a.notoriety || 0))
    return list
  }, [search, filterCamp, filterCat, notableOnly, sortBy])

  // Unique camps for filter
  const campList = useMemo(() => {
    return [...new Set(enrichedMembers.map(m => m.camp))].sort()
  }, [])

  // Camp groups for camp view
  const campGroups = useMemo(() => {
    const groups = {}
    filtered.forEach(m => {
      const base = m.camp.split('/')[0]
      if (!groups[base]) groups[base] = []
      groups[base].push(m)
    })
    return Object.entries(groups).sort((a, b) => a[0].localeCompare(b[0]))
  }, [filtered])

  // Network data for SVG
  const networkData = useMemo(() => {
    const camps = Object.entries(powerCamps)
    const cx = 400, cy = 300, radius = 220
    const nodes = camps.map(([name, data], i) => {
      const angle = (i / camps.length) * Math.PI * 2 - Math.PI / 2
      return {
        id: name, x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius,
        notable: data.notable, desc: data.desc,
        members: profiles.filter(p => p.camp === name || p.camp.startsWith(name)),
      }
    })
    const edges = []
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const shared = nodes[i].members.filter(m1 => nodes[j].members.some(m2 => m1.cat === m2.cat))
        if (shared.length > 0) edges.push({ from: i, to: j, weight: shared.length })
      }
    }
    return { nodes, edges }
  }, [])

  // Deep profiles filtered
  const filteredProfiles = useMemo(() => {
    let p = profiles
    if (filterCat !== 'All') p = p.filter(x => x.cat === filterCat)
    return p.sort((a, b) => a.tier - b.tier || a.name.localeCompare(b.name))
  }, [filterCat])

  const tabs = [
    { id: 'registry', label: 'REGISTRY' },
    { id: 'camps', label: 'CAMP VIEW' },
    { id: 'network', label: 'NETWORK' },
    { id: 'profiles', label: 'PROFILES' },
    { id: 'epstein', label: 'EPSTEIN X-REF' },
    { id: 'osint', label: 'OSINT TOOLKIT' },
  ]

  return (
    <div style={{ minHeight: '100vh', background: '#000' }}>
      {/* Header */}
      <header style={{ borderBottom: '1px solid #111', padding: '28px 24px 24px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ ...mono, fontSize: 9, color: '#333', letterSpacing: 3, marginBottom: 8 }}>
            OPEN SOURCE INTELLIGENCE · NETWORK ANALYSIS · DEEP ENRICHMENT
          </div>
          <h1 style={{ ...serif, fontSize: 32, fontWeight: 400, color: '#fff', margin: '0 0 4px' }}>
            Grove Intelligence Explorer
          </h1>
          <p style={{ ...mono, fontSize: 10, color: '#333', margin: 0 }}>
            {stats.total} members · {stats.notable} identified · {stats.campCount} camps · {profiles.filter(p => p.epstein).length} Epstein cross-refs
          </p>
        </div>
      </header>

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '20px 24px' }}>
        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '1px', marginBottom: 24, background: '#111' }}>
          {[
            { label: 'MEMBERS', value: stats.total },
            { label: 'IDENTIFIED', value: stats.notable },
            { label: 'CAMPS', value: stats.campCount },
            { label: 'GOV / MIL', value: (stats.byCat['Government'] || 0) + (stats.byCat['Military/Intelligence'] || 0) },
            { label: 'FINANCE', value: stats.byCat['Business/Finance'] || 0 },
            { label: 'MEDIA / ACAD', value: (stats.byCat['Media/Entertainment'] || 0) + (stats.byCat['Academia'] || 0) },
          ].map((s, i) => (
            <div key={i} style={{ background: '#000', padding: '18px 16px' }}>
              <div style={{ ...mono, fontSize: 9, color: '#444', letterSpacing: 2, marginBottom: 8 }}>{s.label}</div>
              <div style={{ ...mono, fontSize: 22, color: '#fff' }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Navigation */}
        <nav style={{ display: 'flex', gap: 1, marginBottom: 24, borderBottom: '1px solid #111', paddingBottom: 16, flexWrap: 'wrap' }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => { setView(t.id); setSelectedProfile(null); setSelectedCamp(null) }}
              style={{
                background: view === t.id ? '#111' : 'transparent', border: '1px solid #111',
                padding: '8px 20px', color: view === t.id ? '#fff' : '#444', cursor: 'pointer',
                ...mono, fontSize: 10, letterSpacing: 1.5,
              }}>{t.label}</button>
          ))}
        </nav>

        {/* Controls (shared for registry + camp view) */}
        {(view === 'registry' || view === 'camps') && (
          <div style={{ borderBottom: '1px solid #111', paddingBottom: 16, marginBottom: 24, display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search names, descriptions..."
              style={{ background: '#050505', border: '1px solid #111', padding: '8px 14px', color: '#fff', ...mono, fontSize: 11, width: 260 }} />
            <select value={filterCamp} onChange={e => setFilterCamp(e.target.value)}
              style={{ background: '#050505', border: '1px solid #111', padding: '8px 10px', color: '#888', ...mono, fontSize: 10 }}>
              <option value="All">All Camps</option>
              {campList.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <select value={filterCat} onChange={e => setFilterCat(e.target.value)}
              style={{ background: '#050505', border: '1px solid #111', padding: '8px 10px', color: '#888', ...mono, fontSize: 10 }}>
              <option value="All">All Sectors</option>
              {['Government', 'Business/Finance', 'Military/Intelligence', 'Technology', 'Media/Entertainment', 'Academia'].map(c =>
                <option key={c} value={c}>{c}</option>
              )}
            </select>
            <label style={{ ...mono, fontSize: 10, color: '#444', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
              <input type="checkbox" checked={notableOnly} onChange={e => setNotableOnly(e.target.checked)} /> NOTABLE ONLY
            </label>
            <select value={sortBy} onChange={e => setSortBy(e.target.value)}
              style={{ background: '#050505', border: '1px solid #111', padding: '8px 10px', color: '#888', ...mono, fontSize: 10 }}>
              <option value="camp">Sort: Camp</option>
              <option value="name">Sort: Name</option>
              <option value="notoriety">Sort: Notoriety</option>
            </select>
            <span style={{ ...mono, fontSize: 10, color: '#333', marginLeft: 'auto' }}>{filtered.length} results</span>
          </div>
        )}

        {/* ─── REGISTRY VIEW ─── */}
        {view === 'registry' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            {filtered.map((m, i) => (
              <div key={i} onClick={() => m.isNotable && setSelectedProfile(selectedProfile === m.name ? null : m.name)}
                style={{
                  padding: '10px 16px', background: '#000', border: '1px solid #0a0a0a',
                  borderLeft: selectedProfile === m.name ? '1px solid #fff' : '1px solid #111',
                  cursor: m.isNotable ? 'pointer' : 'default', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                }}>
                <div>
                  <span style={{ fontSize: 13, color: m.isNotable ? '#fff' : '#555' }}>{m.name}</span>
                  {m.isNotable && m.desc && <span style={{ ...mono, fontSize: 10, color: '#333', marginLeft: 12 }}>{m.desc.slice(0, 60)}</span>}
                </div>
                <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                  <span style={badge(m.camp, false)}>{m.camp}</span>
                  {m.cat && <span style={badge(m.cat, false)}>{m.cat}</span>}
                  {m.deepProfile?.epstein && <span style={badge('EPSTEIN', true)}>EPSTEIN</span>}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ─── CAMP VIEW ─── */}
        {view === 'camps' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {campGroups.map(([camp, members]) => (
              <div key={camp} style={{ borderLeft: '1px solid #111', paddingLeft: 16 }}>
                <h3 style={{ ...serif, fontSize: 20, fontWeight: 400, color: '#fff', marginBottom: 8 }}>
                  {camp} <span style={{ ...mono, fontSize: 10, color: '#333', marginLeft: 8 }}>{members.length}</span>
                </h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                  {members.map((m, i) => (
                    <span key={i} style={{
                      ...mono, fontSize: 11, color: m.isNotable ? '#fff' : '#444',
                      padding: '4px 10px', background: m.isNotable ? '#0a0a0a' : 'transparent',
                      border: '1px solid #111',
                    }}>{m.name}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ─── NETWORK VIEW ─── */}
        {view === 'network' && (
          <div>
            <p style={{ ...mono, fontSize: 10, color: '#444', lineHeight: 1.8, marginBottom: 20 }}>
              Camp clustering reveals how power concentrates. Node size = notable member count. Lines = shared sector overlap. Click a camp to explore.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24 }}>
              <div style={{ background: '#050505', border: '1px solid #111', minHeight: 600 }}>
                <svg viewBox="0 0 800 600" style={{ width: '100%', height: '100%' }}>
                  {networkData.edges.filter(e => e.weight > 1).map((e, i) => (
                    <line key={i} x1={networkData.nodes[e.from].x} y1={networkData.nodes[e.from].y}
                      x2={networkData.nodes[e.to].x} y2={networkData.nodes[e.to].y}
                      stroke="#111" strokeWidth={Math.min(e.weight * 0.3, 1.5)} />
                  ))}
                  {networkData.nodes.map((n, i) => {
                    const r = 8 + n.notable * 3
                    const sel = selectedCamp === n.id
                    return (
                      <g key={i} style={{ cursor: 'pointer', opacity: selectedCamp && !sel ? 0.3 : 1, transition: 'opacity 0.2s' }}
                        onClick={() => setSelectedCamp(sel ? null : n.id)}>
                        <circle cx={n.x} cy={n.y} r={r} fill={sel ? '#222' : '#0a0a0a'} stroke={sel ? '#fff' : '#333'} strokeWidth={sel ? 1.5 : 0.5} />
                        <text x={n.x} y={n.y + r + 14} textAnchor="middle" fill={sel ? '#fff' : '#555'} fontSize="9" fontFamily="JetBrains Mono" fontWeight="300">{n.id}</text>
                        <text x={n.x} y={n.y + 3} textAnchor="middle" fill={sel ? '#fff' : '#666'} fontSize="10" fontFamily="JetBrains Mono" fontWeight="400">{n.notable}</text>
                      </g>
                    )
                  })}
                </svg>
              </div>
              <div style={{ background: '#050505', border: '1px solid #111', padding: 20, overflowY: 'auto', maxHeight: 600 }}>
                {selectedCamp ? (
                  <>
                    <h3 style={{ ...serif, fontSize: 22, color: '#fff', margin: '0 0 8px', fontWeight: 400 }}>{selectedCamp}</h3>
                    <p style={{ ...mono, fontSize: 10, color: '#555', lineHeight: 1.7, margin: '0 0 16px' }}>{powerCamps[selectedCamp]?.desc}</p>
                    <div style={{ ...mono, fontSize: 9, color: '#333', letterSpacing: 2, marginBottom: 10 }}>MEMBERS</div>
                    {profiles.filter(p => p.camp === selectedCamp || p.camp.startsWith(selectedCamp)).map((p, i) => (
                      <div key={i} style={{ padding: '8px 10px', borderLeft: '1px solid #222', marginBottom: 4, cursor: 'pointer' }}
                        onClick={() => setSelectedProfile(selectedProfile === p.name ? null : p.name)}>
                        <div style={{ fontSize: 12, color: '#fff' }}>{p.name}</div>
                        <div style={{ fontSize: 10, color: '#444', marginTop: 2 }}>{p.desc?.slice(0, 80)}...</div>
                        <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                          <span style={badge(p.cat, false)}>{p.cat}</span>
                          {p.epstein && <span style={badge('EPSTEIN', true)}>EPSTEIN</span>}
                        </div>
                      </div>
                    ))}
                  </>
                ) : (
                  <div>
                    <div style={{ ...mono, fontSize: 9, letterSpacing: 1.5, color: '#222', marginBottom: 12 }}>CAMP RANKINGS BY POWER</div>
                    {Object.entries(powerCamps).sort((a, b) => b[1].notable - a[1].notable).map(([name, data], i) => (
                      <div key={i} onClick={() => setSelectedCamp(name)}
                        style={{ cursor: 'pointer', padding: '4px 0', display: 'flex', justifyContent: 'space-between', color: '#555', ...mono, fontSize: 11 }}>
                        <span>{name}</span>
                        <span style={{ color: '#333' }}>{data.notable}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ─── PROFILES VIEW ─── */}
        {view === 'profiles' && (
          <div>
            <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
              {['All', 'Government', 'Business/Finance', 'Military/Intelligence', 'Technology', 'Media/Entertainment', 'Academia'].map(c => (
                <button key={c} onClick={() => setFilterCat(c === 'All' ? 'All' : c)}
                  style={{
                    background: filterCat === c ? '#111' : '#000', border: '1px solid #111', padding: '6px 14px',
                    color: filterCat === c ? '#fff' : '#444', cursor: 'pointer', ...mono, fontSize: 9, letterSpacing: 1,
                  }}>{c.toUpperCase()}</button>
              ))}
              <span style={{ ...mono, fontSize: 10, color: '#333', marginLeft: 'auto' }}>{filteredProfiles.length} profiles</span>
            </div>
            {filteredProfiles.map((p, i) => (
              <div key={i} onClick={() => setSelectedProfile(selectedProfile === p.name ? null : p.name)}
                style={{
                  background: '#000', border: '1px solid #0a0a0a', padding: '16px 20px', cursor: 'pointer', marginBottom: 1,
                  borderLeft: selectedProfile === p.name ? '1px solid #fff' : '1px solid #111',
                }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontSize: 14, color: '#fff', marginBottom: 4 }}>{p.name}</div>
                    <div style={{ fontSize: 11, color: '#666', fontWeight: 300, lineHeight: 1.5 }}>{p.desc}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                    <span style={badge(p.cat, false)}>{p.cat}</span>
                    <span style={badge(p.camp, false)}>{p.camp}</span>
                    {p.tier === 1 && <span style={badge('T1', true)}>T1</span>}
                    {p.epstein && <span style={badge('EPSTEIN', true)}>EPSTEIN</span>}
                  </div>
                </div>
                {selectedProfile === p.name && (
                  <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid #111' }}>
                    {p.orgs?.length > 0 && (
                      <div style={{ marginBottom: 10 }}>
                        <div style={{ ...mono, fontSize: 9, color: '#333', letterSpacing: 2, marginBottom: 6 }}>AFFILIATIONS</div>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          {p.orgs.map((o, j) => (
                            <span key={j} style={{ ...mono, fontSize: 10, color: '#666', background: '#050505', border: '1px solid #111', padding: '3px 10px' }}>{o}</span>
                          ))}
                        </div>
                      </div>
                    )}
                    {p.epstein && (
                      <div style={{ background: '#050505', padding: '10px 14px', borderLeft: '1px solid #333' }}>
                        <div style={{ ...mono, fontSize: 9, color: '#fff', letterSpacing: 2, marginBottom: 4 }}>EPSTEIN CONNECTION</div>
                        <div style={{ fontSize: 11, color: '#666' }}>{p.epsteinNote}</div>
                      </div>
                    )}
                    <div style={{ marginTop: 10, ...mono, fontSize: 9, color: '#222', letterSpacing: 1 }}>
                      LOOKUP:{' '}
                      <a href={`https://www.fec.gov/data/receipts/individual-contributions/?contributor_name=${encodeURIComponent(p.name.split(',')[0])}`} target="_blank" rel="noopener">FEC Donations</a>
                      {' · '}
                      <a href={`https://www.opensecrets.org/search?q=${encodeURIComponent(p.name.split(',').reverse().join(' ').trim())}&type=donors`} target="_blank" rel="noopener">OpenSecrets</a>
                      {' · '}
                      <a href={`https://efts.sec.gov/LATEST/search-index?q=${encodeURIComponent(p.name.split(',').reverse().join(' ').trim())}`} target="_blank" rel="noopener">SEC EDGAR</a>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ─── EPSTEIN X-REF ─── */}
        {view === 'epstein' && (
          <div>
            <div style={{ background: '#050505', border: '1px solid #111', padding: 20, marginBottom: 20 }}>
              <div style={{ ...mono, fontSize: 10, color: '#fff', letterSpacing: 1, marginBottom: 8 }}>METHODOLOGY NOTE</div>
              <div style={{ fontSize: 12, color: '#555', lineHeight: 1.7 }}>
                Cross-reference performed against publicly available Epstein contacts book, flight logs (DocumentCloud), DOJ released files (Jan 2026), and Bloomberg email cache (Sept 2025). Appearance in Epstein's contacts does not imply wrongdoing. Many entries reflect social/professional networking common among elites. This is a starting point for further investigation, not a conclusion.
              </div>
            </div>
            <div style={{ ...mono, fontSize: 9, color: '#333', letterSpacing: 2, marginBottom: 12 }}>GROVE MEMBERS WITH EPSTEIN DATA OVERLAP</div>
            {profiles.filter(p => p.epstein).map((p, i) => (
              <div key={i} style={{ padding: '16px 20px', borderLeft: '1px solid #333', marginBottom: 8, background: '#050505' }}>
                <div style={{ fontSize: 14, color: '#fff', marginBottom: 4 }}>{p.name}</div>
                <div style={{ fontSize: 11, color: '#444', marginBottom: 8 }}>{p.camp} · {p.cat}</div>
                <div style={{ fontSize: 11, color: '#666', lineHeight: 1.6 }}>{p.epsteinNote}</div>
              </div>
            ))}
            <div style={{ marginTop: 24, padding: 16, borderTop: '1px solid #111' }}>
              <div style={{ ...mono, fontSize: 9, color: '#333', letterSpacing: 2, marginBottom: 12 }}>PRIMARY SOURCES</div>
              {[
                { name: 'DOJ Epstein Files', url: 'https://www.justice.gov/epstein/doj-disclosures', note: '3M+ pages released Jan 30, 2026' },
                { name: 'DocumentCloud Flight Logs', url: 'https://www.documentcloud.org/documents/21165424-epstein-flight-logs-released-in-usa-vs-maxwell/', note: '118 pages, USA vs Maxwell' },
                { name: 'CBP Records', url: 'https://www.cbp.gov/document/foia-record/jeffrey-epstein-records', note: 'Customs & Border Protection FOIA' },
                { name: 'Epstein Investigation Archive', url: 'https://www.epsteininvestigation.org/guides/epstein-flight-logs-explained', note: 'Searchable 3000+ flight entries' },
              ].map((s, i) => (
                <div key={i} style={{ marginBottom: 8 }}>
                  <a href={s.url} target="_blank" rel="noopener" style={{ fontSize: 12 }}>{s.name}</a>
                  <span style={{ ...mono, fontSize: 10, color: '#333', marginLeft: 10 }}>{s.note}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ─── OSINT TOOLKIT ─── */}
        {view === 'osint' && (
          <div>
            <p style={{ ...mono, fontSize: 10, color: '#444', lineHeight: 1.8, marginBottom: 24 }}>
              Tools and APIs for enriching the Grove membership list with public records data. Organized by use case.
            </p>
            {[
              { title: 'Person Name Enrichment', tools: [
                { name: 'SpiderFoot', url: 'https://github.com/smicallef/spiderfoot', type: 'FREE / OSS', desc: 'Python OSINT automation. 200+ modules. Accepts person names as seed targets. Cross-references social media, breach data, email, phone.' },
                { name: 'Maltego', url: 'https://www.maltego.com', type: 'FREEMIUM', desc: 'Link analysis and visualization. Transforms connect people to domains, companies, social profiles.' },
                { name: 'OSINT Industries', url: 'https://www.osint.industries', type: 'PAID', desc: 'Real-time lookup by email/phone/name/username. Zero false positive commitment.' },
                { name: 'Social Links / SL API', url: 'https://sociallinks.io', type: 'PAID', desc: '500+ source enrichment. Social media, messengers, dark web. Programmatic API.' },
                { name: 'ShadowDragon', url: 'https://shadowdragon.io', type: 'PAID', desc: '600+ data sources for investigations. Social media profiling + network analysis.' },
              ]},
              { title: 'Political Donations (FEC)', tools: [
                { name: 'OpenFEC API', url: 'https://api.open.fec.gov/developers/', type: 'FREE', desc: 'Official FEC API. Search contributions by name, employer, ZIP. Free API key from api.data.gov.' },
                { name: 'FEC Individual Contributions', url: 'https://www.fec.gov/data/receipts/individual-contributions/', type: 'FREE', desc: 'Web UI for browsing contributions. Downloadable CSV.' },
                { name: 'OpenSecrets', url: 'https://www.opensecrets.org', type: 'FREE', desc: 'Donor lookup, revolving door database, lobbying records.' },
              ]},
              { title: 'Corporate / SEC Filings', tools: [
                { name: 'SEC EDGAR Full-Text', url: 'https://efts.sec.gov/LATEST/search-index', type: 'FREE', desc: 'Search all SEC filings by name. Board memberships, compensation, insider trading.' },
                { name: 'OpenCorporates', url: 'https://opencorporates.com', type: 'FREEMIUM', desc: '200M+ company records globally. Officer/director search.' },
              ]},
              { title: 'Epstein Cross-Reference', tools: [
                { name: 'DOJ Epstein Disclosures', url: 'https://www.justice.gov/epstein/doj-disclosures', type: 'FREE', desc: '3M+ pages released Jan 2026 under Epstein Files Transparency Act.' },
                { name: 'DocumentCloud Flight Logs', url: 'https://www.documentcloud.org/documents/21165424-epstein-flight-logs-released-in-usa-vs-maxwell/', type: 'FREE', desc: '118 pages, USA vs Maxwell exhibit.' },
                { name: 'EpsteinInvestigation.org', url: 'https://www.epsteininvestigation.org', type: 'FREE', desc: 'Community archive. 3,000+ searchable flight entries.' },
              ]},
              { title: 'Investigation Infrastructure', tools: [
                { name: 'Hunchly', url: 'https://hunch.ly', type: 'PAID', desc: 'Automated web capture. SHA-256 hashed evidence chain.' },
                { name: 'Intelligence X', url: 'https://intelx.io', type: 'FREEMIUM', desc: 'Historical web data, leaked databases, deep web indexing.' },
                { name: 'OSINT Framework', url: 'https://osintframework.com', type: 'FREE', desc: 'Categorized directory of free OSINT tools.' },
                { name: '1TRACE', url: 'https://1trace.io', type: 'PAID', desc: 'ISO 27001 certified. Social, geospatial, cyber, financial OSINT. Crypto tracing.' },
              ]},
            ].map((section, si) => (
              <div key={si} style={{ marginBottom: 28 }}>
                <div style={{ ...mono, fontSize: 9, color: '#fff', letterSpacing: 2, marginBottom: 12, paddingBottom: 8, borderBottom: '1px solid #111' }}>
                  {section.title.toUpperCase()}
                </div>
                {section.tools.map((tool, ti) => (
                  <div key={ti} style={{ padding: '12px 16px', marginBottom: 4, borderLeft: '1px solid #1a1a1a' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                      <a href={tool.url} target="_blank" rel="noopener" style={{ color: '#fff', fontSize: 13 }}>{tool.name}</a>
                      <span style={badge(tool.type, tool.type.includes('FREE'))}>{tool.type}</span>
                    </div>
                    <div style={{ fontSize: 11, color: '#444', lineHeight: 1.6 }}>{tool.desc}</div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}

        {/* Footer */}
        <footer style={{ marginTop: 32, padding: '16px 0', borderTop: '1px solid #111', ...mono, fontSize: 9, color: '#1a1a1a', lineHeight: 2 }}>
          Source: Daniel Boguslaw / Deeper States Substack (Feb 24, 2026) · Research tool for journalistic and OSINT analysis · Epstein cross-references reflect publicly available data and do not imply wrongdoing
        </footer>
      </div>
    </div>
  )
}
