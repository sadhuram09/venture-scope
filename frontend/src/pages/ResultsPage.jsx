import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search, Trash2, ArrowUpRight, FileSearch } from 'lucide-react'
import Sidebar from '../components/layout/Sidebar'
import CustomCursor from '../components/ui/CustomCursor'
import { getHistory, deleteAnalysis } from '../api/analyze'

const VERDICT_STYLE = {
  'INVEST':              { color: '#4ade80', bg: 'rgba(74,222,128,0.10)',  border: 'rgba(74,222,128,0.35)',  glow: 'rgba(74,222,128,0.2)'  },
  'STRONG INVEST':       { color: '#60a5fa', bg: 'rgba(96,165,250,0.10)',  border: 'rgba(96,165,250,0.35)',  glow: 'rgba(96,165,250,0.2)'  },
  'INVEST WITH CAUTION': { color: '#fbbf24', bg: 'rgba(251,191,36,0.10)',  border: 'rgba(251,191,36,0.35)',  glow: 'rgba(251,191,36,0.15)' },
  'PASS':                { color: '#f87171', bg: 'rgba(248,113,113,0.10)', border: 'rgba(248,113,113,0.35)', glow: 'rgba(248,113,113,0.15)' },
  'UNKNOWN':             { color: '#666',    bg: 'rgba(100,100,100,0.08)', border: 'rgba(100,100,100,0.2)',  glow: 'transparent'           },
}

const shimmerStyle = `
  @keyframes shimmer {
    0%   { background-position: -200% 0; }
    100% { background-position:  200% 0; }
  }
  @keyframes pulseGlow {
    0%, 100% { opacity: 0.5; }
    50%       { opacity: 1;   }
  }
  * { box-sizing: border-box; }
  input::placeholder { color: #3a3f52; }
  input:focus { outline: none; border-color: rgba(99,102,241,0.4) !important; box-shadow: 0 0 0 3px rgba(99,102,241,0.08); }
`

export default function HistoryPage() {
  const [items,   setItems]   = useState([])
  const [loading, setLoading] = useState(true)
  const [search,  setSearch]  = useState('')
  const [page,    setPage]    = useState(1)
  const [total,   setTotal]   = useState(0)
  const navigate  = useNavigate()
  const pageSize  = 10

  const load = async () => {
    setLoading(true)
    try {
      const data = await getHistory({ page, page_size: pageSize })
      setItems(data.items)
      setTotal(data.total)
    } catch {}
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [page])

  const handleDelete = async (jobId, e) => {
    e.stopPropagation()
    await deleteAnalysis(jobId)
    load()
  }

  const filtered = items.filter(i =>
    i.startup.toLowerCase().includes(search.toLowerCase())
  )

  const totalPages = Math.ceil(total / pageSize)
  const getVerdict = (item) => item.recommendation || 'UNKNOWN'
  const getStyle   = (v) => VERDICT_STYLE[v] || VERDICT_STYLE['UNKNOWN']

  const investCount = items.filter(i =>
    i.recommendation === 'INVEST' || i.recommendation === 'STRONG INVEST'
  ).length
  const completedCount = items.filter(i => i.status === 'completed').length

  return (
    <div style={{ display: 'flex', background: '#06080f', minHeight: '100vh' }}>
      <style>{shimmerStyle}</style>
      <CustomCursor />
      <Sidebar />

      {/* ── Ambient background glows ── */}
      <div style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none', overflow: 'hidden' }}>
        {/* Top centre blue-purple bloom */}
        <div style={{
          position: 'absolute', top: '-120px', left: '50%',
          transform: 'translateX(-50%)',
          width: '700px', height: '500px', borderRadius: '50%',
          background: 'radial-gradient(ellipse, rgba(79,70,229,0.22) 0%, rgba(99,102,241,0.08) 40%, transparent 70%)',
          animation: 'pulseGlow 6s ease-in-out infinite',
        }} />
        {/* Left mid indigo whisper */}
        <div style={{
          position: 'absolute', top: '35%', left: '-80px',
          width: '420px', height: '420px', borderRadius: '50%',
          background: 'radial-gradient(ellipse, rgba(79,70,229,0.10) 0%, transparent 70%)',
        }} />
        {/* Right bottom teal accent */}
        <div style={{
          position: 'absolute', bottom: '10%', right: '-60px',
          width: '340px', height: '340px', borderRadius: '50%',
          background: 'radial-gradient(ellipse, rgba(20,184,166,0.08) 0%, transparent 70%)',
        }} />
        {/* Subtle grid overlay */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.015) 1px, transparent 1px)
          `,
          backgroundSize: '48px 48px',
        }} />
      </div>

      {/* ── Main content ── */}
      <main style={{
        marginLeft: '220px', flex: 1,
        padding: '64px 48px',
        position: 'relative', zIndex: 1,
      }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>

          {/* ── Header ── */}
          <div style={{ marginBottom: '48px', textAlign: 'center' }}>
            {/* Eyebrow tag */}
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '6px',
              background: 'rgba(99,102,241,0.12)',
              border: '1px solid rgba(99,102,241,0.25)',
              borderRadius: '99px',
              padding: '5px 14px',
              marginBottom: '18px',
            }}>
              <div style={{
                width: '6px', height: '6px', borderRadius: '50%',
                background: '#818cf8',
                boxShadow: '0 0 8px rgba(129,140,248,0.8)',
                animation: 'pulseGlow 2.5s ease-in-out infinite',
              }} />
              <span style={{ fontSize: '11px', color: '#818cf8', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                Due Diligence
              </span>
            </div>
            <h1 style={{
              fontSize: '46px', fontWeight: 800,
              letterSpacing: '-0.04em', color: '#fff',
              marginBottom: '10px', lineHeight: 1.1,
              background: 'linear-gradient(135deg, #ffffff 40%, #a5b4fc 100%)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            }}>
              Analysis History
            </h1>
            <p style={{ fontSize: '15px', color: '#3a3f52', letterSpacing: '0.01em' }}>
              All your past due diligence runs.
            </p>
          </div>

          {/* ── Stats bar (glassmorphism cards) ── */}
          <div style={{
            display: 'flex', justifyContent: 'center', gap: '16px',
            marginBottom: '40px', flexWrap: 'wrap',
          }}>
            {[
              { value: total,          label: 'Total Analyses',  accent: '#818cf8', glow: 'rgba(129,140,248,0.15)' },
              { value: investCount,    label: 'Invest Signals',  accent: '#4ade80', glow: 'rgba(74,222,128,0.12)'  },
              { value: completedCount, label: 'Completed',       accent: '#60a5fa', glow: 'rgba(96,165,250,0.12)'  },
            ].map(({ value, label, accent, glow }) => (
              <div key={label} style={{
                textAlign: 'center',
                background: 'rgba(255,255,255,0.03)',
                border: `1px solid rgba(255,255,255,0.07)`,
                borderRadius: '16px',
                padding: '20px 36px',
                backdropFilter: 'blur(12px)',
                position: 'relative',
                overflow: 'hidden',
                minWidth: '140px',
              }}>
                {/* Inner glow spot */}
                <div style={{
                  position: 'absolute', top: '-20px', left: '50%',
                  transform: 'translateX(-50%)',
                  width: '80px', height: '60px', borderRadius: '50%',
                  background: glow, filter: 'blur(16px)',
                  pointerEvents: 'none',
                }} />
                <div style={{
                  fontSize: '26px', fontWeight: 800,
                  color: accent, letterSpacing: '-0.03em',
                  textShadow: `0 0 20px ${glow.replace('0.1', '0.6')}`,
                  position: 'relative',
                }}>
                  {value}
                </div>
                <div style={{
                  fontSize: '11px', color: '#3a3f52',
                  letterSpacing: '0.06em', marginTop: '4px',
                  textTransform: 'uppercase', fontWeight: 600,
                  position: 'relative',
                }}>
                  {label}
                </div>
              </div>
            ))}
          </div>

          {/* ── Search + New Analysis ── */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: '12px',
            marginBottom: '24px', maxWidth: '820px', margin: '0 auto 28px',
          }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Search size={14} style={{
                position: 'absolute', left: '14px', top: '50%',
                transform: 'translateY(-50%)', color: '#3a3f52', pointerEvents: 'none',
              }} />
              <input
                type="text"
                placeholder="Search startups..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{
                  width: '100%',
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '12px',
                  padding: '11px 14px 11px 38px',
                  color: '#fff', fontSize: '14px',
                  fontFamily: 'Inter',
                  transition: 'border-color 0.2s, box-shadow 0.2s',
                  backdropFilter: 'blur(8px)',
                }}
              />
            </div>
            <button
              onClick={() => navigate('/dashboard')}
              style={{
                background: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)',
                border: '1px solid rgba(129,140,248,0.3)',
                color: '#fff', fontSize: '13px', fontWeight: 600,
                cursor: 'pointer', fontFamily: 'Inter',
                padding: '11px 22px', borderRadius: '12px',
                display: 'flex', alignItems: 'center', gap: '6px',
                whiteSpace: 'nowrap',
                boxShadow: '0 4px 24px rgba(99,102,241,0.3), 0 0 0 1px rgba(129,140,248,0.1) inset',
                transition: 'box-shadow 0.2s, transform 0.15s',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.boxShadow = '0 6px 32px rgba(99,102,241,0.5), 0 0 0 1px rgba(129,140,248,0.2) inset'
                e.currentTarget.style.transform = 'translateY(-1px)'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.boxShadow = '0 4px 24px rgba(99,102,241,0.3), 0 0 0 1px rgba(129,140,248,0.1) inset'
                e.currentTarget.style.transform = 'translateY(0)'
              }}
            >
              New Analysis <ArrowUpRight size={13} />
            </button>
          </div>

          {/* ── Table / List ── */}
          <div style={{ maxWidth: '820px', margin: '0 auto' }}>

            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} style={{
                  height: '76px', borderRadius: '14px', marginBottom: '8px',
                  background: 'linear-gradient(90deg, rgba(255,255,255,0.02) 25%, rgba(255,255,255,0.05) 50%, rgba(255,255,255,0.02) 75%)',
                  backgroundSize: '200% 100%',
                  animation: 'shimmer 1.5s infinite',
                }} />
              ))
            ) : filtered.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '100px 0' }}>
                {/* Glow ring around icon */}
                <div style={{
                  width: '72px', height: '72px', borderRadius: '50%',
                  background: 'rgba(99,102,241,0.08)',
                  border: '1px solid rgba(99,102,241,0.15)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 20px',
                  boxShadow: '0 0 32px rgba(99,102,241,0.12)',
                }}>
                  <FileSearch size={28} color="#3a3f52" />
                </div>
                <p style={{ fontSize: '18px', color: '#6b7280', fontWeight: 600, marginBottom: '8px' }}>No analyses yet</p>
                <p style={{ fontSize: '14px', color: '#2d3148', marginBottom: '28px' }}>Run your first analysis to see it here.</p>
                <button
                  onClick={() => navigate('/dashboard')}
                  style={{
                    background: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)',
                    border: 'none', color: '#fff',
                    padding: '12px 28px', borderRadius: '12px',
                    fontSize: '14px', fontWeight: 600, cursor: 'pointer', fontFamily: 'Inter',
                    boxShadow: '0 4px 20px rgba(99,102,241,0.35)',
                  }}
                >
                  Start Analyzing
                </button>
              </div>
            ) : filtered.map((item, i) => {
              const verdict = getVerdict(item)
              const vs      = getStyle(verdict)
              return (
                <motion.div
                  key={item.job_id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04, duration: 0.35 }}
                  onClick={() => navigate(`/results/${item.job_id}`)}
                  style={{
                    display: 'flex', alignItems: 'center',
                    padding: '18px 22px',
                    marginBottom: '8px',
                    borderRadius: '14px',
                    background: 'rgba(255,255,255,0.025)',
                    border: '1px solid rgba(255,255,255,0.06)',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    backdropFilter: 'blur(8px)',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.045)'
                    e.currentTarget.style.borderColor = 'rgba(99,102,241,0.25)'
                    e.currentTarget.style.boxShadow = '0 4px 24px rgba(79,70,229,0.12), inset 0 0 0 1px rgba(99,102,241,0.1)'
                    e.currentTarget.style.transform = 'translateY(-1px)'
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.025)'
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'
                    e.currentTarget.style.boxShadow = 'none'
                    e.currentTarget.style.transform = 'translateY(0)'
                  }}
                >
                  {/* Left accent line */}
                  <div style={{
                    position: 'absolute', left: 0, top: '20%', bottom: '20%',
                    width: '3px', borderRadius: '0 3px 3px 0',
                    background: vs.color,
                    boxShadow: `0 0 12px ${vs.glow}`,
                    opacity: 0.7,
                  }} />

                  {/* Startup name + meta */}
                  <div style={{ flex: 1, minWidth: 0, paddingLeft: '10px' }}>
                    <div style={{
                      fontSize: '15px', fontWeight: 600, color: '#e8eaf6',
                      letterSpacing: '-0.01em', marginBottom: '3px',
                    }}>
                      {item.startup}
                    </div>
                    <div style={{ fontSize: '11px', color: '#3a3f52', letterSpacing: '0.02em' }}>
                      {item.sector} · {item.stage}
                    </div>
                  </div>

                  {/* Verdict badge */}
                  <div style={{ marginRight: '20px' }}>
                    <span style={{
                      background: vs.bg,
                      border: `1px solid ${vs.border}`,
                      color: vs.color,
                      borderRadius: '99px',
                      padding: '4px 13px',
                      fontSize: '10px', fontWeight: 700,
                      letterSpacing: '0.06em', textTransform: 'uppercase',
                      whiteSpace: 'nowrap',
                      boxShadow: `0 0 10px ${vs.glow}`,
                    }}>
                      {verdict}
                    </span>
                  </div>

                  {/* Score */}
                  <div style={{ marginRight: '28px', textAlign: 'right', minWidth: '54px' }}>
                    <span style={{
                      fontSize: '20px', fontWeight: 700, letterSpacing: '-0.02em',
                      color: '#fff',
                      textShadow: '0 0 16px rgba(255,255,255,0.2)',
                    }}>
                      {item.score || '—'}
                    </span>
                    <span style={{ fontSize: '12px', color: '#2d3148' }}>/10</span>
                  </div>

                  {/* Date */}
                  <div style={{ marginRight: '20px', minWidth: '80px', textAlign: 'right' }}>
                    <div style={{
                      fontSize: '12px', color: '#3a3f52',
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,255,255,0.06)',
                      borderRadius: '6px', padding: '3px 8px',
                      display: 'inline-block',
                    }}>
                      {item.created_at
                        ? new Date(item.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                        : '—'}
                    </div>
                  </div>

                  {/* Delete */}
                  <button
                    onClick={e => handleDelete(item.job_id, e)}
                    style={{
                      background: 'none', border: 'none',
                      color: '#2d3148', cursor: 'pointer', padding: '6px',
                      borderRadius: '8px', transition: 'all 0.2s ease',
                      display: 'flex', alignItems: 'center',
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.color = '#f87171'
                      e.currentTarget.style.background = 'rgba(248,113,113,0.08)'
                      e.currentTarget.style.boxShadow = '0 0 12px rgba(248,113,113,0.2)'
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.color = '#2d3148'
                      e.currentTarget.style.background = 'none'
                      e.currentTarget.style.boxShadow = 'none'
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </motion.div>
              )
            })}

            {/* ── Pagination ── */}
            {totalPages > 1 && (
              <div style={{
                display: 'flex', justifyContent: 'center',
                alignItems: 'center', gap: '12px', marginTop: '28px',
              }}>
                <button
                  disabled={page === 1}
                  onClick={() => setPage(p => p - 1)}
                  style={{
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    color: page === 1 ? '#2d3148' : '#818cf8',
                    padding: '8px 20px', borderRadius: '10px',
                    fontSize: '13px',
                    cursor: page === 1 ? 'not-allowed' : 'pointer',
                    fontFamily: 'Inter',
                    transition: 'all 0.2s',
                    boxShadow: page !== 1 ? '0 0 12px rgba(99,102,241,0.12)' : 'none',
                  }}
                >
                  Previous
                </button>
                <span style={{
                  fontSize: '13px', color: '#3a3f52',
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.06)',
                  padding: '6px 14px', borderRadius: '8px',
                }}>
                  {page} / {totalPages}
                </span>
                <button
                  disabled={page === totalPages}
                  onClick={() => setPage(p => p + 1)}
                  style={{
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    color: page === totalPages ? '#2d3148' : '#818cf8',
                    padding: '8px 20px', borderRadius: '10px',
                    fontSize: '13px',
                    cursor: page === totalPages ? 'not-allowed' : 'pointer',
                    fontFamily: 'Inter',
                    transition: 'all 0.2s',
                    boxShadow: page !== totalPages ? '0 0 12px rgba(99,102,241,0.12)' : 'none',
                  }}
                >
                  Next
                </button>
              </div>
            )}
          </div>

        </motion.div>
      </main>
    </div>
  )
}