import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import { Menu, X, Home, Building2, Users, Phone, Info, Handshake } from 'lucide-react'

export default function Header() {
  const { settings, theme } = useTheme()
  const [mobileOpen, setMobileOpen] = useState(false)

  const navLinks = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/properties', label: 'Properties', icon: Building2 },
    { to: '/listing-partners', label: 'Listing Partners', icon: Handshake },
    { to: '/agents', label: 'Agents', icon: Users },
    { to: '/about', label: 'About', icon: Info },
    { to: '/contact', label: 'Contact', icon: Phone },
  ]

  return (
    <header style={{
      background: theme?.layout?.headerStyle === 'gradient'
        ? `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`
        : theme?.layout?.headerStyle === 'transparent'
          ? 'transparent'
          : 'var(--color-primary)',
      color: 'white',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      boxShadow: '0 2px 20px rgba(0,0,0,0.15)'
    }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '70px' }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: 700, fontSize: '1.4rem', fontFamily: 'var(--font-heading)' }}>
          <Building2 size={28} />
          {settings?.siteName || 'EstateHub'}
        </Link>

        <nav style={{ display: 'flex', gap: '0.25rem' }} className="desktop-nav">
          {navLinks.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              style={({ isActive }) => ({
                padding: '0.5rem 1rem',
                borderRadius: 'var(--border-radius)',
                fontWeight: 500,
                fontSize: '0.95rem',
                background: isActive ? 'rgba(255,255,255,0.15)' : 'transparent',
                transition: 'background 0.2s'
              })}
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          style={{ background: 'none', color: 'white', display: 'none' }}
          className="mobile-toggle"
        >
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {mobileOpen && (
        <div style={{ background: 'var(--color-primary)', padding: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          {navLinks.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setMobileOpen(false)}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.75rem 1rem',
                borderRadius: 'var(--border-radius)',
                fontWeight: 500,
                background: isActive ? 'rgba(255,255,255,0.15)' : 'transparent'
              })}
            >
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .mobile-toggle { display: block !important; }
        }
      `}</style>
    </header>
  )
}
