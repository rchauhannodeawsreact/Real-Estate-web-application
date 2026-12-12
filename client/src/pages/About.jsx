import { useTheme } from '../context/ThemeContext'
import { Building2, Users, Award, Target } from 'lucide-react'

export default function About() {
  const { settings } = useTheme()

  return (
    <div style={{ padding: '2rem 0' }}>
      <div className="container">
        <h1 style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>About {settings?.siteName || 'EstateHub'}</h1>
        <p style={{ color: 'var(--color-textSecondary)', marginBottom: '2.5rem', maxWidth: '700px', lineHeight: 1.8 }}>
          We are a leading real estate platform dedicated to helping people find their perfect homes and investment properties. 
          With years of experience and a team of dedicated professionals, we make the property search journey seamless and enjoyable.
        </p>

        <div className="grid grid-4" style={{ marginBottom: '3rem' }}>
          {[
            { icon: Building2, title: 'Premium Listings', desc: 'Curated selection of the finest properties across the country' },
            { icon: Users, title: 'Expert Agents', desc: 'Professional agents with deep local market knowledge' },
            { icon: Award, title: 'Trusted Service', desc: 'Thousands of satisfied clients and successful transactions' },
            { icon: Target, title: 'Personalized Match', desc: 'We find properties that match your unique needs and lifestyle' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card" style={{ padding: '1.5rem', textAlign: 'center' }}>
              <Icon size={32} style={{ color: 'var(--color-secondary)', marginBottom: '0.75rem' }} />
              <h3 style={{ fontSize: '1.05rem', marginBottom: '0.4rem' }}>{title}</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--color-textSecondary)', lineHeight: 1.5 }}>{desc}</p>
            </div>
          ))}
        </div>

        <div style={{ background: 'var(--color-surface)', borderRadius: 'var(--border-radius)', padding: '2.5rem', textAlign: 'center' }}>
          <h2 style={{ marginBottom: '0.75rem' }}>Our Mission</h2>
          <p style={{ color: 'var(--color-textSecondary)', maxWidth: '600px', margin: '0 auto', lineHeight: 1.8 }}>
            To transform the way people discover, evaluate, and acquire real estate by providing transparent information, 
            innovative tools, and exceptional service at every step of the journey.
          </p>
        </div>
      </div>
    </div>
  )
}
