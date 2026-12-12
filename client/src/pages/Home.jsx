import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { useTheme } from '../context/ThemeContext'
import PropertyCard from '../components/PropertyCard'
import { Search, ArrowRight, Home as HomeIcon, Key, Building, TrendingUp } from 'lucide-react'

export default function Home() {
  const { settings } = useTheme()
  const [featured, setFeatured] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [searchType, setSearchType] = useState('')

  useEffect(() => {
    axios.get('/api/properties?featured=true').then(res => setFeatured(res.data)).catch(console.error)
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (searchQuery) params.set('search', searchQuery)
    if (searchType) params.set('type', searchType)
    window.location.href = `/properties?${params.toString()}`
  }

  return (
    <div>
      {/* Hero */}
      <section style={{
        background: `linear-gradient(135deg, var(--color-primary) 0%, var(--color-secondary) 100%)`,
        color: 'white',
        padding: '5rem 0 4rem',
        textAlign: 'center'
      }}>
        <div className="container">
          <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3.2rem)', marginBottom: '1rem', fontFamily: 'var(--font-heading)' }}>
            {settings?.heroTitle || 'Discover Your Perfect Home'}
          </h1>
          <p style={{ fontSize: '1.15rem', opacity: 0.9, marginBottom: '2.5rem', maxWidth: '600px', margin: '0 auto 2.5rem' }}>
            {settings?.heroSubtitle || 'Browse thousands of properties for sale and rent'}
          </p>

          <form onSubmit={handleSearch} style={{
            display: 'flex',
            gap: '0.5rem',
            maxWidth: '700px',
            margin: '0 auto',
            background: 'white',
            borderRadius: 'var(--border-radius)',
            padding: '0.5rem',
            boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
            flexWrap: 'wrap'
          }}>
            <select
              value={searchType}
              onChange={e => setSearchType(e.target.value)}
              style={{ padding: '0.75rem 1rem', border: 'none', borderRadius: 'var(--border-radius)', color: 'var(--color-text)', minWidth: '120px' }}
            >
              <option value="">All Types</option>
              <option value="sale">Buy</option>
              <option value="rent">Rent</option>
            </select>
            <input
              type="text"
              placeholder="Search by location, keyword..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{ flex: 1, padding: '0.75rem 1rem', border: 'none', borderRadius: 'var(--border-radius)', minWidth: '200px', color: 'var(--color-text)' }}
            />
            <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem 1.5rem' }}>
              <Search size={18} /> Search
            </button>
          </form>
        </div>
      </section>

      {/* Stats */}
      <section style={{ padding: '3rem 0', background: 'var(--color-surface)' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1.5rem', textAlign: 'center' }}>
            {[
              { icon: Building, label: 'Properties Listed', value: '1,200+' },
              { icon: HomeIcon, label: 'Happy Families', value: '850+' },
              { icon: Key, label: 'Properties Sold', value: '3,400+' },
              { icon: TrendingUp, label: 'Cities Covered', value: '45+' },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} style={{ padding: '1.5rem' }}>
                <Icon size={32} style={{ color: 'var(--color-secondary)', marginBottom: '0.75rem' }} />
                <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--color-primary)' }}>{value}</div>
                <div style={{ color: 'var(--color-textSecondary)', fontSize: '0.9rem' }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section style={{ padding: '4rem 0' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <div>
              <h2 style={{ fontSize: '1.8rem', marginBottom: '0.3rem' }}>Featured Properties</h2>
              <p style={{ color: 'var(--color-textSecondary)' }}>Handpicked properties just for you</p>
            </div>
            <Link to="/properties" className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              View All <ArrowRight size={16} />
            </Link>
          </div>
          <div className="grid grid-3">
            {featured.map(p => <PropertyCard key={p.id} property={p} />)}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{
        background: 'var(--color-primary)',
        color: 'white',
        padding: '4rem 0',
        textAlign: 'center'
      }}>
        <div className="container">
          <h2 style={{ fontSize: '1.8rem', marginBottom: '0.75rem' }}>Ready to Find Your Dream Home?</h2>
          <p style={{ opacity: 0.85, marginBottom: '1.5rem', maxWidth: '500px', margin: '0 auto 1.5rem' }}>
            Let our expert agents guide you through every step of the process.
          </p>
          <Link to="/contact" className="btn" style={{ background: 'var(--color-secondary)', color: 'white', padding: '0.9rem 2rem' }}>
            Get in Touch
          </Link>
        </div>
      </section>
    </div>
  )
}
