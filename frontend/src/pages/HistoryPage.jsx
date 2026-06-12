import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, useInView } from 'framer-motion'
import { Plus, FileSearch } from 'lucide-react'
import Sidebar from '../components/layout/Sidebar'
import GlassyButton from '../components/ui/GlassyButton'
import VerdictBadge from '../components/ui/VerdictBadge'
import { getHistory, deleteAnalysis } from '../api/analyze'

/* ─── sector icon map ─────────────────────────────────── */
function SectorIcon({ sector = '' }) {
  const s = sector.toLowerCase()
  const style = { width: 20, height: 20, color: '#999' }

  if (s.includes('ai') || s.includes('ml'))
    return <svg style={style} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5.64 5.64l2.12 2.12M16.24 16.24l2.12 2.12M5.64 18.36l2.12-2.12M16.24 7.76l2.12-2.12"/></svg>

  if (s.includes('fin') || s.includes('wealth') || s.includes('lend'))
    return <svg style={style} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>

  if (s.includes('health') || s.includes('bio') || s.includes('med'))
    return <svg style={style} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>

  if (s.includes('dev') || s.includes('saas') || s.includes('infra') || s.includes('cloud') || s.includes('data'))
    return <svg style={style} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>

  if (s.includes('web3') || s.includes('dao') || s.includes('crypto'))
    return <svg style={style} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2"/><line x1="12" y1="22" x2="12" y2="15.5"/><polyline points="22 8.5 12 15.5 2 8.5"/></svg>

  if (s.includes('robot') || s.includes('drone') || s.includes('deep') || s.includes('nano'))
    return <svg style={style} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4M8 11V9M16 11V9"/></svg>

  if (s.includes('clean') || s.includes('agri') || s.includes('green'))
    return <svg style={style} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M2 22c1.25-1.25 2.5-2.5 5-2.5S9.75 20.75 12 22c1.25-1.25 2.5-2.5 5-2.5s3.75 1.25 5 2.5M12 18V8"/><path d="M7 12c0-4 2.5-7 5-8 2.5 1 5 4 5 8"/></svg>

  if (s.includes('edu'))
    return <svg style={style} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M22 10v6M2 10l10-5 10 5-10 5-10-5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>

  if (s.includes('logistic') || s.includes('supply') || s.includes('route'))
    return <svg style={style} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="1" y="3" width="15" height="13" rx="1"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>

  return <svg style={style} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></svg>
}

/* ─── single card with scroll-triggered reveal ────────── */
function AnalysisCard({ item, index, onView, onDelete }) {
  const ref    = useRef(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -60px 0px' })

  const [hovered, setHovered]   = useState(false)
  const [plusHover, setPlusHover] = useState(false)

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 22 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 22 }}
      transition={{ duration: 0.5, delay: (index % 3) * 0.07, ease: [0.22, 0.68, 0, 1.2] }}
      onClick={() => onView(item.job_id)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        padding: '18px 20px',
        background: hovered ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.03)',
        border: `1px solid ${hovered ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.08)'}`,
        borderRadius: '12px',
        cursor: 'pointer',
        position: 'relative',
        transform: hovered ? 'translateY(-3px)' : 'translateY(0)',
        boxShadow: hovered ? '0 10px 36px rgba(0,0,0,0.45)' : 'none',
        transition: 'background 0.22s ease, border-color 0.22s ease, transform 0.22s ease, box-shadow 0.22s ease',
      }}
    >
      {/* icon box */}
      <div style={{
        width: 46, height: 46, flexShrink: 0,
        borderRadius: '10px',
        background: hovered ? 'rgba(255,255,255,0.09)' : 'rgba(255,255,255,0.05)',
        border: `1px solid ${hovered ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.08)'}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'background 0.22s, border-color 0.22s',
      }}>
        <SectorIcon sector={item.sector} />
      </div>

      {/* text */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '5px', flexWrap: 'wrap' }}>
          <span style={{
            fontSize: '15px', fontWeight: 600, color: '#fff',
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          }}>
            {item.startup}
          </span>
          <VerdictBadge verdict={item.recommendation || 'UNKNOWN'} />
        </div>
        <div style={{ fontSize: '12px', color: '#666', display: 'flex', alignItems: 'center', gap: '6px' }}>
          {item.score != null && (
            <>
              <span style={{ color: '#0099ff', fontWeight: 600 }}>
                {parseFloat(item.score).toFixed(1)}
              </span>
              <span style={{ color: '#333' }}>·</span>
            </>
          )}
          <span>
            {item.created_at
              ? new Date(item.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
              : '—'}
          </span>
          {item.stage && <><span style={{ color: '#333' }}>·</span><span>{item.stage}</span></>}
        </div>
      </div>

      {/* + button — top-right, exact Featureful style */}
      <button
        onClick={e => { e.stopPropagation(); onView(item.job_id) }}
        onMouseEnter={() => setPlusHover(true)}
        onMouseLeave={() => setPlusHover(false)}
        style={{
          position: 'absolute', top: 14, right: 14,
          width: 26, height: 26,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          border: 'none',
          background: plusHover ? 'rgba(255,255,255,0.09)' : 'transparent',
          borderRadius: '6px',
          cursor: 'pointer',
          color: plusHover ? '#fff' : '#3a3a3a',
          transform: plusHover ? 'scale(1.15) rotate(90deg)' : 'scale(1) rotate(0deg)',
          transition: 'color 0.18s, background 0.18s, transform 0.2s',
        }}
      >
        <Plus size={15} />
      </button>
    </motion.div>
  )
}

/* ─── page ────────────────────────────────────────────── */
const PAGE_SIZE = 9   // 3 rows × 3 cols

export default function HistoryPage() {
  const [items,   setItems]   = useState([])
  const [loading, setLoading] = useState(true)
  const [filter,  setFilter]  = useState('all')
  const [page,    setPage]    = useState(1)
  const [total,   setTotal]   = useState(0)
  const navigate = useNavigate()

  /* ── fetch ── */
  const load = async () => {
    setLoading(true)
    try {
      const data = await getHistory({ page, page_size: PAGE_SIZE })
      setItems(data.items)
      setTotal(data.total)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [page])

  /* ── filter client-side ── */
  const filtered = filter === 'all'
    ? items
    : items.filter(i => (i.recommendation || '').toLowerCase().includes(filter))

  const totalPages = Math.ceil(total / PAGE_SIZE)

  /* ── handlers ── */
  const handleView = (id) => navigate(`/results/${id}`)

  const handleDelete = async (id, e) => {
    e.stopPropagation()
    await deleteAnalysis(id)
    load()
  }

  /* ── skeleton cards ── */
  const SkeletonCard = () => (
    <div style={{
      height: 82, borderRadius: '12px',
      background: 'rgba(255,255,255,0.02)',
      border: '1px solid rgba(255,255,255,0.06)',
      animation: 'pulse 1.6s ease-in-out infinite',
    }} />
  )

  return (
    <div style={{ display: 'flex', background: '#080808', minHeight: '100vh' }}>
      <Sidebar />

      <main style={{ marginLeft: '220px', flex: 1, minHeight: '100vh' }}>

        {/* ── HERO — mirrors "Road MAP" exactly ── */}
        <div style={{
          textAlign: 'center',
          paddingTop: '110px',
          paddingBottom: '52px',
          position: 'relative',
        }}>
          {/* subtle top glow */}
          <div style={{
            position: 'absolute', top: 0, left: '50%',
            transform: 'translateX(-50%)',
            width: '500px', height: '300px',
            background: 'radial-gradient(ellipse at top, rgba(255,255,255,0.025) 0%, transparent 70%)',
            pointerEvents: 'none',
          }} />

          {/* BIG TITLE */}
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.08, ease: [0.22, 0.68, 0, 1.2] }}
            style={{
              fontSize: 'clamp(68px, 10.5vw, 112px)',
              fontWeight: 800,
              lineHeight: 0.92,
              letterSpacing: '-0.045em',
              marginBottom: '18px',
              color: '#fff',
            }}
          >
            <span style={{
              fontFamily: "'Playfair Display', serif",
              fontStyle: 'italic',
              fontWeight: 700,
            }}>
              Analysis
            </span>
            {' '}
            <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 800 }}>
              HISTORY
            </span>
          </motion.h1>

          {/* subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.22 }}
            style={{ fontSize: '15px', color: '#777', marginBottom: '32px' }}
          >
            All your past due diligence runs.
          </motion.p>

          {/* filter dropdown — exact "All features" pill from reference */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.36 }}
            style={{ display: 'inline-flex' }}
          >
            <select
              value={filter}
              onChange={e => { setFilter(e.target.value); setPage(1) }}
              style={{
                display: 'flex', alignItems: 'center', gap: '10px',
                padding: '12px 42px 12px 20px',
                background: `rgba(255,255,255,0.05) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23888' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E") no-repeat right 16px center`,
                border: '1px solid rgba(255,255,255,0.12)',
                borderRadius: '12px',
                fontSize: '15px', fontWeight: 500, color: '#fff',
                fontFamily: 'Inter, sans-serif',
                appearance: 'none', WebkitAppearance: 'none',
                outline: 'none', cursor: 'pointer',
                minWidth: '210px',
                transition: 'background 0.2s, border-color 0.2s',
              }}
            >
              <option value="all"     style={{ background: '#111' }}>All analyses</option>
              <option value="invest"  style={{ background: '#111' }}>Invest</option>
              <option value="caution" style={{ background: '#111' }}>Caution</option>
              <option value="pass"    style={{ background: '#111' }}>Pass</option>
              <option value="proceed" style={{ background: '#111' }}>Proceed</option>
            </select>
          </motion.div>
        </div>

        {/* ── CARD GRID ── */}
        <div style={{ padding: '0 48px 100px' }}>

          {/* loading skeletons */}
          {loading ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
              {Array.from({ length: 9 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>

          /* empty state */
          ) : filtered.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              style={{ textAlign: 'center', padding: '80px 24px' }}
            >
              <FileSearch size={52} color="#1e1e1e" style={{ margin: '0 auto 20px' }} />
              <p style={{ fontSize: '18px', fontWeight: 600, color: '#333', marginBottom: '8px' }}>
                No analyses yet
              </p>
              <p style={{ fontSize: '14px', color: '#252525', marginBottom: '28px' }}>
                Run your first due diligence to see it here.
              </p>
              <GlassyButton size="sm" onClick={() => navigate('/dashboard')}>
                <Plus size={13} /> Start Analyzing
              </GlassyButton>
            </motion.div>

          /* grid */
          ) : (
            <>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '12px',
              }}>
                {filtered.map((item, i) => (
                  <AnalysisCard
                    key={item.job_id}
                    item={item}
                    index={i}
                    onView={handleView}
                    onDelete={handleDelete}
                  />
                ))}
              </div>

              {/* pagination */}
              {totalPages > 1 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  style={{
                    display: 'flex', alignItems: 'center',
                    justifyContent: 'flex-end', gap: '12px',
                    marginTop: '28px',
                  }}
                >
                  <GlassyButton
                    variant="ghost" size="sm"
                    disabled={page === 1}
                    onClick={() => setPage(p => p - 1)}
                  >
                    ← Previous
                  </GlassyButton>
                  <span style={{ fontSize: '13px', color: '#444' }}>
                    {page} / {totalPages}
                  </span>
                  <GlassyButton
                    variant="ghost" size="sm"
                    disabled={page === totalPages}
                    onClick={() => setPage(p => p + 1)}
                  >
                    Next →
                  </GlassyButton>
                </motion.div>
              )}
            </>
          )}
        </div>

        {/* spin keyframe for skeleton */}
        <style>{`
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50%       { opacity: 0.4; }
          }
          @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@1,700&display=swap');
        `}</style>
      </main>
    </div>
  )
}