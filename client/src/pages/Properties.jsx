import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import axios from 'axios'
import PropertyCard from '../components/PropertyCard'
import { Search, SlidersHorizontal } from 'lucide-react'

export default function Properties() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    type: searchParams.get('type') || '',
    minPrice: '',
    maxPrice: '',
    bedrooms: '',
    sort: 'newest'
  })
  const [showFilters, setShowFilters] = useState(false)

  const fetchProperties = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v) })
      const res = await axios.get(`/api/properties?${params}`)
      setProperties(res.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchProperties() }, [filters])

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }

  return (
    <div style={{ padding: '2rem 0' }}>
      <div className="container">
        <h1 style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>Browse Properties</h1>
        <p style={{ color: 'var(--color-textSecondary)', marginBottom: '1.5rem' }}>
          {properties.length} properties found
        </p>

        {/* Search & Filters */}
        <div style={{
          background: 'var(--color-surface)',
          borderRadius: 'var(--border-radius)',
          padding: '1.25rem',
          marginBottom: '2rem',
          border: '1px solid var(--color-border)'
        }}>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ flex: 1, minWidth: '200px', position: 'relative' }}>
              <Search size={18} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-textSecondary)' }} />
              <input
                type="text"
                placeholder="Search location, keyword..."
                value={filters.search}
                onChange={e => handleFilterChange('search', e.target.value)}
                style={{
                  width: '100%', padding: '0.7rem 0.7rem 0.7rem 2.5rem',
                  border: '1px solid var(--color-border)', borderRadius: 'var(--border-radius)',
                  background: 'var(--color-background)', color: 'var(--color-text)'
                }}
              />
            </div>
            <select
              value={filters.type}
              onChange={e => handleFilterChange('type', e.target.value)}
              style={{ padding: '0.7rem 1rem', border: '1px solid var(--color-border)', borderRadius: 'var(--border-radius)', background: 'var(--color-background)', color: 'var(--color-text)' }}
            >
              <option value="">All Types</option>
              <option value="sale">For Sale</option>
              <option value="rent">For Rent</option>
            </select>
            <select
              value={filters.sort}
              onChange={e => handleFilterChange('sort', e.target.value)}
              style={{ padding: '0.7rem 1rem', border: '1px solid var(--color-border)', borderRadius: 'var(--border-radius)', background: 'var(--color-background)', color: 'var(--color-text)' }}
            >
              <option value="newest">Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="btn btn-outline"
              style={{ padding: '0.7rem 1rem' }}
            >
              <SlidersHorizontal size={16} /> More Filters
            </button>
          </div>

          {showFilters && (
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--color-border)' }}>
              <input
                type="number"
                placeholder="Min Price"
                value={filters.minPrice}
                onChange={e => handleFilterChange('minPrice', e.target.value)}
                style={{ padding: '0.7rem 1rem', border: '1px solid var(--color-border)', borderRadius: 'var(--border-radius)', width: '140px', background: 'var(--color-background)', color: 'var(--color-text)' }}
              />
              <input
                type="number"
                placeholder="Max Price"
                value={filters.maxPrice}
                onChange={e => handleFilterChange('maxPrice', e.target.value)}
                style={{ padding: '0.7rem 1rem', border: '1px solid var(--color-border)', borderRadius: 'var(--border-radius)', width: '140px', background: 'var(--color-background)', color: 'var(--color-text)' }}
              />
              <select
                value={filters.bedrooms}
                onChange={e => handleFilterChange('bedrooms', e.target.value)}
                style={{ padding: '0.7rem 1rem', border: '1px solid var(--color-border)', borderRadius: 'var(--border-radius)', background: 'var(--color-background)', color: 'var(--color-text)' }}
              >
                <option value="">Any Beds</option>
                <option value="1">1+ Beds</option>
                <option value="2">2+ Beds</option>
                <option value="3">3+ Beds</option>
                <option value="4">4+ Beds</option>
                <option value="5">5+ Beds</option>
              </select>
            </div>
          )}
        </div>

        {loading ? (
          <div className="loading"><div className="spinner" /></div>
        ) : properties.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--color-textSecondary)' }}>
            No properties found matching your criteria.
          </div>
        ) : (
          <div className="grid grid-3">
            {properties.map(p => <PropertyCard key={p.id} property={p} />)}
          </div>
        )}
      </div>
    </div>
  )
}
