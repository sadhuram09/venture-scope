/**
 * VentureScope — ResultsPage v3
 * Neon glow text system + halftone/stencil font (Orbitron + Rajdhani)
 * Cosmic glassmorphic layout — agent nav sidebar + swappable center panel
 */

import { useEffect, useRef, useState, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  BarChart3, Users, Swords, DollarSign, ShieldAlert,
  Search, FileText, TrendingUp, Download, Share2,
  ArrowLeft, CheckCircle2, AlertTriangle, XCircle,
  Zap, ChevronRight, Star, BookOpen,
} from 'lucide-react'
import CustomCursor from '../components/ui/CustomCursor'
import { getJobResult } from '../api/analyze'

/* ─── DESIGN TOKENS ─────────────────────────────── */
const C = {
  bg:          '#05060f',
  glass:       'rgba(10,12,26,0.75)',
  glassBorder: 'rgba(255,255,255,0.08)',
  inset:       'rgba(255,255,255,0.05)',
  textSec:     '#8892a4',
  textMuted:   '#3d4558',
}

/* ─── NEON COLORS ───────────────────────────────── */
const NEON = {
  cyan:   '#00e5ff',
  blue:   '#4fc3f7',
  green:  '#69ff47',
  amber:  '#ffcc00',
  red:    '#ff3d3d',
  purple: '#d084ff',
  pink:   '#ff6ec7',
}

/* ─── FONTS ─────────────────────────────────────── */
const F = {
  display: "'Orbitron', sans-serif",
  heading: "'Rajdhani', sans-serif",
  body:    "'Inter', sans-serif",
}

/* ─── NEON GLOW HELPERS ─────────────────────────── */
function glow(color) {
  return `0 0 4px #fff, 0 0 10px ${color}, 0 0 22px ${color}, 0 0 45px ${color}80, 0 0 80px ${color}35`
}
function glowSoft(color) {
  return `0 0 3px rgba(255,255,255,0.35), 0 0 8px ${color}, 0 0 18px ${color}70, 0 0 32px ${color}35`
}
function glowMicro(color) {
  return `0 0 2px rgba(255,255,255,0.25), 0 0 6px ${color}90, 0 0 12px ${color}45`
}

/* ─── VERDICT MAP ───────────────────────────────── */
const VERDICTS = {
  'PROCEED':              { neon: NEON.green,  Icon: CheckCircle2,  short: 'PROCEED'             },
  'INVEST':               { neon: NEON.green,  Icon: CheckCircle2,  short: 'INVEST'              },
  'STRONG INVEST':        { neon: NEON.cyan,   Icon: Zap,           short: 'STRONG INVEST'       },
  'PROCEED WITH CAUTION': { neon: NEON.amber,  Icon: AlertTriangle, short: 'CAUTION'             },
  'INVEST WITH CAUTION':  { neon: NEON.amber,  Icon: AlertTriangle, short: 'CAUTION'             },
  'DO NOT PROCEED':       { neon: NEON.red,    Icon: XCircle,       short: 'DO NOT PROCEED'      },
  'PASS':                 { neon: NEON.red,    Icon: XCircle,       short: 'PASS'                },
}
function getV(rec) { return VERDICTS[rec] || { neon: '#888', Icon: FileText, short: rec || '—' } }

/* ─── AGENT DEFS ────────────────────────────────── */
const AGENTS = [
  { key: 'overview',   label: 'Overview',    Icon: Star,       neon: NEON.cyan   },
  { key: 'market',     label: 'Market',      Icon: BarChart3,  neon: NEON.cyan   },
  { key: 'founder',    label: 'Founders',    Icon: Users,      neon: NEON.purple },
  { key: 'competitor', label: 'Competition', Icon: Swords,     neon: NEON.pink   },
  { key: 'financial',  label: 'Financials',  Icon: DollarSign, neon: NEON.green  },
  { key: 'risk',       label: 'Risks',       Icon: ShieldAlert,neon: NEON.amber  },
  { key: 'critic',     label: 'Critic',      Icon: Search,     neon: NEON.amber  },
  { key: 'final',      label: 'Final Memo',  Icon: FileText,   neon: NEON.cyan   },
]

/* ─── GLOBAL CSS ────────────────────────────────── */
function GlobalCSS() {
  useEffect(() => {
    const id = 'vs-v3-styles'
    if (document.getElementById(id)) return
    const s = document.createElement('style')
    s.id = id
    s.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;600;700;800;900&family=Rajdhani:wght@400;500;600;700&family=Inter:wght@400;500;600;700;800;900&display=swap');

      @keyframes spin         { to { transform: rotate(360deg) } }
      @keyframes nebulaDrift  { 0%,100%{transform:translate(0,0) scale(1)} 40%{transform:translate(-30px,-20px) scale(1.04)} 70%{transform:translate(20px,10px) scale(0.97)} }
      @keyframes starTwinkle  { 0%,100%{opacity:0.5} 50%{opacity:1} }
      @keyframes pulseRing    { 0%{transform:scale(0.5);opacity:0.9} 100%{transform:scale(2.8);opacity:0} }
      @keyframes neonPulse    { 0%,100%{opacity:1} 50%{opacity:0.7} }
      @keyframes twBlink      { 0%,100%{opacity:1} 50%{opacity:0} }
      @keyframes slideUp      { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
      @keyframes gradSweep    { 0%{background-position:0% center} 100%{background-position:220% center} }

      @media (prefers-reduced-motion:reduce) {
        *,*::before,*::after { animation:none!important; transition:none!important }
      }
      ::-webkit-scrollbar       { width:3px }
      ::-webkit-scrollbar-track { background:transparent }
      ::-webkit-scrollbar-thumb { background:rgba(0,229,255,0.15); border-radius:99px }
      ::selection { background: rgba(0,229,255,0.2); }
    `
    document.head.appendChild(s)
    return () => document.getElementById(id)?.remove()
  }, [])
  return null
}

/* ─── TYPEWRITER ────────────────────────────────── */
function TypewriterText({ text = '', speed = 14, onComplete }) {
  const [shown, setShown]   = useState('')
  const [cur,   setCur]     = useState(true)
  const idx = useRef(0), done = useRef(false), tmr = useRef(null)

  useEffect(() => { setShown(''); idx.current = 0; done.current = false; setCur(true) }, [text])

  useEffect(() => {
    if (!text) return
    clearInterval(tmr.current)
    tmr.current = setInterval(() => {
      if (idx.current < text.length) {
        idx.current++; setShown(text.slice(0, idx.current))
      } else {
        clearInterval(tmr.current)
        if (!done.current) { done.current = true; setTimeout(() => { setCur(false); onComplete?.() }, 1600) }
      }
    }, speed)
    return () => clearInterval(tmr.current)
  }, [text, speed, onComplete])

  return (
    <span style={{ whiteSpace: 'pre-wrap', lineHeight: 1.78, fontFamily: F.body, fontSize: '14px', color: C.textSec }}>
      {shown}
      {cur && <span style={{ color: NEON.cyan, textShadow: glowMicro(NEON.cyan), animation: 'twBlink 1s step-end infinite', fontWeight: 300 }}>|</span>}
    </span>
  )
}

/* ─── ROLLING NUMBER ────────────────────────────── */
function RollNum({ to, dur = 1400, pre = '', suf = '' }) {
  const [n, setN] = useState(0)
  const raf = useRef(null), t0 = useRef(null)
  useEffect(() => {
    if (!to) return
    t0.current = null
    const tick = ts => {
      if (!t0.current) t0.current = ts
      const p = Math.min((ts - t0.current) / dur, 1)
      setN(Math.round((1 - Math.pow(1 - p, 3)) * to))
      if (p < 1) raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [to, dur])
  return <>{pre}{n}{suf}</>
}

/* ─── COSMIC BACKGROUND ─────────────────────────── */
function CosmicBg() {
  const stars = Array.from({ length: 70 }, () => ({
    x: Math.random() * 100, y: Math.random() * 100,
    r: Math.random() * 1.2 + 0.3,
    del: Math.random() * 5, dur: Math.random() * 3 + 2,
  }))
  return (
    <div style={{ position: 'fixed', inset: 0, overflow: 'hidden', zIndex: 0, pointerEvents: 'none', background: C.bg }}>
      <div style={{
        position: 'absolute', left: '-8%', top: '-5%',
        width: '62%', height: '115%',
        background: `conic-gradient(from 200deg at 28% 55%, transparent 0deg, rgba(0,229,255,0.03) 20deg, rgba(100,200,255,0.07) 42deg, rgba(220,240,255,0.12) 58deg, rgba(255,255,255,0.14) 66deg, rgba(180,220,255,0.08) 78deg, rgba(0,180,255,0.04) 98deg, transparent 132deg)`,
        filter: 'blur(28px)', animation: 'nebulaDrift 18s ease-in-out infinite',
      }} />
      <div style={{
        position: 'absolute', left: '-4%', top: '10%',
        width: '40%', height: '75%',
        background: 'radial-gradient(ellipse 55% 65% at 30% 45%, rgba(0,229,255,0.05) 0%, rgba(50,100,200,0.03) 45%, transparent 70%)',
        filter: 'blur(20px)', animation: 'nebulaDrift 26s ease-in-out infinite reverse',
      }} />
      {[
        { top: -180, left: '28%', w: 520, border: 'rgba(255,255,255,0.06)' },
        { top: -230, left: '22%', w: 680, border: 'rgba(0,229,255,0.05)'   },
      ].map((r, i) => (
        <div key={i} style={{
          position: 'absolute', top: `${r.top}px`, left: r.left,
          width: `${r.w}px`, height: `${r.w}px`, borderRadius: '50%',
          border: `1px solid ${r.border}`, transform: 'rotate(-18deg) scaleX(1.3)',
        }} />
      ))}
      {stars.map((s, i) => (
        <div key={i} style={{
          position: 'absolute', left: `${s.x}%`, top: `${s.y}%`,
          width: `${s.r * 2}px`, height: `${s.r * 2}px`, borderRadius: '50%',
          background: 'rgba(255,255,255,0.8)',
          animation: `starTwinkle ${s.dur}s ${s.del}s ease-in-out infinite`,
        }} />
      ))}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(105deg, transparent 0%, transparent 42%, rgba(5,6,15,0.65) 62%, rgba(5,6,15,0.96) 100%)',
      }} />
    </div>
  )
}

/* ─── VS LOGO ───────────────────────────────────── */
function Logo({ size = 'md' }) {
  const sz = size === 'sm' ? 24 : 30
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
      <div style={{
        width: sz, height: sz, borderRadius: Math.round(sz * 0.25),
        background: 'linear-gradient(135deg, #0099ff, #003080)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: `0 0 14px ${NEON.cyan}60, 0 0 28px ${NEON.cyan}25`,
        flexShrink: 0,
      }}>
        <span style={{
          fontFamily: F.display, fontSize: size === 'sm' ? '9px' : '11px',
          fontWeight: 900, color: '#fff',
          textShadow: `0 0 6px #fff, 0 0 12px ${NEON.cyan}`,
          letterSpacing: '-0.5px',
        }}>VS</span>
      </div>
      <span style={{
        fontFamily: F.heading, fontSize: size === 'sm' ? '14px' : '16px',
        fontWeight: 700, letterSpacing: '0.02em', color: '#ffffff',
        textShadow: glowMicro(NEON.cyan),
      }}>
        VentureScope
      </span>
    </div>
  )
}

/* ─── NEON VERDICT BADGE ────────────────────────── */
function NeonBadge({ rec, size = 'sm' }) {
  const v    = getV(rec)
  const { neon, Icon, short } = v
  const pad  = size === 'lg' ? '8px 18px' : size === 'md' ? '6px 14px' : '4px 10px'
  const fz   = size === 'lg' ? '13px'     : size === 'md' ? '11px'     : '9px'

  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: '6px',
      padding: pad, borderRadius: '99px',
      background: `${neon}12`,
      border:     `1px solid ${neon}55`,
      boxShadow:  `0 0 14px ${neon}30, inset 0 0 8px ${neon}10`,
    }}>
      <Icon size={size === 'lg' ? 14 : 10} color={neon} strokeWidth={2.5}
        style={{ filter: `drop-shadow(0 0 4px ${neon}) drop-shadow(0 0 8px ${neon}80)` }}
      />
      <span style={{
        fontFamily: F.display, fontSize: fz,
        fontWeight: 700, letterSpacing: '0.10em', textTransform: 'uppercase',
        color: '#ffffff', textShadow: glowSoft(neon),
      }}>
        {short}
      </span>
    </div>
  )
}

/* ─── GLASS PANEL ───────────────────────────────── */
function GlassPanel({ children, style = {} }) {
  return (
    <div style={{
      background:           C.glass,
      border:               `1px solid ${C.glassBorder}`,
      borderRadius:         '20px',
      backdropFilter:       'blur(30px)',
      WebkitBackdropFilter: 'blur(30px)',
      boxShadow:            `inset 0 1px 0 ${C.inset}, 0 32px 80px rgba(0,0,0,0.6)`,
      overflow:             'hidden',
      ...style,
    }}>
      {children}
    </div>
  )
}

/* ─── GLASS BUTTON ──────────────────────────────── */
function GlassBtn({ icon: Icon, label, onClick, primary = false, small = false }) {
  const [hov, setHov] = useState(false)
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display:      'flex', alignItems: 'center', gap: '7px',
        padding:      small ? '7px 14px' : '9px 18px',
        borderRadius: '99px',
        background:   primary
          ? (hov ? `${NEON.cyan}dd` : `${NEON.cyan}bb`)
          : (hov ? 'rgba(255,255,255,0.09)' : 'rgba(255,255,255,0.04)'),
        border:   `1px solid ${primary ? `${NEON.cyan}80` : C.glassBorder}`,
        boxShadow: primary
          ? `0 0 20px ${NEON.cyan}50, 0 0 40px ${NEON.cyan}20, inset 0 1px 0 rgba(255,255,255,0.25)`
          : `inset 0 1px 0 ${C.inset}`,
        color:        '#ffffff',
        fontFamily:   F.heading,
        fontSize:     small ? '11px' : '12px',
        fontWeight:   600,
        letterSpacing:'0.06em',
        textTransform:'uppercase',
        textShadow:   primary ? glowMicro(NEON.cyan) : 'none',
        cursor:       'pointer',
        backdropFilter: 'blur(8px)',
        transition:   'all 0.28s cubic-bezier(0.12,0.23,0.5,1)',
        transform:    hov ? 'translateY(-1px)' : 'none',
        whiteSpace:   'nowrap',
      }}
    >
      {Icon && <Icon size={small ? 12 : 13} strokeWidth={1.8}
        style={{ filter: primary ? `drop-shadow(0 0 4px ${NEON.cyan})` : 'none' }}
      />}
      {label}
    </button>
  )
}

/* ─── SECTION DIVIDER ───────────────────────────── */
function SectionDivider() {
  return <div style={{ height: '1px', background: 'rgba(255,255,255,0.05)', margin: '0' }} />
}

/* ─── NEON LABEL ────────────────────────────────── */
function NeonLabel({ children, color = NEON.cyan }) {
  return (
    <div style={{
      fontFamily: F.heading, fontSize: '10px', fontWeight: 700,
      letterSpacing: '0.12em', textTransform: 'uppercase',
      color, textShadow: glowMicro(color), marginBottom: '10px',
    }}>
      {children}
    </div>
  )
}

/* ─── SECTION HEADER ────────────────────────────── */
function SectionHeader({ icon: Icon, title, subtitle, neon, rightContent }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '14px',
      padding: '24px 28px 20px',
      borderBottom: `1px solid ${C.glassBorder}`,
    }}>
      <div style={{
        width: '44px', height: '44px', borderRadius: '11px', flexShrink: 0,
        background: `${neon}15`, border: `1px solid ${neon}35`,
        boxShadow: `0 0 16px ${neon}20`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Icon size={20} color={neon} strokeWidth={1.8}
          style={{ filter: `drop-shadow(0 0 5px ${neon}) drop-shadow(0 0 10px ${neon}80)` }}
        />
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontFamily: F.heading, fontSize: '17px', fontWeight: 700, letterSpacing: '0.02em', color: '#ffffff', textShadow: glowMicro(neon) }}>
          {title}
        </div>
        {subtitle && (
          <div style={{ fontFamily: F.heading, fontSize: '10px', fontWeight: 500, letterSpacing: '0.1em', textTransform: 'uppercase', color: C.textMuted, marginTop: '2px' }}>
            {subtitle}
          </div>
        )}
      </div>
      {rightContent}
    </div>
  )
}

/* ─── AGENT NAV SIDEBAR ─────────────────────────── */
function AgentNav({ active, onSelect, result, visited }) {
  const rec   = result?.reconciler || {}
  const score = Math.round((rec.score || 0) * 10)
  const v     = getV(rec.recommendation)

  return (
    <div style={{
      width: '200px', flexShrink: 0,
      background: C.glass,
      border: `1px solid ${C.glassBorder}`,
      borderRadius: '20px',
      backdropFilter: 'blur(30px)',
      WebkitBackdropFilter: 'blur(30px)',
      boxShadow: `inset 0 1px 0 ${C.inset}, 0 24px 60px rgba(0,0,0,0.55)`,
      display: 'flex', flexDirection: 'column', overflow: 'hidden',
      position: 'sticky', top: '76px', alignSelf: 'flex-start',
      maxHeight: 'calc(100vh - 96px)',
    }}>
      {/* Top identity block */}
      <div style={{ padding: '18px 16px 14px', borderBottom: `1px solid ${C.glassBorder}` }}>
        <Logo size="sm" />
        {result?.startup && (
          <div style={{
            marginTop: '11px', fontFamily: F.heading,
            fontSize: '13px', fontWeight: 700, letterSpacing: '0.02em',
            color: '#ffffff', textShadow: glowMicro(NEON.cyan),
          }}>
            {result.startup}
          </div>
        )}
        {rec.recommendation && (
          <div style={{ marginTop: '8px' }}>
            <NeonBadge rec={rec.recommendation} size="sm" />
          </div>
        )}
        {score > 0 && (
          <div style={{ marginTop: '10px', display: 'flex', alignItems: 'baseline', gap: '3px' }}>
            <span style={{
              fontFamily: F.display, fontSize: '28px', fontWeight: 900,
              color: '#ffffff', textShadow: glow(NEON.cyan), letterSpacing: '-0.02em', lineHeight: 1,
            }}>
              <RollNum to={score} dur={1200} />
            </span>
            <span style={{ fontFamily: F.body, fontSize: '11px', color: C.textMuted }}>/100</span>
          </div>
        )}
      </div>

      {/* Nav items */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '8px' }}>
        {AGENTS.map(({ key, label, Icon, neon }) => {
          const isActive = active === key
          const isDone   = visited.has(key) && !isActive
          return (
            <button
              key={key}
              onClick={() => onSelect(key)}
              style={{
                width: '100%', display: 'flex', alignItems: 'center', gap: '9px',
                padding: '8px 10px', borderRadius: '11px', marginBottom: '2px',
                background:  isActive ? `${neon}14` : 'transparent',
                border:      isActive ? `1px solid ${neon}40` : '1px solid transparent',
                boxShadow:   isActive ? `inset 0 1px 0 ${neon}15, 0 0 16px ${neon}12` : 'none',
                cursor: 'pointer', fontFamily: F.heading, textAlign: 'left',
                transition: 'all 0.22s cubic-bezier(0.12,0.23,0.5,1)',
              }}
              onMouseEnter={e => { if (!isActive) { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.border = '1px solid rgba(255,255,255,0.06)' } }}
              onMouseLeave={e => { if (!isActive) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.border = '1px solid transparent' } }}
            >
              <div style={{
                width: '28px', height: '28px', borderRadius: '7px', flexShrink: 0,
                background: isActive ? `${neon}18` : 'rgba(255,255,255,0.04)',
                border:     isActive ? `1px solid ${neon}35` : '1px solid rgba(255,255,255,0.06)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Icon size={13} color={isActive ? neon : '#4b5263'} strokeWidth={1.8}
                  style={{ filter: isActive ? `drop-shadow(0 0 4px ${neon}) drop-shadow(0 0 8px ${neon}80)` : 'none' }}
                />
              </div>
              <span style={{
                flex: 1, fontSize: '12px', fontWeight: isActive ? 700 : 500,
                letterSpacing: isActive ? '0.04em' : '0.01em',
                color: isActive ? '#ffffff' : '#5a6478',
                textShadow: isActive ? glowMicro(neon) : 'none',
              }}>
                {label}
              </span>
              {isDone && (
                <CheckCircle2 size={10} color={NEON.green} strokeWidth={2.5}
                  style={{ flexShrink: 0, filter: `drop-shadow(0 0 3px ${NEON.green})` }}
                />
              )}
              {isActive && (
                <ChevronRight size={11} color={neon} strokeWidth={2.5}
                  style={{ flexShrink: 0, filter: `drop-shadow(0 0 3px ${neon})` }}
                />
              )}
            </button>
          )
        })}
      </div>

      {/* Footer */}
      {result && (
        <div style={{ padding: '10px 16px', borderTop: `1px solid ${C.glassBorder}` }}>
          <div style={{ fontFamily: F.heading, fontSize: '9px', fontWeight: 500, letterSpacing: '0.08em', textTransform: 'uppercase', color: C.textMuted, lineHeight: 1.9 }}>
            <div>{result.elapsed_seconds}s · 7 AGENTS</div>
            <div style={{ color: `${NEON.cyan}80`, textShadow: `0 0 6px ${NEON.cyan}40` }}>RAG-ENHANCED</div>
          </div>
        </div>
      )}
    </div>
  )
}

/* ─── OVERVIEW PANEL ────────────────────────────── */
function OverviewPanel({ result }) {
  const rec   = result?.reconciler || {}
  const score = Math.round((rec.score || 0) * 10)
  const agts  = result?.agents || {}
  const v     = getV(rec.recommendation)

  return (
    <div style={{ animation: 'slideUp 0.35s ease both' }}>
      {/* Verdict hero */}
      <div style={{ padding: '28px', borderBottom: `1px solid ${C.glassBorder}`, position: 'relative', overflow: 'hidden' }}>
        {[0,1,2].map(i => (
          <div key={i} style={{
            position: 'absolute', left: '26px', top: '50%',
            width: '46px', height: '46px', marginTop: '-23px',
            borderRadius: '50%', border: `1.5px solid ${v.neon}`,
            animation: `pulseRing 2.2s ${i * 0.38}s ease-out forwards`,
            boxShadow: `0 0 8px ${v.neon}`,
            pointerEvents: 'none',
          }} />
        ))}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', position: 'relative' }}>
          <div style={{
            width: '52px', height: '52px', borderRadius: '13px', flexShrink: 0,
            background: `${v.neon}15`, border: `1px solid ${v.neon}40`,
            boxShadow: `0 0 20px ${v.neon}30`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <v.Icon size={26} color={v.neon} strokeWidth={1.8}
              style={{ filter: `drop-shadow(0 0 6px ${v.neon}) drop-shadow(0 0 14px ${v.neon}90)` }}
            />
          </div>
          <div style={{ flex: 1 }}>
            <NeonLabel color={C.textMuted}>Reconciler · Final Verdict</NeonLabel>
            <div style={{
              fontFamily: F.display, fontSize: '24px', fontWeight: 900,
              letterSpacing: '0.06em', textTransform: 'uppercase',
              color: '#ffffff', textShadow: glow(v.neon),
            }}>
              {v.short}
            </div>
            {result?.startup && (
              <div style={{ fontFamily: F.body, fontSize: '12px', color: C.textSec, marginTop: '4px' }}>
                {result.startup}{result.sector ? ` · ${result.sector}` : ''}{result.stage ? ` · ${result.stage}` : ''}
              </div>
            )}
          </div>
          <div style={{ textAlign: 'right', flexShrink: 0 }}>
            <div style={{
              fontFamily: F.display, fontSize: '54px', fontWeight: 900,
              letterSpacing: '-0.02em', lineHeight: 1,
              color: '#ffffff', textShadow: glow(NEON.cyan),
            }}>
              <RollNum to={score} dur={1500} />
            </div>
            <div style={{ fontFamily: F.body, fontSize: '11px', color: C.textMuted }}>/100</div>
          </div>
        </div>
      </div>

      {/* Metric 2×2 grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1px', background: C.glassBorder }}>
        {[
          { label: 'Market Confidence', val: Math.round((agts.market?.confidence    || 7) * 10), neon: NEON.cyan   },
          { label: 'Founder Score',     val: Math.round((agts.founder?.confidence   || 7) * 10), neon: NEON.purple },
          { label: 'Financial Health',  val: Math.round((agts.financial?.confidence || 7) * 10), neon: NEON.green  },
          { label: 'Risk Level',        val: Math.round((agts.risk?.confidence      || 5) * 10), neon: NEON.amber  },
        ].map((m, i) => (
          <div key={i} style={{ padding: '18px 22px', background: C.glass }}>
            <NeonLabel color={m.neon}>{m.label}</NeonLabel>
            <div style={{ fontFamily: F.display, fontSize: '26px', fontWeight: 800, letterSpacing: '-0.02em', color: '#ffffff', textShadow: glowSoft(m.neon) }}>
              <RollNum to={m.val} dur={1300 + i * 80} suf="%" />
            </div>
            <div style={{ height: '2px', background: 'rgba(255,255,255,0.05)', borderRadius: '99px', overflow: 'hidden', marginTop: '8px' }}>
              <motion.div initial={{ width: 0 }} animate={{ width: `${m.val}%` }}
                transition={{ duration: 1.1, delay: 0.3 + i * 0.08, ease: 'easeOut' }}
                style={{ height: '100%', background: `linear-gradient(90deg, ${m.neon}60, ${m.neon})`, borderRadius: '99px', boxShadow: `0 0 6px ${m.neon}`, transition: 'width 1s ease' }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Thesis */}
      {rec.sections?.['INVESTMENT THESIS'] && (
        <div style={{ padding: '22px 28px' }}>
          <NeonLabel>Investment Thesis</NeonLabel>
          <p style={{ fontFamily: F.body, fontSize: '14px', color: C.textSec, lineHeight: 1.78, margin: 0 }}>
            {rec.sections['INVESTMENT THESIS']}
          </p>
        </div>
      )}
    </div>
  )
}

/* ─── AGENT PANEL ───────────────────────────────── */
function AgentPanel({ agentKey, agentData }) {
  const cfg = AGENTS.find(a => a.key === agentKey) || AGENTS[1]
  const { label, Icon, neon } = cfg
  const content = agentData?.findings || agentData?.analysis || '—'
  const conf    = agentData?.confidence ? Math.round(agentData.confidence * 10) : null

  return (
    <div key={agentKey} style={{ animation: 'slideUp 0.35s ease both' }}>
      <SectionHeader
        icon={Icon} title={label} neon={neon}
        subtitle={`${agentKey} agent · venturescope`}
        rightContent={conf != null && (
          <div style={{ textAlign: 'right' }}>
            <NeonLabel color={neon}>Confidence</NeonLabel>
            <div style={{ fontFamily: F.display, fontSize: '22px', fontWeight: 800, color: '#ffffff', textShadow: glowSoft(neon), letterSpacing: '-0.01em' }}>
              {conf}%
            </div>
            <div style={{ width: '56px', height: '2px', background: 'rgba(255,255,255,0.06)', borderRadius: '99px', overflow: 'hidden', marginTop: '5px', marginLeft: 'auto' }}>
              <div style={{ height: '100%', width: `${conf}%`, background: `linear-gradient(90deg, ${neon}60, ${neon})`, borderRadius: '99px', boxShadow: `0 0 6px ${neon}`, transition: 'width 1s ease' }} />
            </div>
          </div>
        )}
      />
      <div style={{ padding: '22px 28px 28px' }}>
        <TypewriterText text={content} speed={13} />
      </div>
    </div>
  )
}

/* ─── CRITIC PANEL ──────────────────────────────── */
function CriticPanel({ critic }) {
  const secs = critic?.sections || {}

  const blocks = [
    { key: 'CRITIC VERDICT',            label: 'Verdict'                    },
    { key: 'MOST DANGEROUS ASSUMPTION', label: 'Most Dangerous Assumption'  },
    { key: 'KEY WEAKNESSES',            label: 'Key Weaknesses'             },
    { key: 'CROSS-AGENT CONFLICTS',     label: 'Cross-Agent Conflicts'      },
    { key: 'IC QUESTIONS',              label: 'IC Questions'               },
    { key: 'IC CHALLENGES',             label: 'IC Challenges'              },
  ].filter(({ key }) => secs[key])

  return (
    <div style={{ animation: 'slideUp 0.35s ease both' }}>
      <SectionHeader
        icon={Search} title="Critic Review" neon={NEON.amber}
        subtitle="devil's advocate · cross-agent analysis"
        rightContent={critic?.verdict && <NeonBadge rec={critic.verdict} size="md" />}
      />
      <div style={{ borderLeft: `2px solid ${NEON.amber}40`, marginLeft: '28px' }} />
      <div style={{ padding: '22px 28px 28px', display: 'flex', flexDirection: 'column', gap: '22px' }}>
        {blocks.map(({ key, label }) => (
          <div key={key}>
            <NeonLabel color={NEON.amber}>{label}</NeonLabel>
            {(key === 'IC QUESTIONS' || key === 'IC CHALLENGES')
              ? secs[key].split('\n').filter(Boolean).map((q, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                    style={{ display: 'flex', gap: '10px', marginBottom: '10px', alignItems: 'flex-start' }}
                  >
                    <span style={{
                      width: '20px', height: '20px', borderRadius: '6px', flexShrink: 0,
                      background: `${NEON.amber}15`, border: `1px solid ${NEON.amber}35`,
                      boxShadow: `0 0 8px ${NEON.amber}20`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontFamily: F.display, fontSize: '8px', fontWeight: 700,
                      color: '#fff', textShadow: glowMicro(NEON.amber),
                    }}>
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span style={{ fontFamily: F.body, fontSize: '13px', color: C.textSec, lineHeight: 1.68 }}>
                      {q.replace(/^\d+[\.\)]\s*/, '').replace(/^[-•]\s*/, '').trim()}
                    </span>
                  </motion.div>
                ))
              : <p style={{ fontFamily: F.body, fontSize: '14px', color: C.textSec, lineHeight: 1.78, margin: 0 }}>{secs[key]}</p>
            }
          </div>
        ))}
        {!blocks.length && <p style={{ fontFamily: F.body, fontSize: '14px', color: C.textMuted }}>No critic data available.</p>}
      </div>
    </div>
  )
}

/* ─── FINAL MEMO PANEL ──────────────────────────── */
function FinalPanel({ rec }) {
  const v = getV(rec?.recommendation)
  const [done, setDone] = useState(false)

  return (
    <div style={{ animation: 'slideUp 0.35s ease both' }}>
      <SectionHeader
        icon={FileText} title="Final Memo" neon={v.neon}
        subtitle="reconciler · synthesized output"
        rightContent={<NeonBadge rec={rec?.recommendation} size="md" />}
      />
      <div style={{ padding: '22px 28px 28px', display: 'flex', flexDirection: 'column', gap: '22px' }}>
        {Object.entries(rec?.sections || {}).map(([key, val]) => val && (
          <div key={key}>
            <NeonLabel color={NEON.cyan}>{key}</NeonLabel>
            <p style={{ fontFamily: F.body, fontSize: '14px', color: C.textSec, lineHeight: 1.78, margin: 0 }}>{val}</p>
          </div>
        ))}

        {rec?.comparable_deals?.length > 0 && (
          <div>
            <NeonLabel color={NEON.green}>Comparable Deals</NeonLabel>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {rec.comparable_deals.map((d, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: '12px',
                  padding: '11px 14px', borderRadius: '11px',
                  background: 'rgba(105,255,71,0.04)', border: `1px solid ${NEON.green}25`,
                  boxShadow: `0 0 12px ${NEON.green}10`,
                }}>
                  <TrendingUp size={13} color={NEON.green} strokeWidth={1.8}
                    style={{ filter: `drop-shadow(0 0 4px ${NEON.green})`, flexShrink: 0 }}
                  />
                  <span style={{ fontFamily: F.heading, fontSize: '13px', fontWeight: 600, color: '#ffffff', textShadow: glowMicro(NEON.green), flex: 1 }}>
                    {typeof d === 'string' ? d : d.name}
                  </span>
                  {d.similarity && (
                    <span style={{ fontFamily: F.display, fontSize: '10px', fontWeight: 700, color: '#fff', textShadow: glowMicro(NEON.cyan), letterSpacing: '0.06em' }}>
                      {d.similarity}%
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{
          textAlign: 'center', padding: '32px 24px',
          background: `${v.neon}08`, border: `1px solid ${v.neon}30`,
          borderRadius: '14px', boxShadow: `0 0 30px ${v.neon}15`,
        }}>
          <NeonLabel color={C.textMuted}>Final Recommendation</NeonLabel>
          <div style={{
            fontFamily: F.display, fontSize: '28px', fontWeight: 900,
            letterSpacing: '0.08em', textTransform: 'uppercase',
            color: '#ffffff',
            textShadow: done ? glow(v.neon) : 'none',
            transition: 'text-shadow 0.5s ease',
          }}>
            <TypewriterText text={rec?.recommendation || ''} speed={8} onComplete={() => setDone(true)} />
          </div>
        </div>
      </div>
    </div>
  )
}

/* ─── MAIN PAGE ─────────────────────────────────── */
export default function ResultsPage() {
  const { jobId }   = useParams()
  const navigate    = useNavigate()
  const [result,    setResult]   = useState(null)
  const [loading,   setLoading]  = useState(true)
  const [error,     setError]    = useState(false)
  const [active,    setActive]   = useState('overview')
  const [visited,   setVisited]  = useState(new Set(['overview']))

  useEffect(() => {
    getJobResult(jobId)
      .then(d => setResult(d))
      .catch(() => setError(true))
      .finally(() => setLoading(false))
  }, [jobId])

  const select = useCallback(key => {
    setActive(key)
    setVisited(p => new Set([...p, key]))
  }, [])

  const activeCfg = AGENTS.find(a => a.key === active) || AGENTS[0]

  if (loading) return (
    <div style={{ minHeight: '100vh', background: C.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <GlobalCSS /><CosmicBg />
      <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px' }}>
        <div style={{ width: '36px', height: '36px', border: `2px solid rgba(0,229,255,0.15)`, borderTopColor: NEON.cyan, borderRadius: '50%', animation: 'spin 0.8s linear infinite', boxShadow: `0 0 20px ${NEON.cyan}40` }} />
        <span style={{ fontFamily: F.heading, fontSize: '13px', color: NEON.cyan, textShadow: glowMicro(NEON.cyan), letterSpacing: '0.08em', textTransform: 'uppercase' }}>Loading Analysis…</span>
      </div>
    </div>
  )

  if (error || !result) return (
    <div style={{ minHeight: '100vh', background: C.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <GlobalCSS /><CosmicBg />
      <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
        <XCircle size={44} color={NEON.red} strokeWidth={1.5} style={{ filter: `drop-shadow(0 0 8px ${NEON.red}) drop-shadow(0 0 20px ${NEON.red}80)` }} />
        <div style={{ fontFamily: F.heading, fontSize: '16px', color: '#ffffff', textShadow: glowMicro(NEON.red), letterSpacing: '0.04em' }}>Could not load this analysis.</div>
        <GlassBtn label="Back to History" onClick={() => navigate('/history')} />
      </div>
    </div>
  )

  const rec    = result.reconciler || {}
  const critic = result.critic     || {}
  const agents = result.agents     || {}

  return (
    <div style={{ minHeight: '100vh', background: C.bg, fontFamily: F.body }}>
      <GlobalCSS />
      <CustomCursor />
      <CosmicBg />

      {/* Top navbar */}
      <div style={{
        position: 'fixed', top: 0, left: 0, right: 0, height: '58px', zIndex: 100,
        background: 'rgba(5,6,15,0.72)', backdropFilter: 'blur(22px)', WebkitBackdropFilter: 'blur(22px)',
        borderBottom: `1px solid ${C.glassBorder}`,
        display: 'flex', alignItems: 'center', padding: '0 24px', gap: '16px',
      }}>
        <Logo />
        <div style={{ flex: 1 }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {[
            { label: 'History', action: () => navigate('/history'), muted: true },
            null,
            { label: result.startup || 'Analysis', muted: true },
            null,
            { label: activeCfg.label, accent: true },
          ].map((item, i) => item === null
            ? <ChevronRight key={i} size={11} color={C.textMuted} />
            : (
              <span key={i}
                onClick={item.action}
                style={{
                  fontFamily: F.heading, fontSize: '11px', fontWeight: 600,
                  letterSpacing: '0.06em', textTransform: 'uppercase',
                  color: item.accent ? '#ffffff' : C.textMuted,
                  textShadow: item.accent ? glowMicro(activeCfg.neon) : 'none',
                  cursor: item.action ? 'pointer' : 'default',
                  transition: 'color 0.2s',
                }}
                onMouseEnter={e => { if (item.action) e.currentTarget.style.color = '#fff' }}
                onMouseLeave={e => { if (item.action) e.currentTarget.style.color = C.textMuted }}
              >
                {item.label}
              </span>
            )
          )}
        </div>
        <div style={{ flex: 1 }} />
        <div style={{ display: 'flex', gap: '8px' }}>
          <GlassBtn icon={Share2}   label="Share"    small onClick={() => navigator.clipboard?.writeText(window.location.href)} />
          <GlassBtn icon={Download} label="Download" small primary onClick={() => window.print()} />
        </div>
      </div>

      {/* Layout */}
      <div style={{
        position: 'relative', zIndex: 1,
        padding: '78px 24px 60px',
        display: 'flex', gap: '16px', alignItems: 'flex-start',
        maxWidth: '1140px', margin: '0 auto',
      }}>
        <AgentNav active={active} onSelect={select} result={result} visited={visited} />

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ marginBottom: '14px', padding: '0 2px' }}>
            <div style={{ fontFamily: F.heading, fontSize: '10px', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: C.textMuted, marginBottom: '7px' }}>
              Investment Memo
            </div>
            <h1 style={{
              fontFamily: F.heading, fontSize: '38px', fontWeight: 700,
              letterSpacing: '0.01em', lineHeight: 1.1, margin: 0,
              color: '#ffffff', textShadow: glow(NEON.cyan),
            }}>
              {result.startup || 'Startup'}
            </h1>
          </div>

          <AnimatePresence mode="wait">
            <motion.div key={active}
              initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: [0.12, 0.23, 0.5, 1] }}
            >
              <GlassPanel>
                {active === 'overview'    && <OverviewPanel result={result} />}
                {['market','founder','competitor','financial','risk'].includes(active)
                  && <AgentPanel agentKey={active} agentData={agents[active]} />}
                {active === 'critic'  && <CriticPanel critic={critic} />}
                {active === 'final'   && <FinalPanel rec={rec} />}
              </GlassPanel>
            </motion.div>
          </AnimatePresence>

          {/* Prev / Next */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '12px', padding: '0 2px' }}>
            {(() => {
              const idx  = AGENTS.findIndex(a => a.key === active)
              const prev = AGENTS[idx - 1]
              const next = AGENTS[idx + 1]
              return (
                <>
                  <div>
                    {prev && (
                      <button onClick={() => select(prev.key)} style={{
                        background: 'none', border: 'none', color: C.textMuted,
                        cursor: 'pointer', fontFamily: F.heading, fontSize: '11px',
                        fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase',
                        display: 'flex', alignItems: 'center', gap: '5px', padding: 0,
                        transition: 'all 0.2s',
                      }}
                        onMouseEnter={e => { e.currentTarget.style.color = '#fff'; e.currentTarget.style.textShadow = glowMicro(prev.neon) }}
                        onMouseLeave={e => { e.currentTarget.style.color = C.textMuted; e.currentTarget.style.textShadow = 'none' }}
                      >
                        <ArrowLeft size={11} /> {prev.label}
                      </button>
                    )}
                  </div>
                  <div>
                    {next && (
                      <button onClick={() => select(next.key)} style={{
                        background: 'none', border: 'none', color: C.textMuted,
                        cursor: 'pointer', fontFamily: F.heading, fontSize: '11px',
                        fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase',
                        display: 'flex', alignItems: 'center', gap: '5px', padding: 0,
                        transition: 'all 0.2s',
                      }}
                        onMouseEnter={e => { e.currentTarget.style.color = '#fff'; e.currentTarget.style.textShadow = glowMicro(next.neon) }}
                        onMouseLeave={e => { e.currentTarget.style.color = C.textMuted; e.currentTarget.style.textShadow = 'none' }}
                      >
                        {next.label} <ChevronRight size={11} />
                      </button>
                    )}
                  </div>
                </>
              )
            })()}
          </div>
        </div>
      </div>
    </div>
  )
}