import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import axios from 'axios'
import { Bed, Bath, Maximize, MapPin, ArrowLeft, Phone, Mail, Check } from 'lucide-react'

export default function PropertyDetail() {
  const { id } = useParams()
  const [property, setProperty] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeImage, setActiveImage] = useState(0)
  const [inquiry, setInquiry] = useState({ name: '', email: '', phone: '', message: '' })
  const [sent, setSent] = useState(false)

  useEffect(() => {
    axios.get(`/api/properties/${id}`)
      .then(res => { setProperty(res.data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [id])

  const handleInquiry = async (e) => {
    e.preventDefault()
    try {
      await axios.post('/api/inquiries', { ...inquiry, propertyId: id, propertyTitle: property?.title })
      setSent(true)
    } catch (err) {
      console.error(err)
    }
  }

  if (loading) return <div className="loading"><div className="spinner" /></div>
  if (!property) return <div className="container" style={{ padding: '4rem', textAlign: 'center' }}>Property not found</div>

  const formatPrice = (price, type) => type === 'rent' ? `$${price.toLocaleString()}/mo` : `$${price.toLocaleString()}`

  return (
    <div style={{ padding: '2rem 0' }}>
      <div className="container">
        <Link to="/properties" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--color-textSecondary)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
          <ArrowLeft size={16} /> Back to Properties
        </Link>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '2rem' }}>
          {/* Left: Images & Details */}
          <div>
            <div style={{ borderRadius: 'var(--border-radius)', overflow: 'hidden', marginBottom: '0.75rem', aspectRatio: '16/9' }}>
              <img
                src={property.images?.[activeImage] || property.images?.[0]}
                alt={property.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
            {property.images?.length > 1 && (
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem' }}>
                {property.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(i)}
                    style={{
                      width: '80px', height: '60px', borderRadius: '6px', overflow: 'hidden',
                      border: activeImage === i ? '2px solid var(--color-secondary)' : '2px solid transparent',
                      padding: 0, cursor: 'pointer'
                    }}
                  >
                    <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </button>
                ))}
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
              <span className={`badge badge-${property.type}`}>{property.type === 'sale' ? 'For Sale' : 'For Rent'}</span>
              {property.featured && <span className="badge badge-featured">Featured</span>}
            </div>

            <h1 style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>{property.title}</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--color-textSecondary)', marginBottom: '1rem' }}>
              <MapPin size={16} /> {property.address || property.location}
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--color-secondary)', marginBottom: '1.5rem' }}>
              {formatPrice(property.price, property.type)}
            </div>

            <div style={{ display: 'flex', gap: '2rem', marginBottom: '2rem', padding: '1rem', background: 'var(--color-surface)', borderRadius: 'var(--border-radius)' }}>
              {property.bedrooms > 0 && (
                <div style={{ textAlign: 'center' }}>
                  <Bed size={22} style={{ color: 'var(--color-secondary)', marginBottom: '0.25rem' }} />
                  <div style={{ fontWeight: 600 }}>{property.bedrooms}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--color-textSecondary)' }}>Bedrooms</div>
                </div>
              )}
              <div style={{ textAlign: 'center' }}>
                <Bath size={22} style={{ color: 'var(--color-secondary)', marginBottom: '0.25rem' }} />
                <div style={{ fontWeight: 600 }}>{property.bathrooms}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--color-textSecondary)' }}>Bathrooms</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <Maximize size={22} style={{ color: 'var(--color-secondary)', marginBottom: '0.25rem' }} />
                <div style={{ fontWeight: 600 }}>{property.area}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--color-textSecondary)' }}>Sq Ft</div>
              </div>
            </div>

            <h3 style={{ marginBottom: '0.75rem' }}>Description</h3>
            <p style={{ color: 'var(--color-textSecondary)', lineHeight: 1.8, marginBottom: '2rem' }}>{property.description}</p>

            {property.features?.length > 0 && (
              <>
                <h3 style={{ marginBottom: '0.75rem' }}>Features</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '0.5rem', marginBottom: '2rem' }}>
                  {property.features.map(f => (
                    <div key={f} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.9rem' }}>
                      <Check size={16} style={{ color: 'var(--color-success)' }} /> {f}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Right: Agent & Inquiry */}
          <div>
            {property.agent && (
              <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
                <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>Listed by</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                  <img src={property.agent.avatar} alt={property.agent.name} style={{ width: '56px', height: '56px', borderRadius: '50%', objectFit: 'cover' }} />
                  <div>
                    <div style={{ fontWeight: 600 }}>{property.agent.name}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--color-textSecondary)' }}>{property.agent.bio?.slice(0, 50)}...</div>
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.9rem' }}>
                  <a href={`tel:${property.agent.phone}`} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-secondary)' }}>
                    <Phone size={15} /> {property.agent.phone}
                  </a>
                  <a href={`mailto:${property.agent.email}`} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-secondary)' }}>
                    <Mail size={15} /> {property.agent.email}
                  </a>
                </div>
              </div>
            )}

            <div className="card" style={{ padding: '1.5rem' }}>
              <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>Send Inquiry</h3>
              {sent ? (
                <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--color-success)' }}>
                  <Check size={32} style={{ marginBottom: '0.5rem' }} />
                  <p>Thank you! We'll get back to you soon.</p>
                </div>
              ) : (
                <form onSubmit={handleInquiry} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <input
                    required
                    placeholder="Your Name"
                    value={inquiry.name}
                    onChange={e => setInquiry({ ...inquiry, name: e.target.value })}
                    style={{ padding: '0.7rem', border: '1px solid var(--color-border)', borderRadius: 'var(--border-radius)', background: 'var(--color-background)', color: 'var(--color-text)' }}
                  />
                  <input
                    required
                    type="email"
                    placeholder="Email"
                    value={inquiry.email}
                    onChange={e => setInquiry({ ...inquiry, email: e.target.value })}
                    style={{ padding: '0.7rem', border: '1px solid var(--color-border)', borderRadius: 'var(--border-radius)', background: 'var(--color-background)', color: 'var(--color-text)' }}
                  />
                  <input
                    placeholder="Phone"
                    value={inquiry.phone}
                    onChange={e => setInquiry({ ...inquiry, phone: e.target.value })}
                    style={{ padding: '0.7rem', border: '1px solid var(--color-border)', borderRadius: 'var(--border-radius)', background: 'var(--color-background)', color: 'var(--color-text)' }}
                  />
                  <textarea
                    required
                    placeholder="Message"
                    rows={3}
                    value={inquiry.message}
                    onChange={e => setInquiry({ ...inquiry, message: e.target.value })}
                    style={{ padding: '0.7rem', border: '1px solid var(--color-border)', borderRadius: 'var(--border-radius)', background: 'var(--color-background)', color: 'var(--color-text)', resize: 'vertical' }}
                  />
                  <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Send Message</button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .container > div[style*="grid-template-columns"] {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  )
}
