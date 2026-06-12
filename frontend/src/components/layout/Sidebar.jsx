import { NavLink, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Clock, LogOut } from 'lucide-react'
import { motion } from 'framer-motion'
import useAuthStore from '../../store/authStore'
import MetalLogo from '../ui/MetalLogo'

const links = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/history',   icon: Clock,           label: 'History'   },
]

export default function Sidebar() {
  const { logout, user } = useAuthStore()
  const navigate = useNavigate()

  return (
    <motion.aside
      initial={{ x: -10, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.3 }}
      style={{
        width: '220px',
        minHeight: '100vh',
        background: 'rgba(6,6,6,0.98)',
        borderRight: '1px solid rgba(255,255,255,0.05)',
        display: 'flex',
        flexDirection: 'column',
        padding: '20px 12px',
        position: 'fixed',
        top: 0, left: 0, bottom: 0,
        zIndex: 40,
      }}
    >
      {/* Logo */}
      <div style={{ padding: '8px 10px 28px', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <MetalLogo size={30} />
        <span style={{ fontSize: '15px', fontWeight: 700, color: '#fff', letterSpacing: '-0.03em' }}>
          Venture<span style={{ color: '#4da6ff' }}>Scope</span>
        </span>
      </div>

      {/* Nav label */}
      <p style={{
        fontSize: '10px', color: '#333', fontWeight: 600,
        letterSpacing: '0.1em', textTransform: 'uppercase',
        padding: '0 10px', marginBottom: '6px',
      }}>Menu</p>

      {/* Links */}
      <nav style={{ flex: 1 }}>
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} style={{ textDecoration: 'none', display: 'block', marginBottom: '2px' }}>
            {({ isActive }) => (
              <div style={{
                display: 'flex', alignItems: 'center', gap: '10px',
                padding: '9px 10px', borderRadius: '8px',
                background: isActive
                  ? 'linear-gradient(135deg, rgba(0,153,255,0.2), rgba(0,100,200,0.1))'
                  : 'transparent',
                color: isActive ? '#4da6ff' : '#555',
                fontSize: '13px',
                fontWeight: isActive ? 600 : 400,
                border: isActive ? '1px solid rgba(0,153,255,0.15)' : '1px solid transparent',
                transition: 'all 0.2s ease',
                boxShadow: isActive ? '0 0 12px rgba(0,153,255,0.1)' : 'none',
              }}>
                <Icon size={14} />
                {label}
                {isActive && (
                  <span style={{
                    marginLeft: 'auto', width: '5px', height: '5px',
                    borderRadius: '50%', background: '#0099FF',
                    boxShadow: '0 0 8px #0099FF',
                  }} />
                )}
              </div>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom user info */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.04)', paddingTop: '12px' }}>
        {user && (
          <div style={{ padding: '6px 10px 10px' }}>
            <p style={{ fontSize: '12px', color: '#ccc', fontWeight: 500, letterSpacing: '-0.01em' }}>
              {user.name}
            </p>
            <p style={{ fontSize: '10px', color: '#333', marginTop: '2px' }}>{user.email}</p>
          </div>
        )}
        <button
          onClick={() => { logout(); navigate('/auth') }}
          style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            padding: '8px 10px', borderRadius: '8px',
            background: 'transparent', border: 'none',
            color: '#333', fontSize: '13px', cursor: 'pointer',
            width: '100%', fontFamily: 'Inter',
            transition: 'color 0.2s ease',
          }}
          onMouseEnter={e => e.currentTarget.style.color = '#ef4444'}
          onMouseLeave={e => e.currentTarget.style.color = '#333'}
        >
          <LogOut size={13} />
          Sign out
        </button>
      </div>
    </motion.aside>
  )
}