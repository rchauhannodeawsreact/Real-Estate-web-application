import { Link } from 'react-router-dom'
import { Bed, Bath, Maximize, MapPin } from 'lucide-react'

export default function PropertyCard({ property }) {
  const formatPrice = (price, type) => {
    if (type === 'rent') return `$${price.toLocaleString()}/mo`
    return `$${price.toLocaleString()}`
  }

  return (
    <Link to={`/properties/${property.id}`} className="card" data-style={document.documentElement.style.getPropertyValue('--card-style') || 'elevated'}>
      <div style={{ position: 'relative', aspectRatio: '16/10', overflow: 'hidden' }}>
        <img
          src={property.images?.[0] || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=600'}
          alt={property.title}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <div style={{ position: 'absolute', top: '0.75rem', left: '0.75rem', display: 'flex', gap: '0.4rem' }}>
          <span className={`badge badge-${property.type}`}>{property.type === 'sale' ? 'For Sale' : 'For Rent'}</span>
          {property.featured && <span className="badge badge-featured">Featured</span>}
        </div>
      </div>
      <div style={{ padding: '1.25rem' }}>
        <div style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--color-secondary)', marginBottom: '0.4rem' }}>
          {formatPrice(property.price, property.type)}
        </div>
        <h3 style={{ fontSize: '1.05rem', marginBottom: '0.5rem', fontFamily: 'var(--font-heading)',
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {property.title}
        </h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--color-textSecondary)', fontSize: '0.85rem', marginBottom: '0.75rem' }}>
          <MapPin size={14} /> {property.location}
        </div>
        <div style={{ display: 'flex', gap: '1rem', color: 'var(--color-textSecondary)', fontSize: '0.85rem', borderTop: '1px solid var(--color-border)', paddingTop: '0.75rem' }}>
          {property.bedrooms > 0 && (
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <Bed size={15} /> {property.bedrooms} Beds
            </span>
          )}
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            <Bath size={15} /> {property.bathrooms} Baths
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            <Maximize size={15} /> {property.area} sqft
          </span>
        </div>
      </div>
    </Link>
  )
}
