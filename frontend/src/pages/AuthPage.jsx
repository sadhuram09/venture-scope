import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Mail, Lock, User, Eye, EyeOff, ArrowUpRight } from 'lucide-react'
import { login, register } from '../api/auth'
import useAuthStore from '../store/authStore'

/* ─── VentureScope Logo SVG ──────────────────────────────────────────── */
function VSLogo({ size = 32, animated = false }) {
  return (
    <motion.svg
      width={size} height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      animate={animated ? { rotateY: [0, 10, 0, -10, 0] } : {}}
      transition={animated ? { duration: 4, repeat: Infinity, ease: 'easeInOut' } : {}}
      style={{ transformStyle: 'preserve-3d' }}
    >
      <defs>
        <linearGradient id="vsGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%"   stopColor="#60a5fa"/>
          <stop offset="100%" stopColor="#2563eb"/>
        </linearGradient>
        <linearGradient id="vsGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%"   stopColor="#93c5fd" stopOpacity="0.9"/>
          <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.6"/>
        </linearGradient>
        <filter id="vsGlow">
          <feGaussianBlur stdDeviation="2" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
      {/* Main diamond/chevron — left facet (dark) */}
      <polygon points="20,8 8,20 20,26" fill="url(#vsGrad2)" filter="url(#vsGlow)"/>
      {/* Main diamond/chevron — right facet (bright) */}
      <polygon points="20,8 32,20 20,26" fill="url(#vsGrad1)" filter="url(#vsGlow)"/>
      {/* Bottom tip */}
      <polygon points="8,20 20,26 20,34 10,28" fill="#1d4ed8" opacity="0.7"/>
      <polygon points="32,20 20,26 20,34 30,28" fill="#3b82f6" opacity="0.5"/>
    </motion.svg>
  )
}

/* ─── Spotlight component ────────────────────────────────────────────── */
function SpotlightBg() {
  return (
    <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0, overflow: 'hidden' }}>
      {/* Main blue bloom — top centre */}
      <div style={{
        position: 'absolute', top: '-140px', left: '50%',
        transform: 'translateX(-50%)',
        width: '700px', height: '600px', borderRadius: '50%',
        background: 'radial-gradient(ellipse, rgba(37,99,235,0.35) 0%, rgba(29,78,216,0.15) 35%, transparent 65%)',
        filter: 'blur(20px)',
      }}/>
      {/* Secondary soft halo */}
      <div style={{
        position: 'absolute', top: '-60px', left: '50%',
        transform: 'translateX(-50%)',
        width: '400px', height: '340px', borderRadius: '50%',
        background: 'radial-gradient(ellipse, rgba(96,165,250,0.2) 0%, transparent 60%)',
      }}/>
      {/* Bottom edge fade */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        height: '200px',
        background: 'linear-gradient(to top, rgba(3,5,14,0.8) 0%, transparent 100%)',
      }}/>
      {/* Subtle dot grid */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: `radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px)`,
        backgroundSize: '28px 28px',
        maskImage: 'radial-gradient(ellipse 80% 60% at 50% 0%, black 0%, transparent 70%)',
      }}/>
    </div>
  )
}

/* ─── Countdown timer ────────────────────────────────────────────────── */
function useCountdown(targetDays = 14) {
  const target = useRef(Date.now() + targetDays * 86400000)
  const [t, setT] = useState({ d: 0, h: 0, m: 0, s: 0 })
  useEffect(() => {
    const tick = () => {
      const diff = Math.max(0, target.current - Date.now())
      setT({
        d: Math.floor(diff / 86400000),
        h: Math.floor((diff % 86400000) / 3600000),
        m: Math.floor((diff % 3600000) / 60000),
        s: Math.floor((diff % 60000) / 1000),
      })
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])
  return t
}

const css = `
  @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
  @keyframes pulseRing {
    0%,100% { box-shadow: 0 0 0 0 rgba(37,99,235,0.4); }
    50%      { box-shadow: 0 0 0 10px rgba(37,99,235,0); }
  }
  @keyframes orbitSpin {
    from { transform: rotate(0deg); }
    to   { transform: rotate(360deg); }
  }
  * { box-sizing: border-box; }
  input::placeholder { color: rgba(255,255,255,0.2); }
  input:focus { outline: none; border-color: rgba(59,130,246,0.6) !important; box-shadow: 0 0 0 3px rgba(37,99,235,0.12) !important; }
`

const PAD = (n) => String(n).padStart(2, '0')

/* ─── Avatar stack (abstract initials) ───────────────────────────────── */
const AVATARS = [
  { bg: 'linear-gradient(135deg,#4f46e5,#7c3aed)', initials: 'AK' },
  { bg: 'linear-gradient(135deg,#0ea5e9,#2563eb)', initials: 'SR' },
  { bg: 'linear-gradient(135deg,#059669,#10b981)', initials: 'MJ' },
  { bg: 'linear-gradient(135deg,#dc2626,#f97316)', initials: 'LP' },
]

export default function AuthPage() {
  const [mode,     setMode]     = useState('login')
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [name,     setName]     = useState('')
  const [showPw,   setShowPw]   = useState(false)
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState('')

  const { setAuth } = useAuthStore()
  const navigate    = useNavigate()
  const countdown   = useCountdown(14)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = mode === 'login'
        ? await login({ email, password })
        : await register({ email, password, name })
      setAuth(data.access_token, { name: data.user_name, email: data.user_email })
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.detail || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  const inputStyle = {
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '12px',
    padding: '14px 16px 14px 44px',
    color: '#ffffff',
    fontSize: '14px',
    fontFamily: 'Inter, sans-serif',
    width: '100%',
    transition: 'border-color 0.2s, box-shadow 0.2s',
  }

  return (
    <div style={{ background: '#03050e', minHeight: '100vh', position: 'relative', overflow: 'hidden' }}>
      <style>{css}</style>
      <SpotlightBg />

      {/* ── Navbar ── */}
      <nav style={{
        position: 'relative', zIndex: 10,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '18px 40px',
        borderBottom: '1px solid rgba(255,255,255,0.05)',
        backdropFilter: 'blur(12px)',
        background: 'rgba(3,5,14,0.4)',
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <VSLogo size={32} animated />
          <span style={{ fontSize: '17px', fontWeight: 700, color: '#fff', letterSpacing: '-0.02em' }}>
            Venture<span style={{ color: '#60a5fa' }}>Scope</span>
          </span>
        </div>

        {/* Nav links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
          {['Home', 'Features', 'Pricing', 'Contact'].map(link => (
            <a key={link} href="#" style={{
              fontSize: '14px', color: 'rgba(255,255,255,0.45)',
              textDecoration: 'none', transition: 'color 0.2s',
              fontFamily: 'Inter',
            }}
            onMouseEnter={e => e.currentTarget.style.color = '#fff'}
            onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.45)'}
            >
              {link}
            </a>
          ))}
        </div>

        {/* CTA */}
        <button
          onClick={() => setMode('register')}
          style={{
            background: '#2563eb',
            border: 'none',
            color: '#fff', fontSize: '13px', fontWeight: 600,
            padding: '10px 20px', borderRadius: '10px',
            cursor: 'pointer', fontFamily: 'Inter',
            display: 'flex', alignItems: 'center', gap: '6px',
            boxShadow: '0 4px 16px rgba(37,99,235,0.4)',
            transition: 'all 0.2s',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = '#1d4ed8'; e.currentTarget.style.boxShadow = '0 6px 24px rgba(37,99,235,0.55)' }}
          onMouseLeave={e => { e.currentTarget.style.background = '#2563eb'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(37,99,235,0.4)' }}
        >
          Get Started <ArrowUpRight size={13}/>
        </button>
      </nav>

      {/* ── Hero content ── */}
      <main style={{
        position: 'relative', zIndex: 1,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        minHeight: 'calc(100vh - 73px)',
        padding: '40px 24px 80px',
        textAlign: 'center',
      }}>
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          style={{ width: '100%', maxWidth: '700px' }}
        >

          {/* ── Icon with orbit ring ── */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '32px' }}>
            <div style={{ position: 'relative', width: '72px', height: '72px' }}>
              {/* Outer orbit ring */}
              <div style={{
                position: 'absolute', inset: '-16px',
                borderRadius: '50%',
                border: '1px solid rgba(37,99,235,0.2)',
                animation: 'orbitSpin 8s linear infinite',
              }}>
                {/* Orbit dot */}
                <div style={{
                  position: 'absolute', top: '-3px', left: '50%',
                  transform: 'translateX(-50%)',
                  width: '6px', height: '6px', borderRadius: '50%',
                  background: '#60a5fa',
                  boxShadow: '0 0 8px rgba(96,165,250,0.8)',
                }}/>
              </div>
              {/* Inner ring */}
              <div style={{
                position: 'absolute', inset: '-6px',
                borderRadius: '50%',
                border: '1px solid rgba(37,99,235,0.15)',
              }}/>
              {/* Icon container */}
              <div style={{
                width: '72px', height: '72px', borderRadius: '50%',
                background: 'rgba(37,99,235,0.1)',
                border: '1px solid rgba(59,130,246,0.3)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                animation: 'pulseRing 3s ease-in-out infinite',
              }}>
                <VSLogo size={34} animated />
              </div>
            </div>
          </div>

          {/* ── Heading ── */}
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.55 }}
            style={{
              fontSize: 'clamp(38px, 6vw, 60px)',
              fontWeight: 800,
              letterSpacing: '-0.04em',
              lineHeight: 1.08,
              color: '#ffffff',
              marginBottom: '18px',
            }}
          >
            {mode === 'login' ? 'Welcome back' : 'Start your analysis'}
          </motion.h1>

          {/* ── Subheading ── */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.25 }}
            style={{ fontSize: '16px', color: 'rgba(255,255,255,0.4)', lineHeight: 1.6, marginBottom: '36px', maxWidth: '480px', margin: '0 auto 36px' }}
          >
            {mode === 'login'
              ? '7 parallel AI agents. One structured investment memo.'
              : 'Create your account and run your first due diligence in 40 seconds.'}
          </motion.p>

          {/* ── Mode toggle ── */}
          <div style={{
            display: 'inline-flex',
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '12px', padding: '4px',
            marginBottom: '28px', gap: '4px',
          }}>
            {['login', 'register'].map(m => (
              <button key={m}
                onClick={() => { setMode(m); setError('') }}
                style={{
                  padding: '8px 22px', borderRadius: '9px', border: 'none',
                  background: mode === m ? '#2563eb' : 'transparent',
                  color: mode === m ? '#fff' : 'rgba(255,255,255,0.35)',
                  fontSize: '13px', fontWeight: 600,
                  cursor: 'pointer', fontFamily: 'Inter',
                  transition: 'all 0.2s',
                  boxShadow: mode === m ? '0 2px 12px rgba(37,99,235,0.4)' : 'none',
                }}
              >
                {m === 'login' ? 'Sign In' : 'Register'}
              </button>
            ))}
          </div>

          {/* ── Form ── */}
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '480px', margin: '0 auto' }}>

              {/* Name field (register only) */}
              <AnimatePresence>
                {mode === 'register' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    style={{ position: 'relative', overflow: 'hidden' }}
                  >
                    <User size={15} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.25)', pointerEvents: 'none', zIndex: 1 }}/>
                    <input type="text" placeholder="Full name" value={name}
                      onChange={e => setName(e.target.value)}
                      required={mode === 'register'}
                      style={inputStyle}/>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Email + Submit inline row */}
              <div style={{ display: 'flex', gap: '10px', alignItems: 'stretch' }}>
                <div style={{ position: 'relative', flex: 1 }}>
                  <Mail size={15} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.25)', pointerEvents: 'none' }}/>
                  <input type="email" placeholder="name@email.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    style={{
                      ...inputStyle,
                      borderRadius: '12px',
                      fontSize: '15px',
                      padding: '16px 16px 16px 44px',
                    }}/>
                </div>
                {/* Inline CTA only on login */}
                {mode === 'login' && (
                  <button type="submit" disabled={loading}
                    style={{
                      background: '#2563eb',
                      border: 'none',
                      color: '#fff', fontSize: '14px', fontWeight: 700,
                      padding: '0 28px', borderRadius: '12px',
                      cursor: loading ? 'not-allowed' : 'pointer',
                      fontFamily: 'Inter', whiteSpace: 'nowrap',
                      boxShadow: '0 4px 20px rgba(37,99,235,0.45)',
                      display: 'flex', alignItems: 'center', gap: '6px',
                      transition: 'all 0.2s',
                      opacity: loading ? 0.7 : 1,
                    }}
                    onMouseEnter={e => { if (!loading) { e.currentTarget.style.background = '#1d4ed8'; e.currentTarget.style.boxShadow = '0 6px 28px rgba(37,99,235,0.6)' }}}
                    onMouseLeave={e => { e.currentTarget.style.background = '#2563eb'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(37,99,235,0.45)' }}
                  >
                    {loading
                      ? <span style={{ width:'16px', height:'16px', border:'2px solid rgba(255,255,255,0.4)', borderTopColor:'#fff', borderRadius:'50%', animation:'spin 0.8s linear infinite', display:'inline-block' }}/>
                      : <>Sign In <ArrowUpRight size={14}/></>
                    }
                  </button>
                )}
              </div>

              {/* Password field */}
              <div style={{ position: 'relative' }}>
                <Lock size={15} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.25)', pointerEvents: 'none' }}/>
                <input
                  type={showPw ? 'text' : 'password'}
                  placeholder="Password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required minLength={8}
                  style={{ ...inputStyle, paddingRight: '44px' }}/>
                <button type="button" onClick={() => setShowPw(!showPw)}
                  style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'rgba(255,255,255,0.3)', cursor: 'pointer' }}>
                  {showPw ? <EyeOff size={15}/> : <Eye size={15}/>}
                </button>
              </div>

              {/* Error */}
              <AnimatePresence>
                {error && (
                  <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                    style={{ margin: 0, fontSize: '13px', color: '#f87171', background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.2)', borderRadius: '10px', padding: '10px 14px', textAlign: 'left' }}>
                    {error}
                  </motion.p>
                )}
              </AnimatePresence>

              {/* Register submit button (full width) */}
              {mode === 'register' && (
                <button type="submit" disabled={loading}
                  style={{
                    width: '100%',
                    background: '#2563eb',
                    border: 'none',
                    color: '#fff', fontSize: '14px', fontWeight: 700,
                    padding: '15px', borderRadius: '12px',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    fontFamily: 'Inter',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                    boxShadow: '0 4px 20px rgba(37,99,235,0.45)',
                    transition: 'all 0.2s',
                    opacity: loading ? 0.7 : 1,
                    marginTop: '4px',
                  }}
                  onMouseEnter={e => { if (!loading) { e.currentTarget.style.background = '#1d4ed8'; e.currentTarget.style.boxShadow = '0 6px 28px rgba(37,99,235,0.6)' }}}
                  onMouseLeave={e => { e.currentTarget.style.background = '#2563eb'; e.currentTarget.style.boxShadow = '0 4px 20px rgba(37,99,235,0.45)' }}
                >
                  {loading
                    ? <span style={{ width:'16px', height:'16px', border:'2px solid rgba(255,255,255,0.4)', borderTopColor:'#fff', borderRadius:'50%', animation:'spin 0.8s linear infinite', display:'inline-block' }}/>
                    : <>Create Account <ArrowUpRight size={14}/></>
                  }
                </button>
              )}
            </div>
          </form>

          {/* ── Social proof ── */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              gap: '12px', marginTop: '22px',
            }}
          >
            {/* Avatar stack */}
            <div style={{ display: 'flex', alignItems: 'center' }}>
              {AVATARS.map((av, i) => (
                <div key={i} style={{
                  width: '32px', height: '32px', borderRadius: '50%',
                  background: av.bg,
                  border: '2px solid #03050e',
                  marginLeft: i === 0 ? 0 : '-8px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '9px', fontWeight: 700, color: '#fff', letterSpacing: '0.02em',
                  zIndex: AVATARS.length - i,
                  position: 'relative',
                }}>
                  {av.initials}
                </div>
              ))}
            </div>
            <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)', fontWeight: 500 }}>
              Join <strong style={{ color: 'rgba(255,255,255,0.75)', fontWeight: 700 }}>2,400+</strong> analysts on VentureScope
            </span>
          </motion.div>

          {/* ── Countdown timer ── */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            style={{
              display: 'inline-flex', alignItems: 'center',
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '16px',
              padding: '18px 36px',
              marginTop: '32px',
              gap: '0',
            }}
          >
            {[
              { val: PAD(countdown.d), label: 'DAYS' },
              { val: PAD(countdown.h), label: 'HOURS' },
              { val: PAD(countdown.m), label: 'MINUTES' },
              { val: PAD(countdown.s), label: 'SECONDS' },
            ].map(({ val, label }, i, arr) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center' }}>
                <div style={{ textAlign: 'center', minWidth: '60px' }}>
                  <motion.div
                    key={val}
                    initial={{ opacity: 0.6, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{ fontSize: '32px', fontWeight: 800, color: '#fff', letterSpacing: '-0.04em', lineHeight: 1.1 }}
                  >
                    {val}
                  </motion.div>
                  <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.25)', letterSpacing: '0.1em', marginTop: '4px', fontWeight: 600 }}>
                    {label}
                  </div>
                </div>
                {i < arr.length - 1 && (
                  <div style={{ width: '1px', height: '40px', background: 'rgba(255,255,255,0.1)', margin: '0 16px' }}/>
                )}
              </div>
            ))}
          </motion.div>

          {/* Countdown caption */}
          <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.2)', marginTop: '12px', letterSpacing: '0.02em' }}>
            Early access closing soon · lock in your spot
          </p>

        </motion.div>
      </main>
    </div>
  )
}