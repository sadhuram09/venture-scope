import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowUpRight, Play } from 'lucide-react'
import CustomCursor from '../components/ui/CustomCursor'

/* ─── VentureScope Diamond Logo ─────────────────────────────────────── */
function VSLogo({ size = 28, animated = false }) {
  return (
    <motion.svg
      width={size} height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      animate={animated ? { rotateY: [0, 12, 0, -12, 0] } : {}}
      transition={animated ? { duration: 5, repeat: Infinity, ease: 'easeInOut' } : {}}
      style={{ transformStyle: 'preserve-3d', flexShrink: 0 }}
    >
      <defs>
        <linearGradient id="lg1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%"   stopColor="#93c5fd"/>
          <stop offset="100%" stopColor="#2563eb"/>
        </linearGradient>
        <linearGradient id="lg2" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%"   stopColor="#60a5fa" stopOpacity="0.75"/>
          <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0.55"/>
        </linearGradient>
        <filter id="lglow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.5" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
      <polygon points="20,7 8,20 20,26"  fill="url(#lg2)" filter="url(#lglow)"/>
      <polygon points="20,7 32,20 20,26" fill="url(#lg1)" filter="url(#lglow)"/>
      <polygon points="8,20 20,26 20,35 10,28"  fill="#1e3a8a" opacity="0.8"/>
      <polygon points="32,20 20,26 20,35 30,28" fill="#3b82f6" opacity="0.55"/>
    </motion.svg>
  )
}

/* ─── Right-side visual panel ────────────────────────────────────────── */
function VisualPanel() {
  const agents = [
    { emoji: '📊', label: 'Market',     color: 'rgba(99,102,241,0.7)'  },
    { emoji: '👤', label: 'Founder',    color: 'rgba(59,130,246,0.7)'  },
    { emoji: '⚔️', label: 'Competitor', color: 'rgba(139,92,246,0.7)'  },
    { emoji: '💰', label: 'Financial',  color: 'rgba(16,185,129,0.7)'  },
    { emoji: '⚠️', label: 'Risk',       color: 'rgba(245,158,11,0.7)'  },
    { emoji: '🔍', label: 'Critic',     color: 'rgba(239,68,68,0.65)'  },
    { emoji: '📋', label: 'Final Memo', color: 'rgba(96,165,250,0.7)'  },
  ]

  return (
    <div style={{
      position: 'relative',
      width: '100%', height: '100%',
      minHeight: '480px',
      borderRadius: '20px',
      background: 'rgba(255,255,255,0.025)',
      border: '1px solid rgba(255,255,255,0.08)',
      overflow: 'hidden',
    }}>
      {/* Diagonal grid lines */}
      <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.12 }} preserveAspectRatio="none">
        {Array.from({ length: 12 }).map((_, i) => (
          <line key={`d1-${i}`} x1={i * 60 - 200} y1="0" x2={i * 60 + 200} y2="700" stroke="white" strokeWidth="0.8"/>
        ))}
        {Array.from({ length: 8 }).map((_, i) => (
          <line key={`d2-${i}`} x1="0" y1={i * 70} x2="700" y2={i * 70} stroke="white" strokeWidth="0.4"/>
        ))}
      </svg>

      {/* Inner glow */}
      <div style={{
        position: 'absolute', bottom: '-40px', right: '-40px',
        width: '260px', height: '260px', borderRadius: '50%',
        background: 'radial-gradient(ellipse, rgba(37,99,235,0.35) 0%, transparent 65%)',
        filter: 'blur(20px)',
        pointerEvents: 'none',
      }}/>

      {/* Panel header */}
      <div style={{
        position: 'relative', zIndex: 1,
        padding: '20px 22px 16px',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div>
          <div style={{ fontSize: '13px', fontWeight: 700, color: '#fff', letterSpacing: '-0.01em', marginBottom: '2px' }}>
            Due Diligence Engine
          </div>
          <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)' }}>7 agents · running in parallel</div>
        </div>
        {/* Status indicator */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div style={{
            width: '7px', height: '7px', borderRadius: '50%',
            background: '#4ade80',
            boxShadow: '0 0 8px rgba(74,222,128,0.8)',
            animation: 'pulse 2s ease-in-out infinite',
          }}/>
          <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)' }}>Live</span>
        </div>
      </div>

      {/* Agent list */}
      <div style={{ position: 'relative', zIndex: 1, padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {agents.map(({ emoji, label, color }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 + i * 0.1, duration: 0.4 }}
            style={{
              display: 'flex', alignItems: 'center', gap: '10px',
              padding: '9px 12px',
              borderRadius: '10px',
              background: i === 2 ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.02)',
              border: i === 2 ? '1px solid rgba(255,255,255,0.1)' : '1px solid transparent',
              animation: i === 2 ? 'floatY 3s ease-in-out infinite' : 'none',
            }}
          >
            <span style={{ fontSize: '14px' }}>{emoji}</span>
            <span style={{ fontSize: '12px', color: i === 2 ? '#fff' : 'rgba(255,255,255,0.4)', fontWeight: i === 2 ? 600 : 400, flex: 1 }}>
              {label}
            </span>
            {/* Progress bar */}
            <div style={{ width: '64px', height: '4px', borderRadius: '99px', background: 'rgba(255,255,255,0.08)' }}>
              <div style={{
                height: '100%', borderRadius: '99px',
                background: color,
                width: i < 3 ? '100%' : i === 3 ? '60%' : '0%',
                boxShadow: i < 3 ? `0 0 6px ${color}` : 'none',
                transition: 'width 1s ease',
              }}/>
            </div>
            {/* Check / spinner */}
            {i < 3 ? (
              <svg width="14" height="14" viewBox="0 0 14 14">
                <circle cx="7" cy="7" r="6" fill="rgba(74,222,128,0.15)" stroke="rgba(74,222,128,0.4)" strokeWidth="1"/>
                <path d="M4 7 L6 9 L10 5" stroke="#4ade80" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
              </svg>
            ) : i === 3 ? (
              <svg width="14" height="14" viewBox="0 0 14 14" style={{ animation: 'spin 1.2s linear infinite' }}>
                <circle cx="7" cy="7" r="5.5" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1.5"/>
                <path d="M7 1.5 A5.5 5.5 0 0 1 12.5 7" fill="none" stroke="rgba(96,165,250,0.8)" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 14 14">
                <circle cx="7" cy="7" r="6" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1"/>
              </svg>
            )}
          </motion.div>
        ))}
      </div>

      {/* Bottom result card */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.5, duration: 0.5 }}
        style={{
          position: 'relative', zIndex: 1,
          margin: '8px 18px 18px',
          padding: '12px 16px',
          background: 'rgba(99,102,241,0.1)',
          border: '1px solid rgba(99,102,241,0.25)',
          borderRadius: '12px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}
      >
        <div>
          <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', marginBottom: '3px', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
            Verdict
          </div>
          <div style={{ fontSize: '15px', fontWeight: 700, color: '#4ade80', letterSpacing: '-0.01em' }}>
            STRONG INVEST
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', marginBottom: '3px' }}>Score</div>
          <div style={{ fontSize: '22px', fontWeight: 800, color: '#fff', letterSpacing: '-0.04em' }}>
            8.4<span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.3)', fontWeight: 400 }}>/10</span>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

/* ─── CSS ────────────────────────────────────────────────────────────── */
const css = `
  @keyframes spin    { from{transform:rotate(0deg)}  to{transform:rotate(360deg)} }
  @keyframes pulse   { 0%,100%{opacity:0.7;transform:scale(1)} 50%{opacity:1;transform:scale(1.2)} }
  @keyframes floatY  { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-4px)} }
  @keyframes slideIn { from{opacity:0;transform:translateX(40px)} to{opacity:1;transform:translateX(0)} }
  * { box-sizing: border-box; }
`

export default function LandingPage() {
  const navigate = useNavigate()

  return (
    <div style={{ background: '#03050d', minHeight: '100vh', position: 'relative', overflow: 'hidden', fontFamily: 'Inter, sans-serif' }}>
      <style>{css}</style>
      <CustomCursor />

      {/* ── Background: large right-side blue bloom ── */}
      <div style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
        {/* Big blue glow — right side */}
        <div style={{
          position: 'absolute', top: '-10%', right: '-8%',
          width: '65vw', height: '100vh',
          background: 'radial-gradient(ellipse at 80% 40%, rgba(29,78,216,0.55) 0%, rgba(37,99,235,0.25) 30%, rgba(10,20,60,0.1) 60%, transparent 80%)',
          filter: 'blur(8px)',
        }}/>
        {/* Secondary deep glow behind the right panel */}
        <div style={{
          position: 'absolute', top: '20%', right: '5%',
          width: '40vw', height: '60vh',
          background: 'radial-gradient(ellipse, rgba(59,130,246,0.2) 0%, transparent 65%)',
          filter: 'blur(24px)',
        }}/>
        {/* Left side stays near-black */}
        <div style={{
          position: 'absolute', top: 0, left: 0,
          width: '45%', height: '100%',
          background: 'linear-gradient(to right, rgba(3,5,13,1) 60%, transparent 100%)',
        }}/>
        {/* Subtle dot grid */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.04) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
          maskImage: 'linear-gradient(to right, transparent 0%, black 20%, black 80%, transparent 100%)',
        }}/>
      </div>

      {/* ── Navbar ── */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50,
        display: 'flex', alignItems: 'center',
        padding: '0 48px', height: '64px',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
        backdropFilter: 'blur(16px)',
        background: 'rgba(3,5,13,0.6)',
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginRight: '40px' }}>
          <VSLogo size={28} animated />
          <span style={{ fontSize: '16px', fontWeight: 700, color: '#fff', letterSpacing: '-0.03em' }}>
            Venture<span style={{ color: '#60a5fa' }}>Scope</span>
          </span>
        </div>

        {/* Divider */}
        <div style={{ width: '1px', height: '20px', background: 'rgba(255,255,255,0.1)', marginRight: '32px' }}/>

        {/* Nav links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '28px', flex: 1 }}>
          {['Home', 'Features', 'Pricing', 'Contact', 'FAQ'].map((link, i) => (
            <a key={link} href="#"
              style={{
                fontSize: '14px',
                color: i === 0 ? '#fff' : 'rgba(255,255,255,0.45)',
                textDecoration: 'none',
                fontWeight: i === 0 ? 500 : 400,
                transition: 'color 0.2s',
                letterSpacing: '-0.01em',
              }}
              onMouseEnter={e => e.currentTarget.style.color = '#fff'}
              onMouseLeave={e => e.currentTarget.style.color = i === 0 ? '#fff' : 'rgba(255,255,255,0.45)'}
            >
              {link}
            </a>
          ))}
        </div>

        {/* Right CTA */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button onClick={() => navigate('/auth')}
            style={{
              background: 'none', border: 'none',
              color: 'rgba(255,255,255,0.45)', fontSize: '14px',
              cursor: 'pointer', fontFamily: 'Inter', padding: '8px 16px',
              transition: 'color 0.2s',
            }}
            onMouseEnter={e => e.currentTarget.style.color = '#fff'}
            onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.45)'}
          >
            Sign in
          </button>
          <button onClick={() => navigate('/auth')}
            style={{
              background: '#2563eb', border: 'none',
              color: '#fff', fontSize: '13px', fontWeight: 600,
              cursor: 'pointer', fontFamily: 'Inter',
              padding: '10px 22px', borderRadius: '8px',
              display: 'flex', alignItems: 'center', gap: '6px',
              boxShadow: '0 4px 16px rgba(37,99,235,0.45)',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = '#1d4ed8'; e.currentTarget.style.boxShadow = '0 6px 24px rgba(37,99,235,0.6)' }}
            onMouseLeave={e => { e.currentTarget.style.background = '#2563eb'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(37,99,235,0.45)' }}
          >
            Get In Touch <ArrowUpRight size={13}/>
          </button>
        </div>
      </nav>

      {/* ── Hero section ── */}
      <section style={{
        position: 'relative', zIndex: 1,
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        alignItems: 'center',
        gap: '48px',
        minHeight: '100vh',
        padding: '100px 48px 80px 48px',
        maxWidth: '1280px',
        margin: '0 auto',
      }}>

        {/* ── Left: Text content ── */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>

          {/* NEW badge */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '6px', padding: '5px 12px 5px 6px',
              marginBottom: '32px',
            }}
          >
            <span style={{
              background: '#2563eb', color: '#fff',
              fontSize: '10px', fontWeight: 700, letterSpacing: '0.06em',
              padding: '3px 8px', borderRadius: '4px',
            }}>
              NEW
            </span>
            <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.55)', fontWeight: 400 }}>
              AI-powered due diligence · 40 seconds
            </span>
          </motion.div>

          {/* Main headline */}
          <motion.h1
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            style={{
              fontSize: 'clamp(44px, 5.5vw, 80px)',
              fontWeight: 300,
              letterSpacing: '-0.04em',
              lineHeight: 1.0,
              color: '#ffffff',
              marginBottom: '24px',
              maxWidth: '580px',
            }}
          >
            Back companies
            <br />
            <span style={{
              fontWeight: 300,
              color: 'rgba(255,255,255,0.45)',
            }}>
              with confidence.
            </span>
          </motion.h1>

          {/* Subtext */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.2 }}
            style={{
              fontSize: '15px', color: 'rgba(255,255,255,0.4)',
              maxWidth: '420px', lineHeight: 1.7,
              marginBottom: '40px', fontWeight: 400,
            }}
          >
            7 specialized AI agents run market, team, competitive, financial,
            and risk analysis in parallel. Full investment memo in 40 seconds.
          </motion.p>

          {/* CTA buttons */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            style={{ display: 'flex', gap: '12px', alignItems: 'center' }}
          >
            {/* Primary — white filled */}
            <button
              onClick={() => navigate('/auth')}
              style={{
                background: '#ffffff', border: 'none',
                color: '#000', fontSize: '14px', fontWeight: 600,
                cursor: 'pointer', fontFamily: 'Inter',
                padding: '14px 28px', borderRadius: '10px',
                display: 'flex', alignItems: 'center', gap: '8px',
                letterSpacing: '-0.01em',
                boxShadow: '0 4px 24px rgba(255,255,255,0.12)',
                transition: 'all 0.2s',
              }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 32px rgba(255,255,255,0.22)' }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 4px 24px rgba(255,255,255,0.12)' }}
            >
              Connect With Us
            </button>

            {/* Secondary — dark ghost */}
            <button
              onClick={() => navigate('/auth')}
              style={{
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.12)',
                color: 'rgba(255,255,255,0.7)', fontSize: '14px', fontWeight: 500,
                cursor: 'pointer', fontFamily: 'Inter',
                padding: '14px 24px', borderRadius: '10px',
                display: 'flex', alignItems: 'center', gap: '8px',
                transition: 'all 0.2s',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.12)'; e.currentTarget.style.color = '#fff' }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = 'rgba(255,255,255,0.7)' }}
            >
              <span style={{
                width: '22px', height: '22px', borderRadius: '50%',
                background: 'rgba(255,255,255,0.1)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0,
              }}>
                <Play size={9} fill="currentColor"/>
              </span>
              What is VentureScope?
            </button>
          </motion.div>

          {/* Stats row */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            style={{
              display: 'flex', gap: '0',
              marginTop: '60px',
            }}
          >
            {[
              { value: '7',    label: 'AI Agents'    },
              { value: '~40s', label: 'Per analysis' },
              { value: '5+',   label: 'Deal memos'   },
            ].map(({ value, label }, i) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center' }}>
                <div style={{ paddingRight: i < 2 ? '28px' : 0 }}>
                  <div style={{ fontSize: '22px', fontWeight: 700, color: '#fff', letterSpacing: '-0.03em', lineHeight: 1.1 }}>
                    {value}
                  </div>
                  <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.28)', letterSpacing: '0.06em', textTransform: 'uppercase', marginTop: '3px', fontWeight: 500 }}>
                    {label}
                  </div>
                </div>
                {i < 2 && (
                  <div style={{ width: '1px', height: '32px', background: 'rgba(255,255,255,0.08)', marginRight: '28px' }}/>
                )}
              </div>
            ))}
          </motion.div>
        </div>

        {/* ── Right: Visual panel ── */}
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
          style={{ position: 'relative', height: '100%', minHeight: '520px' }}
        >
          <VisualPanel />
        </motion.div>
      </section>

      {/* ── Features section ── */}
      <section style={{
        position: 'relative', zIndex: 1,
        maxWidth: '1100px', margin: '0 auto',
        padding: '0 48px 120px',
      }}>
        {/* Section header */}
        <div style={{ marginBottom: '40px' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '6px',
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '6px', padding: '4px 12px',
            marginBottom: '16px',
          }}>
            <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)', letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 600 }}>
              How it works
            </span>
          </div>
          <h2 style={{
            fontSize: 'clamp(28px, 3vw, 42px)',
            fontWeight: 300, letterSpacing: '-0.04em',
            color: '#fff', margin: 0, lineHeight: 1.1,
          }}>
            7 agents. One memo.
          </h2>
        </div>

        {/* Agent grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1px',
          background: 'rgba(255,255,255,0.05)',
          borderRadius: '16px', overflow: 'hidden',
          border: '1px solid rgba(255,255,255,0.06)',
        }}>
          {[
            { emoji: '📊', label: 'Market Agent',     desc: 'TAM, SAM, SOM, growth trends, timing' },
            { emoji: '👤', label: 'Founder Agent',    desc: 'Team assessment, execution track record' },
            { emoji: '⚔️', label: 'Competitor Agent', desc: 'Landscape, moat, competitive risks' },
            { emoji: '💰', label: 'Financial Agent',  desc: 'Unit economics, margins, funding needs' },
            { emoji: '⚠️', label: 'Risk Agent',       desc: 'Regulatory, tech, market, macro risks' },
            { emoji: '🔍', label: 'Critic Agent',     desc: 'Challenges all findings, IC questions' },
            { emoji: '📋', label: 'Reconciler',       desc: 'Final memo with score and verdict' },
          ].map(({ emoji, label, desc }) => (
            <div
              key={label}
              style={{
                padding: '24px 20px',
                background: '#03050d',
                transition: 'background 0.2s',
                cursor: 'default',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(37,99,235,0.06)'}
              onMouseLeave={e => e.currentTarget.style.background = '#03050d'}
            >
              <div style={{ fontSize: '22px', marginBottom: '10px' }}>{emoji}</div>
              <div style={{ fontSize: '13px', fontWeight: 600, color: '#fff', marginBottom: '6px', letterSpacing: '-0.01em' }}>
                {label}
              </div>
              <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.28)', lineHeight: 1.55 }}>
                {desc}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}