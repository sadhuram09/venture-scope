import { motion } from 'framer-motion'

export default function GlassyButton({
  children, onClick, variant = 'primary',
  size = 'md', disabled = false, type = 'button',
  className = '', loading = false, style = {}
}) {
  const sizes = {
    sm: { padding: '8px 16px',  fontSize: '13px', borderRadius: '10px' },
    md: { padding: '12px 24px', fontSize: '14px', borderRadius: '12px' },
    lg: { padding: '16px 32px', fontSize: '16px', borderRadius: '14px' },
  }

  const variants = {
    primary: {
      background: '#0099FF',
      color: '#ffffff',
      border: '1px solid #0099FF',
      boxShadow: '0 0 20px rgba(0,153,255,0.3), inset 0 1px 0 rgba(255,255,255,0.2)',
    },
    ghost: {
      background: 'rgba(255,255,255,0.04)',
      color: '#a1a1a1',
      border: '1px solid rgba(255,255,255,0.1)',
      boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06)',
    },
    white: {
      background: '#ffffff',
      color: '#000000',
      border: '1px solid #ffffff',
      boxShadow: '0 0 30px rgba(255,255,255,0.2)',
    },
    danger: {
      background: 'rgba(239,68,68,0.1)',
      color: '#ef4444',
      border: '1px solid rgba(239,68,68,0.2)',
      boxShadow: 'none',
    },
  }

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      whileHover={{ scale: disabled ? 1 : 1.02, brightness: 1.1 }}
      whileTap={{ scale: disabled ? 1 : 0.97 }}
      style={{
        ...variants[variant],
        ...sizes[size],
        fontWeight: 600,
        letterSpacing: '-0.01em',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.4 : 1,
        transition: 'all 0.2s ease',
        fontFamily: 'Inter, sans-serif',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        ...style,
      }}
      className={className}
    >
      {loading
        ? <span style={{ width: '14px', height: '14px', border: '2px solid currentColor', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite', display: 'inline-block' }} />
        : children}
    </motion.button>
  )
}