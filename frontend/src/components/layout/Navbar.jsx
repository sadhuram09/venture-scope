import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import useAuthStore from '../../store/authStore'
import GlassyButton from '../ui/GlassyButton'

export default function Navbar() {
  const { user, logout, token } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/auth')
  }

  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      style={{
        position: 'fixed',
        top: 0, left: 0, right: 0,
        height: '64px',
        zIndex: 50,
        backdropFilter: 'blur(10px)',
        background: '#08080880',
        borderBottom: '1px solid #ffffff12',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 32px',
      }}
    >
      {/* Logo */}
      <Link to={token ? '/dashboard' : '/'} style={{ textDecoration: 'none' }}>
        <span style={{
          fontSize: '18px',
          fontWeight: 700,
          color: '#ffffff',
          letterSpacing: '-0.03em',
        }}>
          Venture<span style={{ color: '#0099FF' }}>Scope</span>
        </span>
      </Link>

      {/* Right */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {token ? (
          <>
            <span style={{ fontSize: '14px', color: '#a1a1a1' }}>
              {user?.name || user?.email}
            </span>
            <GlassyButton variant="ghost" size="sm" onClick={handleLogout}>
              Sign out
            </GlassyButton>
          </>
        ) : (
          <GlassyButton size="sm" onClick={() => navigate('/auth')}>
            Get Started
          </GlassyButton>
        )}
      </div>
    </motion.nav>
  )
}