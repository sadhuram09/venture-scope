import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle, Circle, Loader, AlertCircle } from 'lucide-react'
import Sidebar from '../components/layout/Sidebar'
import { getJobStatus } from '../api/analyze'
import { usePolling } from '../hooks/usePolling'

/* ── Agent definitions with unique SVG illustrations ───────────────────── */
const AGENTS = [
  {
    key: 'market',
    label: 'Market Analysis',
    desc: 'Sizing the opportunity and mapping demand signals across the landscape.',
    emoji: '📊',
    illustration: (
      <svg viewBox="0 0 220 110" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
        {/* Grid lines */}
        {[20,40,60,80].map(y => (
          <line key={y} x1="10" y1={y} x2="210" y2={y} stroke="rgba(255,255,255,0.05)" strokeWidth="1"/>
        ))}
        {[40,80,120,160,200].map(x => (
          <line key={x} x1={x} y1="10" x2={x} y2="100" stroke="rgba(255,255,255,0.05)" strokeWidth="1"/>
        ))}
        {/* Wave line */}
        <path d="M10 80 C40 80 40 30 70 30 C100 30 100 65 130 55 C160 45 160 25 190 20 L210 18"
          stroke="rgba(255,255,255,0.6)" strokeWidth="2" fill="none" strokeLinecap="round"/>
        {/* Fill under wave */}
        <path d="M10 80 C40 80 40 30 70 30 C100 30 100 65 130 55 C160 45 160 25 190 20 L210 18 L210 100 L10 100 Z"
          fill="url(#waveGrad)" opacity="0.15"/>
        <defs>
          <linearGradient id="waveGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="white" stopOpacity="0.4"/>
            <stop offset="100%" stopColor="white" stopOpacity="0"/>
          </linearGradient>
        </defs>
        {/* Dots on line */}
        {[[70,30],[130,55],[190,20]].map(([cx,cy],i) => (
          <circle key={i} cx={cx} cy={cy} r="3.5" fill="white" opacity="0.7"/>
        ))}
      </svg>
    ),
  },
  {
    key: 'founder',
    label: 'Founder Assessment',
    desc: 'Profiling leadership depth, track record, and execution capacity.',
    emoji: '👤',
    illustration: (
      <svg viewBox="0 0 220 110" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
        {/* Avatar circle */}
        <circle cx="110" cy="42" r="26" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" fill="rgba(255,255,255,0.04)"/>
        <circle cx="110" cy="36" r="10" fill="rgba(255,255,255,0.2)"/>
        <path d="M84 72 C84 58 96 52 110 52 C124 52 136 58 136 72" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" fill="none"/>
        {/* Skill bars */}
        <rect x="148" y="28" width="52" height="5" rx="2.5" fill="rgba(255,255,255,0.08)"/>
        <rect x="148" y="28" width="42" height="5" rx="2.5" fill="rgba(255,255,255,0.45)"/>
        <rect x="148" y="40" width="52" height="5" rx="2.5" fill="rgba(255,255,255,0.08)"/>
        <rect x="148" y="40" width="28" height="5" rx="2.5" fill="rgba(255,255,255,0.45)"/>
        <rect x="148" y="52" width="52" height="5" rx="2.5" fill="rgba(255,255,255,0.08)"/>
        <rect x="148" y="52" width="48" height="5" rx="2.5" fill="rgba(255,255,255,0.45)"/>
        {/* Stars */}
        {[0,1,2,3,4].map(i => (
          <text key={i} x={148 + i*11} y="74" fontSize="9" fill={i < 4 ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.2)'}>★</text>
        ))}
      </svg>
    ),
  },
  {
    key: 'competitor',
    label: 'Competitive Landscape',
    desc: 'Mapping rivals, moats, and positioning in the market matrix.',
    emoji: '⚔️',
    illustration: (
      <svg viewBox="0 0 220 110" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
        {/* Axes */}
        <line x1="30" y1="90" x2="200" y2="90" stroke="rgba(255,255,255,0.15)" strokeWidth="1"/>
        <line x1="30" y1="10" x2="30" y2="90" stroke="rgba(255,255,255,0.15)" strokeWidth="1"/>
        {/* Quadrant dividers */}
        <line x1="30" y1="50" x2="200" y2="50" stroke="rgba(255,255,255,0.06)" strokeWidth="1" strokeDasharray="4 4"/>
        <line x1="115" y1="10" x2="115" y2="90" stroke="rgba(255,255,255,0.06)" strokeWidth="1" strokeDasharray="4 4"/>
        {/* Competitor bubbles */}
        <circle cx="68" cy="68" r="8" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.2)" strokeWidth="1"/>
        <circle cx="85" cy="38" r="6" fill="rgba(255,255,255,0.10)" stroke="rgba(255,255,255,0.2)" strokeWidth="1"/>
        <circle cx="145" cy="62" r="10" fill="rgba(255,255,255,0.10)" stroke="rgba(255,255,255,0.2)" strokeWidth="1"/>
        <circle cx="168" cy="28" r="7" fill="rgba(255,255,255,0.10)" stroke="rgba(255,255,255,0.2)" strokeWidth="1"/>
        {/* You — highlighted */}
        <circle cx="148" cy="36" r="13" fill="rgba(255,255,255,0.18)" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5"/>
        <text x="143" y="40" fontSize="8" fill="white" fontWeight="600">YOU</text>
        {/* Axis labels */}
        <text x="195" y="98" fontSize="8" fill="rgba(255,255,255,0.3)">→</text>
        <text x="22" y="14" fontSize="8" fill="rgba(255,255,255,0.3)">↑</text>
      </svg>
    ),
  },
  {
    key: 'financial',
    label: 'Financial Model',
    desc: 'Projecting unit economics, burn, and runway viability.',
    emoji: '💰',
    illustration: (
      <svg viewBox="0 0 220 110" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
        {/* Bar chart */}
        {[
          { x: 20, h: 40, op: 0.2 },
          { x: 48, h: 55, op: 0.3 },
          { x: 76, h: 48, op: 0.25 },
          { x: 104, h: 70, op: 0.4 },
          { x: 132, h: 62, op: 0.35 },
          { x: 160, h: 85, op: 0.55 },
          { x: 188, h: 78, op: 0.5 },
        ].map(({ x, h, op }, i) => (
          <rect key={i} x={x} y={100 - h} width="20" height={h} rx="3"
            fill="rgba(255,255,255,1)" opacity={op}/>
        ))}
        {/* Trend line */}
        <path d="M30 80 C60 75 80 60 110 50 C140 40 160 28 200 22"
          stroke="rgba(255,255,255,0.7)" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeDasharray="0"/>
        {/* Baseline */}
        <line x1="10" y1="100" x2="210" y2="100" stroke="rgba(255,255,255,0.1)" strokeWidth="1"/>
      </svg>
    ),
  },
  {
    key: 'risk',
    label: 'Risk Assessment',
    desc: 'Surfacing execution, market, and structural risk vectors.',
    emoji: '⚠️',
    illustration: (
      <svg viewBox="0 0 220 110" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
        {/* Radar chart */}
        <polygon points="110,15 175,55 155,100 65,100 45,55"
          stroke="rgba(255,255,255,0.1)" strokeWidth="1" fill="rgba(255,255,255,0.03)"/>
        <polygon points="110,35 155,62 140,90 80,90 65,62"
          stroke="rgba(255,255,255,0.1)" strokeWidth="1" fill="rgba(255,255,255,0.03)"/>
        <polygon points="110,55 135,68 125,82 95,82 85,68"
          stroke="rgba(255,255,255,0.1)" strokeWidth="1" fill="rgba(255,255,255,0.03)"/>
        {/* Spoke lines */}
        {[[110,15],[175,55],[155,100],[65,100],[45,55]].map(([x,y],i) => (
          <line key={i} x1="110" y1="58" x2={x} y2={y} stroke="rgba(255,255,255,0.08)" strokeWidth="1"/>
        ))}
        {/* Risk area */}
        <polygon points="110,28 162,60 148,94 72,94 58,60"
          stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" fill="rgba(255,255,255,0.08)"/>
        {/* Center dot */}
        <circle cx="110" cy="58" r="3" fill="rgba(255,255,255,0.5)"/>
      </svg>
    ),
  },
  {
    key: 'critic',
    label: 'Critic Review',
    desc: "Devil's advocate stress-test of assumptions and blind spots.",
    emoji: '🔍',
    illustration: (
      <svg viewBox="0 0 220 110" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
        {/* Magnifier */}
        <circle cx="95" cy="52" r="30" stroke="rgba(255,255,255,0.25)" strokeWidth="2" fill="rgba(255,255,255,0.04)"/>
        <circle cx="95" cy="52" r="20" stroke="rgba(255,255,255,0.12)" strokeWidth="1" fill="none"/>
        {/* Handle */}
        <line x1="118" y1="72" x2="148" y2="98" stroke="rgba(255,255,255,0.4)" strokeWidth="4" strokeLinecap="round"/>
        {/* Inner crosshair */}
        <line x1="95" y1="36" x2="95" y2="68" stroke="rgba(255,255,255,0.2)" strokeWidth="1" strokeDasharray="3 3"/>
        <line x1="79" y1="52" x2="111" y2="52" stroke="rgba(255,255,255,0.2)" strokeWidth="1" strokeDasharray="3 3"/>
        {/* Check marks & x marks */}
        <text x="148" y="32" fontSize="14" fill="rgba(255,255,255,0.5)">✓</text>
        <text x="162" y="50" fontSize="11" fill="rgba(255,255,255,0.25)">✗</text>
        <text x="148" y="62" fontSize="11" fill="rgba(255,255,255,0.4)">✓</text>
      </svg>
    ),
  },
  {
    key: 'reconciler',
    label: 'Final Memo',
    desc: 'Synthesizing all agent signals into a single investment verdict.',
    emoji: '📋',
    illustration: (
      <svg viewBox="0 0 220 110" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
        {/* Document */}
        <rect x="60" y="10" width="100" height="90" rx="6" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.15)" strokeWidth="1"/>
        {/* Lines */}
        {[28,40,52,64,76].map((y,i) => (
          <rect key={i} x="74" y={y} width={i === 0 ? 72 : i === 3 ? 48 : 60} height="5" rx="2.5"
            fill="rgba(255,255,255,1)" opacity={i === 0 ? 0.5 : 0.15}/>
        ))}
        {/* Stamp */}
        <rect x="118" y="68" width="34" height="22" rx="3" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.3)" strokeWidth="1"/>
        <text x="122" y="82" fontSize="9" fill="rgba(255,255,255,0.7)" fontWeight="700">FINAL</text>
        {/* Corner fold */}
        <path d="M140 10 L160 10 L160 28 Z" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.1)" strokeWidth="1"/>
      </svg>
    ),
  },
]

/* ── Keyframe CSS ───────────────────────────────────────────────────────── */
const css = `
  @keyframes floatA {
    0%, 100% { transform: translateY(0px);   }
    50%       { transform: translateY(-7px);  }
  }
  @keyframes floatB {
    0%, 100% { transform: translateY(-5px);  }
    50%       { transform: translateY(4px);   }
  }
  @keyframes floatC {
    0%, 100% { transform: translateY(0px);   }
    50%       { transform: translateY(-10px); }
  }
  @keyframes pulseRing {
    0%, 100% { opacity: 0.5; transform: scale(1);    }
    50%       { opacity: 1;   transform: scale(1.08); }
  }
  @keyframes spin {
    from { transform: rotate(0deg);   }
    to   { transform: rotate(360deg); }
  }
  @keyframes shimmer {
    0%   { background-position: -200% 0; }
    100% { background-position:  200% 0; }
  }
`

const FLOAT_ANIMS = ['floatA', 'floatB', 'floatC', 'floatB', 'floatA', 'floatC', 'floatA']
const FLOAT_DURS  = ['5.2s',  '6.1s',  '4.8s',  '5.8s',  '6.5s',  '5.0s',  '6.8s' ]

export default function AnalysisPage() {
  const { jobId } = useParams()
  const navigate  = useNavigate()
  const [status,  setStatus]  = useState(null)
  const [error,   setError]   = useState(null)
  const [polling, setPolling] = useState(true)

  const fetchStatus = async () => {
    try {
      const data = await getJobStatus(jobId)
      setStatus(data)
      if (data.status === 'completed') {
        setPolling(false)
        setTimeout(() => navigate(`/results/${jobId}`), 800)
      } else if (data.status === 'failed') {
        setPolling(false)
        setError(data.message || 'Analysis failed.')
      }
    } catch {
      setPolling(false)
      setError('Failed to fetch job status.')
    }
  }

  usePolling(fetchStatus, 2000, polling)

  const progress   = status?.progress || 0
  const agentsDone = Math.floor((progress / 100) * AGENTS.length)

  return (
    <div style={{ display: 'flex', background: '#080a0e', minHeight: '100vh' }}>
      <style>{css}</style>
      <Sidebar />

      {/* Ambient glow layer */}
      <div style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
        <div style={{
          position: 'absolute', top: '-100px', left: '50%', transform: 'translateX(-50%)',
          width: '600px', height: '400px', borderRadius: '50%',
          background: 'radial-gradient(ellipse, rgba(79,70,229,0.14) 0%, transparent 70%)',
        }}/>
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.012) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.012) 1px, transparent 1px)
          `,
          backgroundSize: '52px 52px',
        }}/>
      </div>

      <main style={{
        marginLeft: '220px', flex: 1,
        padding: '60px 48px 80px',
        position: 'relative', zIndex: 1,
        display: 'flex', flexDirection: 'column', alignItems: 'center',
      }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          style={{ width: '100%', maxWidth: '920px' }}
        >

          {/* ── Header ── */}
          <div style={{ textAlign: 'center', marginBottom: '52px' }}>
            {/* Spinning loader ring */}
            <div style={{
              width: '60px', height: '60px', borderRadius: '50%',
              border: '1.5px solid rgba(255,255,255,0.08)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 22px',
              background: 'rgba(255,255,255,0.03)',
              animation: 'pulseRing 3s ease-in-out infinite',
              position: 'relative',
            }}>
              {/* Spinning arc */}
              <svg width="60" height="60" style={{ position: 'absolute', inset: 0, animation: 'spin 2s linear infinite' }}>
                <circle cx="30" cy="30" r="27" fill="none"
                  stroke="rgba(255,255,255,0.5)" strokeWidth="1.5"
                  strokeDasharray="42 128" strokeLinecap="round"/>
              </svg>
              <Loader size={20} color="rgba(255,255,255,0.7)"
                style={{ animation: 'spin 2s linear infinite' }}/>
            </div>

            {/* Eyebrow */}
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '6px',
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '99px', padding: '4px 14px', marginBottom: '14px',
            }}>
              <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)', letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 600 }}>
                Analyzing Key Performance Metrics
              </span>
            </div>

            <h1 style={{
              fontSize: '36px', fontWeight: 800, letterSpacing: '-0.04em',
              color: '#ffffff', marginBottom: '10px', lineHeight: 1.1,
            }}>
              {status?.startup ? `Analyzing ${status.startup}` : 'Running Analysis...'}
            </h1>
            <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.3)', letterSpacing: '0.01em' }}>
              {status?.message || 'Starting analysis pipeline...'}
            </p>
          </div>

          {/* ── Progress bar ── */}
          <div style={{ marginBottom: '52px', maxWidth: '480px', margin: '0 auto 52px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', alignItems: 'center' }}>
              <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.25)', letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 600 }}>
                Progress
              </span>
              <span style={{
                fontSize: '12px', fontWeight: 700,
                color: 'rgba(255,255,255,0.8)',
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.1)',
                padding: '2px 10px', borderRadius: '99px',
              }}>
                {progress}%
              </span>
            </div>
            <div style={{
              background: 'rgba(255,255,255,0.06)',
              borderRadius: '99px', height: '5px',
              overflow: 'hidden',
              border: '1px solid rgba(255,255,255,0.05)',
            }}>
              <motion.div
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
                style={{
                  height: '100%',
                  background: 'linear-gradient(90deg, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0.9) 100%)',
                  borderRadius: '99px',
                  boxShadow: '0 0 10px rgba(255,255,255,0.3)',
                }}
              />
            </div>
          </div>

          {/* ── Bento grid of agent cards ── */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gridTemplateRows: 'auto auto auto',
            gap: '12px',
          }}>
            {AGENTS.map(({ key, label, desc, illustration }, i) => {
              const done    = i < agentsDone
              const active  = i === agentsDone && progress < 100
              const pending = !done && !active

              /* Card height variation for bento stagger */
              const isTall = i === 1 || i === 4
              const colSpan = undefined /* all 1 col for clean 3-col grid */

              return (
                <motion.div
                  key={key}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06, duration: 0.4 }}
                  style={{
                    borderRadius: '16px',
                    background: active
                      ? 'rgba(255,255,255,0.055)'
                      : done
                      ? 'rgba(255,255,255,0.025)'
                      : 'rgba(255,255,255,0.02)',
                    border: active
                      ? '1px solid rgba(255,255,255,0.18)'
                      : done
                      ? '1px solid rgba(255,255,255,0.08)'
                      : '1px solid rgba(255,255,255,0.05)',
                    padding: '20px 20px 18px',
                    display: 'flex', flexDirection: 'column',
                    minHeight: isTall ? '230px' : '190px',
                    position: 'relative', overflow: 'hidden',
                    transition: 'border-color 0.4s ease, background 0.4s ease',
                    /* Staggered float animation */
                    animation: `${FLOAT_ANIMS[i]} ${FLOAT_DURS[i]} ease-in-out infinite`,
                    animationDelay: `${i * 0.4}s`,
                    boxShadow: active
                      ? '0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.06)'
                      : '0 4px 16px rgba(0,0,0,0.3)',
                  }}
                >
                  {/* Active glow overlay */}
                  {active && (
                    <div style={{
                      position: 'absolute', inset: 0, borderRadius: '16px', pointerEvents: 'none',
                      background: 'radial-gradient(ellipse at 50% 0%, rgba(255,255,255,0.04) 0%, transparent 60%)',
                    }}/>
                  )}

                  {/* Illustration area */}
                  <div style={{
                    flex: 1,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    opacity: done ? 0.4 : active ? 1 : 0.3,
                    transition: 'opacity 0.4s ease',
                    marginBottom: '12px',
                  }}>
                    {illustration}
                  </div>

                  {/* Label + description */}
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '5px' }}>
                      <span style={{
                        fontSize: '13px', fontWeight: 700,
                        color: done
                          ? 'rgba(255,255,255,0.4)'
                          : active
                          ? '#ffffff'
                          : 'rgba(255,255,255,0.3)',
                        letterSpacing: '-0.01em',
                        transition: 'color 0.3s',
                      }}>
                        {label}
                      </span>
                      {/* Status icon */}
                      <div style={{ marginLeft: 'auto', flexShrink: 0 }}>
                        {done && <CheckCircle size={14} color="rgba(255,255,255,0.5)"/>}
                        {active && (
                          <svg width="14" height="14" style={{ animation: 'spin 1.5s linear infinite' }} viewBox="0 0 14 14">
                            <circle cx="7" cy="7" r="5.5" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5"/>
                            <path d="M7 1.5 A5.5 5.5 0 0 1 12.5 7" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
                          </svg>
                        )}
                        {pending && <Circle size={14} color="rgba(255,255,255,0.15)"/>}
                      </div>
                    </div>
                    <p style={{
                      fontSize: '11px', lineHeight: '1.5',
                      color: done
                        ? 'rgba(255,255,255,0.2)'
                        : active
                        ? 'rgba(255,255,255,0.45)'
                        : 'rgba(255,255,255,0.18)',
                      margin: 0,
                      transition: 'color 0.3s',
                    }}>
                      {desc}
                    </p>
                  </div>
                </motion.div>
              )
            })}
          </div>

          {/* ── Error state ── */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                style={{
                  marginTop: '24px',
                  padding: '16px 20px',
                  background: 'rgba(239,68,68,0.08)',
                  border: '1px solid rgba(239,68,68,0.2)',
                  borderRadius: '12px',
                  display: 'flex', gap: '12px', alignItems: 'center',
                  boxShadow: '0 0 20px rgba(239,68,68,0.08)',
                }}
              >
                <AlertCircle size={16} color="#f87171"/>
                <span style={{ fontSize: '14px', color: '#f87171' }}>{error}</span>
              </motion.div>
            )}
          </AnimatePresence>

        </motion.div>
      </main>
    </div>
  )
}