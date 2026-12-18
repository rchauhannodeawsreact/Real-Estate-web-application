import { Link } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import { Building2, Mail, Phone, MapPin } from 'lucide-react'

export default function Footer() {
  const { settings } = useTheme()

  return (
    <footer style={{
      background: 'var(--color-primary)',
      color: 'white',
      padding: '3rem 0 1.5rem',
      marginTop: '4rem'
    }}>
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '2rem', marginBottom: '2rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, fontSize: '1.3rem', marginBottom: '1rem', fontFamily: 'var(--font-heading)' }}>
              <Building2 size={24} />
              {settings?.siteName || 'EstateHub'}
            </div>
            <p style={{ opacity: 0.8, fontSize: '0.9rem', lineHeight: 1.7 }}>
              {settings?.tagline || 'Find Your Dream Property'}
            </p>
          </div>

          <div>
            <h4 style={{ marginBottom: '1rem', fontSize: '1rem' }}>Quick Links</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', opacity: 0.85, fontSize: '0.9rem' }}>
              <Link to="/properties">Properties</Link>
              <Link to="/listing-partners">Listing Partners (Jaipur)</Link>
              <Link to="/agents">Our Agents</Link>
              <Link to="/about">About Us</Link>
              <Link to="/contact">Contact</Link>
            </div>
          </div>

          <div>
            <h4 style={{ marginBottom: '1rem', fontSize: '1rem' }}>Contact</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', opacity: 0.85, fontSize: '0.9rem' }}>
              {settings?.contactEmail && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Mail size={16} /> {settings.contactEmail}
                </div>
              )}
              {settings?.contactPhone && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Phone size={16} /> {settings.contactPhone}
                </div>
              )}
              {settings?.address && (
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                  <MapPin size={16} style={{ marginTop: 2 }} /> {settings.address}
                </div>
              )}
            </div>
          </div>
        </div>

        <div style={{ borderTop: '1px solid rgba(255,255,255,0.15)', paddingTop: '1.5rem', textAlign: 'center', opacity: 0.7, fontSize: '0.85rem' }}>
          {settings?.footerText || '© 2026 EstateHub. All rights reserved.'}
        </div>
      </div>
    </footer>
  )
}
