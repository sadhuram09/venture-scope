import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, ChevronDown, ArrowUpRight, X, TrendingUp, TrendingDown, Zap, BarChart2, Clock, Cpu } from 'lucide-react'
import Sidebar from '../components/layout/Sidebar'
import CustomCursor from '../components/ui/CustomCursor'
import { submitAnalysis } from '../api/analyze'
import useJobStore from '../store/jobStore'

const sectors = ['Fintech','SaaS','HealthTech','EdTech','DeepTech','Consumer','Marketplace','Infrastructure','Other']
const stages  = ['Pre-Seed','Seed','Series A','Series B','Series C','Growth','Pre-IPO']

const agents = [
  { emoji: '📊', label: 'Market' },
  { emoji: '👤', label: 'Founder' },
  { emoji: '⚔️', label: 'Competitor' },
  { emoji: '💰', label: 'Financial' },
  { emoji: '⚠️', label: 'Risk' },
  { emoji: '🔍', label: 'Critic' },
  { emoji: '📋', label: 'Reconciler' },
]

/* ── Bar chart data ───────────────────────────────────────────────── */
const chartData = [
  { label: 'Jan', a: 55,  b: 38,  c: 22  },
  { label: 'Feb', a: 72,  b: 88,  c: 45  },
  { label: 'Mar', a: 48,  b: 60,  c: 32  },
  { label: 'Apr', a: 90,  b: 75,  c: 55  },
  { label: 'May', a: 64,  b: 50,  c: 38  },
  { label: 'Jun', a: 80,  b: 92,  c: 60  },
  { label: 'Jul', a: 58,  b: 68,  c: 42  },
  { label: 'Aug', a: 44,  b: 52,  c: 30  },
]

const BAR_COLORS = {
  a: { fill: 'rgba(99,102,241,0.85)',  glow: 'rgba(99,102,241,0.5)'  },
  b: { fill: 'rgba(129,140,248,0.60)', glow: 'rgba(129,140,248,0.3)' },
  c: { fill: 'rgba(165,180,252,0.40)', glow: 'rgba(165,180,252,0.2)' },
}

const MAX_H = 100
const CHART_H = 140

function BarChart() {
  const maxVal = Math.max(...chartData.flatMap(d => [d.a, d.b, d.c]))
  return (
    <svg viewBox={`0 0 ${chartData.length * 64} ${CHART_H + 28}`} style={{ width: '100%', overflow: 'visible' }}>
      <defs>
        {['a','b','c'].map(k => (
          <filter key={k} id={`glow-${k}`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3" result="blur"/>
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        ))}
      </defs>
      {/* Horizontal grid lines */}
      {[0, 0.25, 0.5, 0.75, 1].map(t => {
        const y = CHART_H - t * MAX_H
        const val = Math.round(t * 1500)
        return (
          <g key={t}>
            <line x1="0" y1={y} x2={chartData.length * 64} y2={y}
              stroke="rgba(255,255,255,0.05)" strokeWidth="1"/>
            <text x="-4" y={y + 4} textAnchor="end" fontSize="9" fill="rgba(255,255,255,0.2)">
              {val > 0 ? val : '0'}
            </text>
          </g>
        )
      })}

      {/* Bars */}
      {chartData.map((d, gi) => {
        const gx = gi * 64 + 8
        return (
          <g key={d.label}>
            {['a','b','c'].map((k, ki) => {
              const bw = 14
              const bx = gx + ki * (bw + 2)
              const bh = (d[k] / maxVal) * MAX_H
              const by = CHART_H - bh
              return (
                <g key={k}>
                  {/* Glow layer */}
                  <rect x={bx} y={by} width={bw} height={bh} rx="3"
                    fill={BAR_COLORS[k].glow} filter={`url(#glow-${k})`}/>
                  {/* Main bar */}
                  <rect x={bx} y={by} width={bw} height={bh} rx="3"
                    fill={BAR_COLORS[k].fill}/>
                </g>
              )
            })}
            {/* X label */}
            <text x={gx + 22} y={CHART_H + 18} textAnchor="middle" fontSize="10" fill="rgba(255,255,255,0.3)">
              {d.label}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

/* ── Insights ─────────────────────────────────────────────────────── */
const INSIGHTS = [
  { bold: '7 Parallel Agents', rest: 'analyze every startup simultaneously for full coverage.' },
  { bold: 'Groq-powered inference', rest: 'delivers structured memos in ~40 seconds per run.' },
  { bold: 'ChromaDB RAG', rest: 'enriches each analysis with relevant market context.' },
]

const QUICK_ACTIONS = [
  { label: 'New Analysis',        icon: <ArrowUpRight size={13}/> },
  { label: 'View History',        icon: <ArrowUpRight size={13}/> },
  { label: 'Export Last Report',  icon: <ArrowUpRight size={13}/> },
]

/* ── Shared card style ────────────────────────────────────────────── */
const card = {
  background: 'rgba(255,255,255,0.025)',
  border: '1px solid rgba(255,255,255,0.07)',
  borderRadius: '14px',
  backdropFilter: 'blur(12px)',
}

/* ── Input style ──────────────────────────────────────────────────── */
const inputBase = {
  width: '100%',
  background: 'rgba(255,255,255,0.04)',
  border: '1px solid rgba(255,255,255,0.09)',
  borderRadius: '10px',
  padding: '11px 14px',
  color: '#ffffff',
  fontSize: '14px',
  outline: 'none',
  fontFamily: 'Inter, sans-serif',
  transition: 'border-color 0.2s',
}

const css = `
  @keyframes spin { from { transform:rotate(0deg) } to { transform:rotate(360deg) } }
  input::placeholder, textarea::placeholder { color: rgba(255,255,255,0.18); }
  select option { background: #0d0f1a; }
  * { box-sizing: border-box; }
`

export default function DashboardPage() {
  const [startupName, setStartupName] = useState('')
  const [sector,      setSector]      = useState('Fintech')
  const [stage,       setStage]       = useState('Series A')
  const [description, setDescription] = useState('')
  const [loading,     setLoading]     = useState(false)
  const [error,       setError]       = useState('')
  const [showForm,    setShowForm]    = useState(false)

  const { setJobId } = useJobStore()
  const navigate     = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!startupName.trim()) return
    setError('')
    setLoading(true)
    try {
      const data = await submitAnalysis({ startup_name: startupName, sector, stage, description })
      setJobId(data.job_id)
      navigate(`/analysis/${data.job_id}`)
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to start analysis.')
    } finally {
      setLoading(false)
    }
  }

  /* Stats (static display values) */
  const stats = [
    {
      label: 'Total Analyses',
      value: '—',
      delta: null,
      sub: 'All time runs',
      positive: true,
    },
    {
      label: 'Invest Signals',
      value: '—',
      delta: null,
      sub: 'INVEST + STRONG INVEST',
      positive: true,
    },
    {
      label: 'Avg. Score',
      value: '—',
      delta: null,
      sub: 'Across all startups',
      positive: false,
    },
  ]

  return (
    <div style={{ display: 'flex', background: '#080a12', minHeight: '100vh' }}>
      <style>{css}</style>
      <CustomCursor />
      <Sidebar />

      {/* ── Ambient glow ── */}
      <div style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none', overflow: 'hidden' }}>
        <div style={{
          position: 'absolute', bottom: '-60px', left: '80px',
          width: '420px', height: '420px', borderRadius: '50%',
          background: 'radial-gradient(ellipse, rgba(79,70,229,0.28) 0%, transparent 65%)',
          filter: 'blur(40px)',
        }}/>
        <div style={{
          position: 'absolute', top: '-80px', right: '15%',
          width: '300px', height: '300px', borderRadius: '50%',
          background: 'radial-gradient(ellipse, rgba(99,102,241,0.12) 0%, transparent 70%)',
          filter: 'blur(30px)',
        }}/>
        {/* grid */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.013) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.013) 1px, transparent 1px)
          `,
          backgroundSize: '52px 52px',
        }}/>
      </div>

      <main style={{
        marginLeft: '220px', flex: 1,
        padding: '32px 32px 60px',
        position: 'relative', zIndex: 1,
      }}>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >

          {/* ── Top bar ── */}
          <div style={{
            display: 'flex', alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '28px',
          }}>
            <div>
              <h1 style={{ fontSize: '22px', fontWeight: 700, color: '#fff', letterSpacing: '-0.03em', margin: 0 }}>
                Dashboard
              </h1>
              <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.25)', margin: '3px 0 0', letterSpacing: '0.01em' }}>
                7 parallel AI agents · one investment memo
              </p>
            </div>
            <button
              onClick={() => setShowForm(true)}
              style={{
                background: 'linear-gradient(135deg, #4f46e5, #6366f1)',
                border: '1px solid rgba(129,140,248,0.3)',
                color: '#fff', fontSize: '13px', fontWeight: 600,
                padding: '10px 20px', borderRadius: '10px',
                cursor: 'pointer', fontFamily: 'Inter',
                display: 'flex', alignItems: 'center', gap: '6px',
                boxShadow: '0 4px 20px rgba(99,102,241,0.35)',
                transition: 'all 0.2s',
              }}
              onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 6px 28px rgba(99,102,241,0.55)'; e.currentTarget.style.transform = 'translateY(-1px)' }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 4px 20px rgba(99,102,241,0.35)'; e.currentTarget.style.transform = 'none' }}
            >
              New Analysis <ArrowUpRight size={13}/>
            </button>
          </div>

          {/* ── Stat cards ── */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '14px', marginBottom: '16px' }}>
            {stats.map(({ label, value, delta, sub, positive }) => (
              <div key={label} style={{ ...card, padding: '22px 24px' }}>
                <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.35)', margin: '0 0 10px', letterSpacing: '0.02em' }}>
                  {label}
                </p>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', marginBottom: '6px' }}>
                  <span style={{ fontSize: '36px', fontWeight: 800, color: '#fff', letterSpacing: '-0.04em', lineHeight: 1 }}>
                    {value}
                  </span>
                  {delta && (
                    <span style={{
                      display: 'flex', alignItems: 'center', gap: '3px',
                      fontSize: '12px', fontWeight: 600,
                      color: positive ? '#4ade80' : '#f87171',
                      background: positive ? 'rgba(74,222,128,0.08)' : 'rgba(248,113,113,0.08)',
                      border: `1px solid ${positive ? 'rgba(74,222,128,0.2)' : 'rgba(248,113,113,0.2)'}`,
                      borderRadius: '99px', padding: '2px 8px',
                    }}>
                      {positive ? <TrendingUp size={10}/> : <TrendingDown size={10}/>} {delta}
                    </span>
                  )}
                </div>
                <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.2)', margin: 0 }}>{sub}</p>
              </div>
            ))}
          </div>

          {/* ── Chart card ── */}
          <div style={{ ...card, padding: '24px 28px', marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '24px' }}>
              <div>
                <p style={{ fontSize: '15px', fontWeight: 700, color: '#fff', margin: '0 0 4px', letterSpacing: '-0.02em' }}>
                  Analysis Activity
                </p>
                <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.25)', margin: 0 }}>
                  Track agent run performance over time
                </p>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                {['Date ▾', 'View ▾'].map(t => (
                  <button key={t} style={{
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    color: 'rgba(255,255,255,0.4)',
                    fontSize: '11px', padding: '6px 12px', borderRadius: '7px',
                    cursor: 'pointer', fontFamily: 'Inter',
                  }}>
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Chart */}
            <div style={{ paddingLeft: '28px' }}>
              <BarChart />
            </div>

            {/* Legend */}
            <div style={{ display: 'flex', gap: '20px', marginTop: '16px', paddingLeft: '28px' }}>
              {[
                { key: 'a', label: 'Market & Founder' },
                { key: 'b', label: 'Financial & Risk' },
                { key: 'c', label: 'Competitor & Critic' },
              ].map(({ key, label }) => (
                <div key={key} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: BAR_COLORS[key].fill }}/>
                  <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)' }}>{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ── Bottom row: AI Insights + Quick Actions ── */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '14px' }}>

            {/* AI Insights */}
            <div style={{ ...card, padding: '22px 24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{
                    width: '28px', height: '28px', borderRadius: '8px',
                    background: 'rgba(99,102,241,0.12)',
                    border: '1px solid rgba(99,102,241,0.2)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Zap size={13} color="#818cf8"/>
                  </div>
                  <span style={{ fontSize: '14px', fontWeight: 700, color: '#fff', letterSpacing: '-0.01em' }}>
                    AI Insights
                  </span>
                </div>
                <span style={{ fontSize: '18px', color: 'rgba(255,255,255,0.2)', cursor: 'pointer', lineHeight: 1 }}>···</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {INSIGHTS.map(({ bold, rest }, i) => (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'flex-start', gap: '10px',
                    padding: '12px 14px',
                    background: 'rgba(99,102,241,0.04)',
                    border: '1px solid rgba(99,102,241,0.1)',
                    borderRadius: '10px',
                  }}>
                    <div style={{
                      width: '20px', height: '20px', borderRadius: '6px',
                      background: 'rgba(99,102,241,0.15)',
                      border: '1px solid rgba(99,102,241,0.2)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      flexShrink: 0, marginTop: '1px',
                    }}>
                      <Zap size={10} color="#818cf8"/>
                    </div>
                    <p style={{ margin: 0, fontSize: '13px', color: 'rgba(255,255,255,0.5)', lineHeight: 1.5 }}>
                      <strong style={{ color: '#fff', fontWeight: 600 }}>{bold}</strong> {rest}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Actions */}
            <div style={{ ...card, padding: '22px 24px' }}>
              <p style={{ fontSize: '14px', fontWeight: 700, color: '#fff', margin: '0 0 18px', letterSpacing: '-0.01em' }}>
                Quick Actions
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {QUICK_ACTIONS.map(({ label, icon }) => (
                  <button
                    key={label}
                    onClick={() => label === 'New Analysis' ? setShowForm(true) : label === 'View History' ? navigate('/history') : null}
                    style={{
                      width: '100%',
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '11px 14px',
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.07)',
                      borderRadius: '9px',
                      color: 'rgba(255,255,255,0.55)',
                      fontSize: '13px', fontFamily: 'Inter',
                      cursor: 'pointer',
                      transition: 'all 0.18s',
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.background = 'rgba(99,102,241,0.08)'
                      e.currentTarget.style.borderColor = 'rgba(99,102,241,0.2)'
                      e.currentTarget.style.color = '#fff'
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.background = 'rgba(255,255,255,0.03)'
                      e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'
                      e.currentTarget.style.color = 'rgba(255,255,255,0.55)'
                    }}
                  >
                    {label}
                    <span style={{ color: 'rgba(255,255,255,0.3)' }}>{icon}</span>
                  </button>
                ))}
              </div>

              {/* Agent pills */}
              <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.2)', letterSpacing: '0.07em', textTransform: 'uppercase', margin: '0 0 10px', fontWeight: 600 }}>
                  Active Agents
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {agents.map(({ emoji, label }) => (
                    <div key={label} style={{
                      display: 'flex', alignItems: 'center', gap: '4px',
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,255,255,0.07)',
                      borderRadius: '99px', padding: '3px 9px',
                    }}>
                      <span style={{ fontSize: '11px' }}>{emoji}</span>
                      <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.35)', letterSpacing: '0.02em' }}>{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

        </motion.div>
      </main>

      {/* ── New Analysis Modal ── */}
      <AnimatePresence>
        {showForm && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowForm(false)}
              style={{
                position: 'fixed', inset: 0, zIndex: 50,
                background: 'rgba(0,0,0,0.65)',
                backdropFilter: 'blur(6px)',
              }}
            />

            {/* Panel */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 16 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              style={{
                position: 'fixed', zIndex: 51,
                top: '50%', left: '50%',
                transform: 'translate(-50%, -50%)',
                width: '100%', maxWidth: '520px',
                background: '#0d0f1a',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '18px',
                padding: '32px',
                boxShadow: '0 24px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(99,102,241,0.1)',
              }}
            >
              {/* Modal header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px' }}>
                <div>
                  <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#fff', margin: 0, letterSpacing: '-0.02em' }}>
                    New Analysis
                  </h2>
                  <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.25)', margin: '4px 0 0' }}>
                    7 agents · ~40 seconds
                  </p>
                </div>
                <button
                  onClick={() => setShowForm(false)}
                  style={{
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    color: 'rgba(255,255,255,0.5)',
                    width: '32px', height: '32px', borderRadius: '8px',
                    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = '#fff' }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.color = 'rgba(255,255,255,0.5)' }}
                >
                  <X size={14}/>
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                {/* Startup name */}
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ position: 'relative' }}>
                    <Search size={14} style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.2)', pointerEvents: 'none' }}/>
                    <input
                      type="text"
                      placeholder="Enter startup name..."
                      value={startupName}
                      onChange={e => setStartupName(e.target.value)}
                      required
                      style={{
                        ...inputBase,
                        paddingLeft: '38px',
                        fontSize: '16px',
                        padding: '14px 14px 14px 38px',
                        borderRadius: '11px',
                        border: '1px solid rgba(255,255,255,0.1)',
                      }}
                      onFocus={e => e.target.style.borderColor = 'rgba(99,102,241,0.5)'}
                      onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                    />
                  </div>
                </div>

                {/* Sector + Stage */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                  {[
                    { label: 'SECTOR', value: sector, setter: setSector, options: sectors },
                    { label: 'STAGE',  value: stage,  setter: setStage,  options: stages  },
                  ].map(({ label, value, setter, options }) => (
                    <div key={label}>
                      <label style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)', letterSpacing: '0.08em', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
                        {label}
                      </label>
                      <div style={{ position: 'relative' }}>
                        <select
                          value={value}
                          onChange={e => setter(e.target.value)}
                          style={{ ...inputBase, appearance: 'none', paddingRight: '30px', cursor: 'pointer' }}
                        >
                          {options.map(o => <option key={o} value={o}>{o}</option>)}
                        </select>
                        <ChevronDown size={11} style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.25)', pointerEvents: 'none' }}/>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Description */}
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)', letterSpacing: '0.08em', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
                    DESCRIPTION <span style={{ color: 'rgba(255,255,255,0.18)', fontWeight: 400 }}>(optional)</span>
                  </label>
                  <textarea
                    placeholder="Brief description of the startup..."
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    rows={2}
                    maxLength={500}
                    style={{ ...inputBase, resize: 'none', lineHeight: 1.6 }}
                    onFocus={e => e.target.style.borderColor = 'rgba(99,102,241,0.5)'}
                    onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.09)'}
                  />
                </div>

                {/* Error */}
                {error && (
                  <div style={{
                    marginBottom: '14px', fontSize: '13px', color: '#f87171',
                    background: 'rgba(248,113,113,0.08)',
                    border: '1px solid rgba(248,113,113,0.2)',
                    borderRadius: '8px', padding: '10px 14px',
                  }}>
                    {error}
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading || !startupName.trim()}
                  style={{
                    width: '100%',
                    background: loading || !startupName.trim()
                      ? 'rgba(255,255,255,0.06)'
                      : 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)',
                    border: loading || !startupName.trim()
                      ? '1px solid rgba(255,255,255,0.08)'
                      : '1px solid rgba(129,140,248,0.3)',
                    color: loading || !startupName.trim() ? 'rgba(255,255,255,0.25)' : '#fff',
                    fontSize: '14px', fontWeight: 700,
                    cursor: loading || !startupName.trim() ? 'not-allowed' : 'pointer',
                    fontFamily: 'Inter',
                    padding: '14px',
                    borderRadius: '10px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                    letterSpacing: '-0.01em',
                    transition: 'all 0.2s',
                    boxShadow: startupName.trim() && !loading ? '0 4px 24px rgba(99,102,241,0.4)' : 'none',
                  }}
                  onMouseEnter={e => { if (startupName.trim() && !loading) e.currentTarget.style.boxShadow = '0 6px 32px rgba(99,102,241,0.6)' }}
                  onMouseLeave={e => { if (startupName.trim() && !loading) e.currentTarget.style.boxShadow = '0 4px 24px rgba(99,102,241,0.4)' }}
                >
                  {loading ? (
                    <span style={{
                      width: '16px', height: '16px',
                      border: '2px solid rgba(255,255,255,0.3)',
                      borderTopColor: '#fff',
                      borderRadius: '50%',
                      animation: 'spin 0.8s linear infinite',
                      display: 'inline-block',
                    }}/>
                  ) : (
                    <>Run Analysis <ArrowUpRight size={14}/></>
                  )}
                </button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}