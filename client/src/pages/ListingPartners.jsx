import { useState, useEffect, useMemo } from 'react'
import axios from 'axios'
import {
  MapPin, Bed, Bath, Maximize, Search, RefreshCw, Handshake,
  IndianRupee, ExternalLink, CheckCircle2, Calculator, Send, X,
  ShieldCheck, Globe, TrendingUp, Award, Layers
} from 'lucide-react'

function formatInr(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`
}

function formatPropertyPrice(price, type) {
  const num = Number(price || 0)
  if (type === 'rent') return `₹${num.toLocaleString('en-IN')}/mo`
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)} Cr`
  if (num >= 100000) return `₹${(num / 100000).toFixed(2)} Lac`
  return formatInr(num)
}

const API_TYPE_LABELS = {
  'free-open-api': '100% Free Open API',
  'free-tier-api': 'Free Tier / Partner API',
  'affiliate-webhook': 'Free Affiliate / CP API'
}

export default function ListingPartners() {
  const [activeTab, setActiveTab] = useState('properties')
  const [partners, setPartners] = useState([])
  const [properties, setProperties] = useState([])
  const [meta, setMeta] = useState({ localities: [], osmLiveStatus: 'cached', total: 0 })
  const [recommendations, setRecommendations] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const [filters, setFilters] = useState({
    search: '',
    locality: '',
    partnerId: '',
    type: '',
    sort: 'commission-desc'
  })

  // Free API health check state
  const [apiTestResults, setApiTestResults] = useState(null)
  const [testingApis, setTestingApis] = useState(false)

  // Commission calculator state
  const [calcPartnerId, setCalcPartnerId] = useState('squareyards-jaipur')
  const [calcAmount, setCalcAmount] = useState('8500000')
  const [calcDealType, setCalcDealType] = useState('sale')

  // Recommend & Earn modal state
  const [selectedProperty, setSelectedProperty] = useState(null)
  const [form, setForm] = useState({
    referrerName: '',
    referrerEmail: '',
    referrerPhone: '',
    clientName: '',
    clientPhone: '',
    clientEmail: '',
    visitDate: '',
    notes: ''
  })
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [submittedRecord, setSubmittedRecord] = useState(null)

  const loadPartnersAndRecommendations = async () => {
    try {
      const [partnersRes, recRes] = await Promise.all([
        axios.get('/api/partners'),
        axios.get('/api/partners/recommendations')
      ])
      setPartners(partnersRes.data.partners || [])
      setRecommendations(recRes.data || [])
    } catch (err) {
      console.error('Failed to load partners:', err)
    }
  }

  const fetchProperties = async (liveSync = false) => {
    if (liveSync) setRefreshing(true)
    else setLoading(true)

    try {
      const params = new URLSearchParams()
      Object.entries(filters).forEach(([k, v]) => {
        if (v) params.set(k, v)
      })
      if (liveSync) params.set('liveSync', 'true')

      const res = await axios.get(`/api/partners/properties?${params.toString()}`)
      setProperties(res.data.properties || [])
      setMeta(res.data.meta || { localities: [], osmLiveStatus: 'cached', total: 0 })
    } catch (err) {
      console.error('Failed to fetch Jaipur aggregator properties:', err)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    loadPartnersAndRecommendations()
  }, [])

  useEffect(() => {
    fetchProperties(false)
  }, [filters])

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }

  const handleTestFreeApis = async () => {
    setTestingApis(true)
    try {
      const res = await axios.post('/api/partners/test-free-api')
      setApiTestResults(res.data)
      await fetchProperties(false)
    } catch (err) {
      console.error(err)
    } finally {
      setTestingApis(false)
    }
  }

  const openRecommendModal = (property) => {
    setSelectedProperty(property)
    setSubmitError('')
    setSubmittedRecord(null)
  }

  const closeRecommendModal = () => {
    setSelectedProperty(null)
    setSubmitError('')
    setSubmittedRecord(null)
  }

  const handleRecommendSubmit = async (e) => {
    e.preventDefault()
    if (!selectedProperty) return
    setSubmitting(true)
    setSubmitError('')

    try {
      const res = await axios.post('/api/partners/recommendations', {
        propertyId: selectedProperty.id,
        partnerId: selectedProperty.partnerId,
        ...form
      })
      setSubmittedRecord(res.data)
      setRecommendations(prev => [res.data, ...prev])
      setForm(prev => ({
        ...prev,
        clientName: '',
        clientPhone: '',
        clientEmail: '',
        visitDate: '',
        notes: ''
      }))
    } catch (err) {
      setSubmitError(err.response?.data?.error || 'Could not submit recommendation. Please check required fields.')
    } finally {
      setSubmitting(false)
    }
  }

  const commissionPartners = useMemo(
    () => partners.filter(p => p.commissionRatePercent > 0 || p.commissionFixedInr > 0),
    [partners]
  )

  const calculatedPayout = useMemo(() => {
    const partner = partners.find(p => p.id === calcPartnerId)
    if (!partner) return 0
    const amount = Number(calcAmount) || 0
    if (calcDealType === 'rent' && partner.commissionFixedInr > 0) {
      return partner.commissionFixedInr
    }
    return Math.round(amount * ((partner.commissionRatePercent || 0) / 100))
  }, [partners, calcPartnerId, calcAmount, calcDealType])

  const totalPipelineCommission = useMemo(
    () => recommendations.reduce((sum, r) => sum + (Number(r.estimatedCommissionInr) || 0), 0),
    [recommendations]
  )

  const maxCommissionRate = useMemo(
    () => Math.max(0, ...partners.map(p => Number(p.commissionRatePercent || 0))),
    [partners]
  )

  return (
    <div>
      {/* Hero Banner */}
      <section style={{
        background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-secondary) 100%)',
        color: 'white',
        padding: '3rem 0 2.5rem'
      }}>
        <div className="container">
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1.5rem' }}>
            <div style={{ maxWidth: '720px' }}>
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: '0.45rem',
                background: 'rgba(255,255,255,0.16)', padding: '0.35rem 0.85rem',
                borderRadius: '999px', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.9rem'
              }}>
                <MapPin size={14} /> Jaipur, Rajasthan • Aggregator APIs & Partner Commissions
              </div>
              <h1 style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.5rem)', marginBottom: '0.65rem' }}>
                Listing Partners & Jaipur Aggregator Hub
              </h1>
              <p style={{ opacity: 0.9, fontSize: '1rem', lineHeight: 1.65 }}>
                Explore live Jaipur residential & commercial listings sourced from free Open Data APIs and partner aggregators.
                Recommend buyers or tenants and earn transparent referral commissions.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button
                onClick={() => fetchProperties(true)}
                disabled={refreshing}
                className="btn"
                style={{ background: 'white', color: 'var(--color-primary)' }}
              >
                <RefreshCw size={16} className={refreshing ? 'spin-icon' : ''} />
                {refreshing ? 'Syncing Jaipur APIs...' : 'Sync Free Live API'}
              </button>
              <button
                onClick={() => setActiveTab('partners')}
                className="btn"
                style={{ background: 'rgba(255,255,255,0.15)', color: 'white', border: '1px solid rgba(255,255,255,0.35)' }}
              >
                <Globe size={16} /> Free APIs & Rates
              </button>
            </div>
          </div>

          {/* KPI Strip */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '1rem',
            marginTop: '2rem'
          }}>
            {[
              { icon: Layers, label: 'Jaipur Listings', value: meta.total || properties.length },
              { icon: Globe, label: 'Free & Partner APIs', value: partners.length },
              { icon: TrendingUp, label: 'Max Commission', value: `${maxCommissionRate}%` },
              { icon: Award, label: 'Referral Pipeline', value: formatInr(totalPipelineCommission) }
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} style={{
                background: 'rgba(255,255,255,0.12)',
                borderRadius: 'var(--border-radius)',
                padding: '1rem 1.15rem',
                backdropFilter: 'blur(6px)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', opacity: 0.85, fontSize: '0.82rem', marginBottom: '0.25rem' }}>
                  <Icon size={15} /> {label}
                </div>
                <div style={{ fontSize: '1.35rem', fontWeight: 700 }}>{value}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="container" style={{ padding: '2rem 1.5rem' }}>
        {/* Tab Bar */}
        <div style={{
          display: 'flex',
          gap: '0.5rem',
          flexWrap: 'wrap',
          borderBottom: '1px solid var(--color-border)',
          paddingBottom: '1rem',
          marginBottom: '1.75rem',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {[
              { id: 'properties', label: `Jaipur Properties (${properties.length})` },
              { id: 'partners', label: `Free APIs & Commission Rates (${partners.length})` },
              { id: 'commissions', label: `Calculator & Referrals (${recommendations.length})` }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={activeTab === tab.id ? 'btn btn-primary' : 'btn btn-outline'}
                style={{ padding: '0.6rem 1.1rem', fontSize: '0.9rem' }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            fontSize: '0.82rem',
            padding: '0.4rem 0.8rem',
            borderRadius: '999px',
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            color: 'var(--color-textSecondary)'
          }}>
            <span style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: meta.osmLiveStatus === 'live' ? 'var(--color-success)' : 'var(--color-warning)'
            }} />
            OSM Overpass Jaipur: {meta.osmLiveStatus === 'live' ? 'Live Feed Connected' : 'Cached Snapshot Ready'}
          </div>
        </div>

        {/* TAB 1: JAIPUR PROPERTIES */}
        {activeTab === 'properties' && (
          <div>
            {/* Filter Controls */}
            <div style={{
              background: 'var(--color-surface)',
              borderRadius: 'var(--border-radius)',
              padding: '1.25rem',
              marginBottom: '1.75rem',
              border: '1px solid var(--color-border)'
            }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem' }}>
                <div style={{ position: 'relative' }}>
                  <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-textSecondary)' }} />
                  <input
                    type="text"
                    placeholder="Search Jaipur project, locality..."
                    value={filters.search}
                    onChange={e => handleFilterChange('search', e.target.value)}
                    style={{
                      width: '100%', padding: '0.68rem 0.75rem 0.68rem 2.3rem',
                      border: '1px solid var(--color-border)', borderRadius: 'var(--border-radius)',
                      background: 'var(--color-background)', color: 'var(--color-text)'
                    }}
                  />
                </div>

                <select
                  value={filters.locality}
                  onChange={e => handleFilterChange('locality', e.target.value)}
                  style={{ padding: '0.68rem 0.85rem', border: '1px solid var(--color-border)', borderRadius: 'var(--border-radius)', background: 'var(--color-background)', color: 'var(--color-text)' }}
                >
                  <option value="">All Jaipur Localities</option>
                  {(meta.localities || []).map(loc => (
                    <option key={loc} value={loc}>{loc}</option>
                  ))}
                </select>

                <select
                  value={filters.partnerId}
                  onChange={e => handleFilterChange('partnerId', e.target.value)}
                  style={{ padding: '0.68rem 0.85rem', border: '1px solid var(--color-border)', borderRadius: 'var(--border-radius)', background: 'var(--color-background)', color: 'var(--color-text)' }}
                >
                  <option value="">All Aggregator APIs</option>
                  {partners.map(p => (
                    <option key={p.id} value={p.id}>{p.shortName} ({p.commissionRatePercent > 0 ? `${p.commissionRatePercent}%` : 'Free Open API'})</option>
                  ))}
                </select>

                <select
                  value={filters.type}
                  onChange={e => handleFilterChange('type', e.target.value)}
                  style={{ padding: '0.68rem 0.85rem', border: '1px solid var(--color-border)', borderRadius: 'var(--border-radius)', background: 'var(--color-background)', color: 'var(--color-text)' }}
                >
                  <option value="">All Listing Types</option>
                  <option value="sale">For Sale</option>
                  <option value="rent">For Rent</option>
                  <option value="plot">JDA Plot</option>
                </select>

                <select
                  value={filters.sort}
                  onChange={e => handleFilterChange('sort', e.target.value)}
                  style={{ padding: '0.68rem 0.85rem', border: '1px solid var(--color-border)', borderRadius: 'var(--border-radius)', background: 'var(--color-background)', color: 'var(--color-text)' }}
                >
                  <option value="commission-desc">Highest Commission</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="newest">Newest First</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="loading"><div className="spinner" /></div>
            ) : properties.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '4rem 1rem', color: 'var(--color-textSecondary)' }}>
                No Jaipur aggregator listings match your current filters.
              </div>
            ) : (
              <div className="grid grid-3">
                {properties.map(property => (
                  <div key={property.id} className="card" style={{ display: 'flex', flexDirection: 'column' }}>
                    <div style={{ position: 'relative', aspectRatio: '16/10', overflow: 'hidden' }}>
                      <img
                        src={property.images?.[0] || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=600'}
                        alt={property.title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                      <div style={{ position: 'absolute', top: '0.75rem', left: '0.75rem', display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                        <span className={`badge ${property.type === 'rent' ? 'badge-rent' : 'badge-sale'}`}>
                          {property.type === 'rent' ? 'For Rent' : property.type === 'plot' ? 'JDA Plot' : 'For Sale'}
                        </span>
                        <span className="badge" style={{ background: 'rgba(15, 23, 42, 0.85)', color: 'white' }}>
                          {property.partnerName}
                        </span>
                      </div>
                      {(property.dataSource === 'live-free-api' || property.reraId) && (
                        <div style={{ position: 'absolute', bottom: '0.65rem', right: '0.65rem' }}>
                          <span className="badge" style={{
                            background: property.dataSource === 'live-free-api' ? 'var(--color-success)' : 'rgba(255,255,255,0.92)',
                            color: property.dataSource === 'live-free-api' ? 'white' : '#0f172a'
                          }}>
                            {property.dataSource === 'live-free-api' ? 'Live Free API' : 'RERA Verified'}
                          </span>
                        </div>
                      )}
                    </div>

                    <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '0.5rem', marginBottom: '0.35rem' }}>
                        <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--color-secondary)' }}>
                          {formatPropertyPrice(property.price, property.type)}
                        </div>
                        <span style={{ fontSize: '0.78rem', color: 'var(--color-textSecondary)' }}>
                          {property.propertyCategory}
                        </span>
                      </div>

                      <h3 style={{ fontSize: '1.05rem', marginBottom: '0.4rem' }}>{property.title}</h3>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--color-textSecondary)', fontSize: '0.85rem', marginBottom: '0.65rem' }}>
                        <MapPin size={14} /> {property.location}, Rajasthan
                      </div>

                      <p style={{ fontSize: '0.86rem', color: 'var(--color-textSecondary)', lineHeight: 1.5, marginBottom: '0.9rem' }}>
                        {property.description}
                      </p>

                      <div style={{
                        display: 'flex', gap: '1rem', color: 'var(--color-textSecondary)', fontSize: '0.82rem',
                        borderTop: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-border)',
                        padding: '0.6rem 0', marginBottom: '0.9rem'
                      }}>
                        {property.bedrooms > 0 && (
                          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            <Bed size={14} /> {property.bedrooms} BHK
                          </span>
                        )}
                        {property.bathrooms > 0 && (
                          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            <Bath size={14} /> {property.bathrooms} Baths
                          </span>
                        )}
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <Maximize size={14} /> {property.area} sqft
                        </span>
                      </div>

                      {/* Recommendation Commission Highlight */}
                      <div style={{
                        background: 'var(--color-background)',
                        border: '1px solid var(--color-border)',
                        borderRadius: 'var(--border-radius)',
                        padding: '0.7rem 0.85rem',
                        marginBottom: '1rem',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '0.5rem'
                      }}>
                        <div>
                          <div style={{ fontSize: '0.74rem', color: 'var(--color-textSecondary)', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                            Recommendation Commission
                          </div>
                          <div style={{ fontSize: '0.82rem', fontWeight: 500 }}>
                            {property.commissionNote}
                          </div>
                        </div>
                        <div style={{ fontWeight: 700, fontSize: '1.02rem', color: property.estimatedCommissionInr > 0 ? 'var(--color-success)' : 'var(--color-textSecondary)' }}>
                          {property.estimatedCommissionInr > 0 ? formatInr(property.estimatedCommissionInr) : 'Open Data'}
                        </div>
                      </div>

                      <div style={{ marginTop: 'auto', display: 'flex', gap: '0.5rem' }}>
                        <button
                          onClick={() => openRecommendModal(property)}
                          className="btn btn-primary"
                          style={{ flex: 1, padding: '0.65rem 0.9rem', fontSize: '0.88rem' }}
                        >
                          <Handshake size={16} />
                          {property.estimatedCommissionInr > 0 ? 'Recommend & Earn' : 'Refer / Inquire'}
                        </button>
                        {property.coordinates && (
                          <a
                            href={`https://www.openstreetmap.org/?mlat=${property.coordinates.lat}&mlon=${property.coordinates.lng}#map=15/${property.coordinates.lat}/${property.coordinates.lng}`}
                            target="_blank"
                            rel="noreferrer"
                            className="btn btn-outline"
                            style={{ padding: '0.65rem 0.8rem', fontSize: '0.85rem' }}
                            title="View coordinates on OpenStreetMap"
                          >
                            <ExternalLink size={15} />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: FREE APIS & COMMISSION DIRECTORY */}
        {activeTab === 'partners' && (
          <div>
            <div style={{
              background: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--border-radius)',
              padding: '1.25rem',
              marginBottom: '1.75rem',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '1rem'
            }}>
              <div>
                <h2 style={{ fontSize: '1.25rem', marginBottom: '0.25rem' }}>Free APIs & Jaipur Aggregator Connectors</h2>
                <p style={{ color: 'var(--color-textSecondary)', fontSize: '0.9rem' }}>
                  Zero-cost public APIs (Overpass & Nominatim) paired with free-tier Indian real estate aggregator & channel partner feeds.
                </p>
              </div>
              <button onClick={handleTestFreeApis} disabled={testingApis} className="btn btn-primary">
                <RefreshCw size={16} /> {testingApis ? 'Testing Free APIs...' : 'Run Live Free API Check'}
              </button>
            </div>

            {apiTestResults && (
              <div style={{
                background: 'var(--color-surface)',
                border: '1px solid var(--color-secondary)',
                borderRadius: 'var(--border-radius)',
                padding: '1rem 1.25rem',
                marginBottom: '1.75rem'
              }}>
                <div style={{ fontWeight: 600, marginBottom: '0.65rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <ShieldCheck size={18} style={{ color: 'var(--color-success)' }} /> Free API Diagnostics ({new Date(apiTestResults.testedAt).toLocaleTimeString()})
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '0.75rem' }}>
                  {apiTestResults.results.map(r => (
                    <div key={r.id} style={{
                      background: 'var(--color-background)',
                      border: '1px solid var(--color-border)',
                      borderRadius: 'var(--border-radius)',
                      padding: '0.75rem 1rem',
                      fontSize: '0.86rem'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600, marginBottom: '0.25rem' }}>
                        <span>{r.name}</span>
                        <span style={{ color: r.status === 'online' ? 'var(--color-success)' : 'var(--color-warning)' }}>
                          {r.status} ({r.latencyMs}ms)
                        </span>
                      </div>
                      <div style={{ color: 'var(--color-textSecondary)', fontSize: '0.8rem' }}>{r.note}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-2">
              {partners.map(partner => (
                <div key={partner.id} className="card" style={{ padding: '1.4rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
                    <div>
                      <span className="badge" style={{
                        background: partner.apiType === 'free-open-api' ? 'var(--color-success)' : 'var(--color-secondary)',
                        color: 'white',
                        marginBottom: '0.5rem'
                      }}>
                        {API_TYPE_LABELS[partner.apiType] || partner.category}
                      </span>
                      <h3 style={{ fontSize: '1.15rem' }}>{partner.name}</h3>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '0.75rem', color: 'var(--color-textSecondary)' }}>Jaipur Listings</div>
                      <div style={{ fontWeight: 700, fontSize: '1.15rem', color: 'var(--color-secondary)' }}>{partner.jaipurListingCount}</div>
                    </div>
                  </div>

                  <p style={{ color: 'var(--color-textSecondary)', fontSize: '0.9rem', lineHeight: 1.55 }}>
                    {partner.description}
                  </p>

                  <div style={{
                    background: 'var(--color-background)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--border-radius)',
                    padding: '0.75rem 0.9rem',
                    fontSize: '0.84rem',
                    display: 'grid',
                    gap: '0.4rem'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                      <span style={{ color: 'var(--color-textSecondary)' }}>API Cost:</span>
                      <strong>{partner.apiCost}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                      <span style={{ color: 'var(--color-textSecondary)' }}>Commission:</span>
                      <strong style={{ color: partner.commissionRatePercent > 0 || partner.commissionFixedInr > 0 ? 'var(--color-success)' : 'var(--color-text)' }}>
                        {partner.commissionLabel}
                      </strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                      <span style={{ color: 'var(--color-textSecondary)' }}>Payout Cycle:</span>
                      <span>{partner.payoutCycle}</span>
                    </div>
                  </div>

                  <div style={{ fontSize: '0.78rem', color: 'var(--color-textSecondary)' }}>
                    <strong>Endpoint:</strong>{' '}
                    <code style={{
                      background: 'var(--color-background)',
                      padding: '0.15rem 0.4rem',
                      borderRadius: '4px',
                      border: '1px solid var(--color-border)',
                      wordBreak: 'break-all'
                    }}>
                      {partner.apiEndpoint}
                    </code>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                    {partner.jaipurCoverage.map(area => (
                      <span key={area} style={{
                        fontSize: '0.75rem',
                        padding: '0.2rem 0.55rem',
                        borderRadius: '999px',
                        background: 'var(--color-background)',
                        border: '1px solid var(--color-border)',
                        color: 'var(--color-textSecondary)'
                      }}>
                        {area}
                      </span>
                    ))}
                  </div>

                  <div style={{ marginTop: 'auto', display: 'flex', gap: '0.6rem', paddingTop: '0.4rem' }}>
                    <button
                      onClick={() => {
                        handleFilterChange('partnerId', partner.id)
                        setActiveTab('properties')
                      }}
                      className="btn btn-primary"
                      style={{ flex: 1, padding: '0.6rem 0.9rem', fontSize: '0.86rem' }}
                    >
                      View Jaipur Properties
                    </button>
                    <a
                      href={partner.docsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-outline"
                      style={{ padding: '0.6rem 0.85rem', fontSize: '0.86rem' }}
                    >
                      Docs <ExternalLink size={14} />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: COMMISSION CALCULATOR & REFERRAL TRACKER */}
        {activeTab === 'commissions' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.75rem', alignItems: 'start' }}>
            {/* Calculator */}
            <div className="card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
                <Calculator size={20} style={{ color: 'var(--color-secondary)' }} />
                <h2 style={{ fontSize: '1.25rem' }}>Recommendation Commission Calculator</h2>
              </div>
              <p style={{ color: 'var(--color-textSecondary)', fontSize: '0.88rem', marginBottom: '1.25rem' }}>
                Estimate your Jaipur referral payout before recommending a buyer or tenant.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, marginBottom: '0.35rem' }}>
                    Aggregator Partner
                  </label>
                  <select
                    value={calcPartnerId}
                    onChange={e => setCalcPartnerId(e.target.value)}
                    style={{ width: '100%', padding: '0.7rem', borderRadius: 'var(--border-radius)', border: '1px solid var(--color-border)', background: 'var(--color-background)', color: 'var(--color-text)' }}
                  >
                    {commissionPartners.map(p => (
                      <option key={p.id} value={p.id}>{p.name} ({p.commissionLabel})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, marginBottom: '0.35rem' }}>
                    Transaction Type
                  </label>
                  <select
                    value={calcDealType}
                    onChange={e => setCalcDealType(e.target.value)}
                    style={{ width: '100%', padding: '0.7rem', borderRadius: 'var(--border-radius)', border: '1px solid var(--color-border)', background: 'var(--color-background)', color: 'var(--color-text)' }}
                  >
                    <option value="sale">Property Sale / JDA Plot</option>
                    <option value="rent">Rental Lead / Tenant Conversion</option>
                  </select>
                </div>

                {calcDealType === 'sale' && (
                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 500, marginBottom: '0.35rem' }}>
                      Property Value (INR ₹)
                    </label>
                    <input
                      type="number"
                      min="100000"
                      step="100000"
                      value={calcAmount}
                      onChange={e => setCalcAmount(e.target.value)}
                      style={{ width: '100%', padding: '0.7rem', borderRadius: 'var(--border-radius)', border: '1px solid var(--color-border)', background: 'var(--color-background)', color: 'var(--color-text)' }}
                    />
                    <div style={{ fontSize: '0.78rem', color: 'var(--color-textSecondary)', marginTop: '0.3rem' }}>
                      Formatted: {formatPropertyPrice(calcAmount, 'sale')}
                    </div>
                  </div>
                )}

                <div style={{
                  background: 'var(--color-background)',
                  border: '1px solid var(--color-secondary)',
                  borderRadius: 'var(--border-radius)',
                  padding: '1rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-textSecondary)' }}>Estimated Payout</div>
                    <div style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--color-success)' }}>
                      {formatInr(calculatedPayout)}
                    </div>
                  </div>
                  <IndianRupee size={28} style={{ color: 'var(--color-success)', opacity: 0.7 }} />
                </div>
              </div>
            </div>

            {/* Recommendations Log */}
            <div className="card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div>
                  <h2 style={{ fontSize: '1.25rem' }}>Submitted Recommendations</h2>
                  <p style={{ color: 'var(--color-textSecondary)', fontSize: '0.88rem' }}>
                    Tracked referrals & projected commissions
                  </p>
                </div>
                <span className="badge badge-sale">{recommendations.length} Total</span>
              </div>

              {recommendations.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--color-textSecondary)', background: 'var(--color-background)', borderRadius: 'var(--border-radius)' }}>
                  No referrals submitted yet. Click <strong>Recommend & Earn</strong> on any Jaipur listing to log a client referral.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  {recommendations.map(rec => (
                    <div key={rec.id} style={{
                      background: 'var(--color-background)',
                      border: '1px solid var(--color-border)',
                      borderRadius: 'var(--border-radius)',
                      padding: '0.9rem 1rem'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                        <span style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--color-secondary)' }}>
                          #{rec.trackingCode}
                        </span>
                        <span className="badge" style={{ background: 'var(--color-success)', color: 'white' }}>
                          {formatInr(rec.estimatedCommissionInr)}
                        </span>
                      </div>
                      <div style={{ fontWeight: 600, marginBottom: '0.2rem' }}>{rec.propertyTitle}</div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--color-textSecondary)' }}>
                        Partner: {rec.partnerName} • Locality: {rec.locality}, Jaipur
                      </div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--color-textSecondary)', marginTop: '0.25rem' }}>
                        Client: <strong>{rec.clientName}</strong> ({rec.clientPhone}) • Status: {rec.status}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Recommend & Earn Modal */}
      {selectedProperty && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(15, 23, 42, 0.65)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1rem'
        }}>
          <div className="card" style={{
            width: '100%',
            maxWidth: '540px',
            maxHeight: '90vh',
            overflowY: 'auto',
            padding: '1.5rem',
            background: 'var(--color-background)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h2 style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Handshake size={20} style={{ color: 'var(--color-secondary)' }} />
                Recommend & Earn Commission
              </h2>
              <button onClick={closeRecommendModal} style={{ background: 'none', color: 'var(--color-textSecondary)' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{
              background: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--border-radius)',
              padding: '0.9rem 1rem',
              marginBottom: '1.2rem'
            }}>
              <div style={{ fontWeight: 600, marginBottom: '0.2rem' }}>{selectedProperty.title}</div>
              <div style={{ fontSize: '0.84rem', color: 'var(--color-textSecondary)', marginBottom: '0.45rem' }}>
                {selectedProperty.location} • {selectedProperty.partnerFullName} • {formatPropertyPrice(selectedProperty.price, selectedProperty.type)}
              </div>
              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--color-success)' }}>
                Est. Recommendation Commission: {selectedProperty.estimatedCommissionInr > 0 ? formatInr(selectedProperty.estimatedCommissionInr) : 'Open Data Lead'} ({selectedProperty.commissionNote})
              </div>
            </div>

            {submittedRecord ? (
              <div style={{ textAlign: 'center', padding: '1.5rem 0.5rem' }}>
                <CheckCircle2 size={44} style={{ color: 'var(--color-success)', margin: '0 auto 0.75rem' }} />
                <h3 style={{ marginBottom: '0.4rem' }}>Recommendation Logged!</h3>
                <p style={{ color: 'var(--color-textSecondary)', fontSize: '0.92rem', marginBottom: '1rem' }}>
                  Tracking ID: <strong>{submittedRecord.trackingCode}</strong>
                  <br />
                  Projected Commission: <strong>{formatInr(submittedRecord.estimatedCommissionInr)}</strong>
                </p>
                <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'center' }}>
                  <button
                    onClick={() => {
                      closeRecommendModal()
                      setActiveTab('commissions')
                    }}
                    className="btn btn-primary"
                  >
                    View in Referral Tracker
                  </button>
                  <button onClick={closeRecommendModal} className="btn btn-outline">Close</button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleRecommendSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                {submitError && (
                  <div style={{ color: 'var(--color-error)', fontSize: '0.86rem', fontWeight: 500 }}>{submitError}</div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <input
                    required
                    placeholder="Your Name *"
                    value={form.referrerName}
                    onChange={e => setForm({ ...form, referrerName: e.target.value })}
                    style={{ padding: '0.7rem', borderRadius: 'var(--border-radius)', border: '1px solid var(--color-border)', background: 'var(--color-surface)', color: 'var(--color-text)' }}
                  />
                  <input
                    required
                    type="email"
                    placeholder="Your Email *"
                    value={form.referrerEmail}
                    onChange={e => setForm({ ...form, referrerEmail: e.target.value })}
                    style={{ padding: '0.7rem', borderRadius: 'var(--border-radius)', border: '1px solid var(--color-border)', background: 'var(--color-surface)', color: 'var(--color-text)' }}
                  />
                </div>

                <input
                  placeholder="Your Phone / UPI Contact"
                  value={form.referrerPhone}
                  onChange={e => setForm({ ...form, referrerPhone: e.target.value })}
                  style={{ padding: '0.7rem', borderRadius: 'var(--border-radius)', border: '1px solid var(--color-border)', background: 'var(--color-surface)', color: 'var(--color-text)' }}
                />

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <input
                    required
                    placeholder="Buyer / Tenant Name *"
                    value={form.clientName}
                    onChange={e => setForm({ ...form, clientName: e.target.value })}
                    style={{ padding: '0.7rem', borderRadius: 'var(--border-radius)', border: '1px solid var(--color-border)', background: 'var(--color-surface)', color: 'var(--color-text)' }}
                  />
                  <input
                    required
                    placeholder="Buyer / Tenant Phone *"
                    value={form.clientPhone}
                    onChange={e => setForm({ ...form, clientPhone: e.target.value })}
                    style={{ padding: '0.7rem', borderRadius: 'var(--border-radius)', border: '1px solid var(--color-border)', background: 'var(--color-surface)', color: 'var(--color-text)' }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <input
                    type="email"
                    placeholder="Buyer Email (optional)"
                    value={form.clientEmail}
                    onChange={e => setForm({ ...form, clientEmail: e.target.value })}
                    style={{ padding: '0.7rem', borderRadius: 'var(--border-radius)', border: '1px solid var(--color-border)', background: 'var(--color-surface)', color: 'var(--color-text)' }}
                  />
                  <input
                    type="date"
                    value={form.visitDate}
                    onChange={e => setForm({ ...form, visitDate: e.target.value })}
                    style={{ padding: '0.7rem', borderRadius: 'var(--border-radius)', border: '1px solid var(--color-border)', background: 'var(--color-surface)', color: 'var(--color-text)' }}
                  />
                </div>

                <textarea
                  rows={2}
                  placeholder="Notes (preferred time, budget flexibility, unit preference)..."
                  value={form.notes}
                  onChange={e => setForm({ ...form, notes: e.target.value })}
                  style={{ padding: '0.7rem', borderRadius: 'var(--border-radius)', border: '1px solid var(--color-border)', background: 'var(--color-surface)', color: 'var(--color-text)', resize: 'vertical' }}
                />

                <button type="submit" disabled={submitting} className="btn btn-primary" style={{ marginTop: '0.25rem' }}>
                  <Send size={16} /> {submitting ? 'Submitting Referral...' : 'Submit Recommendation'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
