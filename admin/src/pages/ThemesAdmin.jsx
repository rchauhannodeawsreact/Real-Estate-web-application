import { useState, useEffect } from 'react'
import axios from 'axios'
import { Check, Pencil, Plus, Trash2, X, Palette } from 'lucide-react'

export default function ThemesAdmin() {
  const [themes, setThemes] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(null)
  const [activating, setActivating] = useState(null)

  const fetch = async () => {
    const res = await axios.get('/api/themes')
    setThemes(res.data)
    setLoading(false)
  }
  useEffect(() => { fetch() }, [])

  const activateTheme = async (id) => {
    setActivating(id)
    try {
      await axios.post(`/api/themes/${id}/activate`)
      await fetch()
    } finally {
      setActivating(null)
    }
  }

  const openEdit = (theme) => {
    setEditing(theme)
    setForm(JSON.parse(JSON.stringify(theme)))
    setShowModal(true)
  }

  const openCreate = () => {
    setEditing(null)
    setForm({
      name: '',
      description: '',
      colors: {
        primary: '#0f172a', secondary: '#3b82f6', accent: '#06b6d4',
        background: '#ffffff', surface: '#f8fafc', text: '#0f172a',
        textSecondary: '#64748b', success: '#10b981', warning: '#f59e0b',
        error: '#ef4444', border: '#e2e8f0'
      },
      fonts: { heading: 'Inter, system-ui, sans-serif', body: 'Inter, system-ui, sans-serif' },
      layout: { borderRadius: '8px', headerStyle: 'solid', cardStyle: 'elevated', buttonStyle: 'rounded' },
      preview: ''
    })
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (editing) {
      await axios.put(`/api/themes/${editing.id}`, form)
    } else {
      await axios.post('/api/themes', form)
    }
    setShowModal(false)
    fetch()
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this theme?')) return
    try {
      await axios.delete(`/api/themes/${id}`)
      fetch()
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to delete')
    }
  }

  const updateColor = (key, value) => {
    setForm(prev => ({ ...prev, colors: { ...prev.colors, [key]: value } }))
  }

  if (loading) return <div>Loading themes...</div>

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
        <h1 style={{ fontSize: '1.5rem' }}>Theme Templates</h1>
        <button className="btn btn-primary" onClick={openCreate}><Plus size={16} /> Create Theme</button>
      </div>
      <p style={{ color: '#64748b', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
        Manage website themes. Activate a theme to apply it site-wide. Changes appear on the public site within 30 seconds.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.25rem' }}>
        {themes.map(theme => (
          <div key={theme.id} className={`theme-card ${theme.isActive ? 'active' : ''}`}>
            <div
              className="theme-preview"
              style={{
                background: `linear-gradient(135deg, ${theme.colors.primary}, ${theme.colors.secondary})`,
              }}
            >
              <div style={{
                background: theme.colors.surface,
                borderRadius: theme.layout.borderRadius,
                padding: '0.5rem 0.75rem',
                fontSize: '0.75rem',
                color: theme.colors.text,
                boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                fontFamily: theme.fonts.heading
              }}>
                {theme.name}
              </div>
            </div>
            <div className="theme-info">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h3 style={{ fontSize: '1rem', marginBottom: '0.25rem' }}>
                    {theme.name}
                    {theme.isActive && <span className="badge badge-green" style={{ marginLeft: '0.5rem' }}>Active</span>}
                  </h3>
                  <p style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: '0.5rem' }}>{theme.description}</p>
                </div>
              </div>
              <div className="theme-colors">
                {['primary', 'secondary', 'accent', 'background', 'surface'].map(k => (
                  <div key={k} className="theme-color-dot" style={{ background: theme.colors[k] }} title={k} />
                ))}
              </div>
              <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.85rem' }}>
                {!theme.isActive && (
                  <button
                    className="btn btn-success btn-sm"
                    onClick={() => activateTheme(theme.id)}
                    disabled={activating === theme.id}
                  >
                    <Check size={14} /> {activating === theme.id ? 'Activating...' : 'Activate'}
                  </button>
                )}
                <button className="btn btn-outline btn-sm" onClick={() => openEdit(theme)}>
                  <Pencil size={14} /> Edit
                </button>
                {!theme.isActive && (
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(theme.id)}>
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && form && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" style={{ maxWidth: 640 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ fontSize: '1.15rem' }}>{editing ? 'Edit Theme' : 'Create Theme'}</h2>
              <button onClick={() => setShowModal(false)} style={{ background: 'none' }}><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Theme Name</label>
                  <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
                </div>

                <h4 style={{ margin: '1rem 0 0.75rem', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Palette size={16} /> Colors
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.75rem' }}>
                  {Object.entries(form.colors).map(([key, value]) => (
                    <div key={key} className="form-group" style={{ marginBottom: 0 }}>
                      <label style={{ textTransform: 'capitalize', fontSize: '0.8rem' }}>{key}</label>
                      <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                        <input
                          type="color"
                          value={value}
                          onChange={e => updateColor(key, e.target.value)}
                          style={{ width: 36, height: 32, padding: 2, border: '1px solid #e2e8f0', borderRadius: 6, cursor: 'pointer' }}
                        />
                        <input
                          value={value}
                          onChange={e => updateColor(key, e.target.value)}
                          style={{ flex: 1, padding: '0.4rem 0.5rem', fontSize: '0.8rem' }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <h4 style={{ margin: '1.25rem 0 0.75rem', fontSize: '0.95rem' }}>Fonts</h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label>Heading Font</label>
                    <select value={form.fonts.heading} onChange={e => setForm({ ...form, fonts: { ...form.fonts, heading: e.target.value } })}>
                      <option value="Inter, system-ui, sans-serif">Inter</option>
                      <option value="Playfair Display, Georgia, serif">Playfair Display</option>
                      <option value="Montserrat, system-ui, sans-serif">Montserrat</option>
                      <option value="Poppins, system-ui, sans-serif">Poppins</option>
                      <option value="Cormorant Garamond, Georgia, serif">Cormorant Garamond</option>
                      <option value="Lato, system-ui, sans-serif">Lato</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Body Font</label>
                    <select value={form.fonts.body} onChange={e => setForm({ ...form, fonts: { ...form.fonts, body: e.target.value } })}>
                      <option value="Inter, system-ui, sans-serif">Inter</option>
                      <option value="Open Sans, system-ui, sans-serif">Open Sans</option>
                      <option value="Roboto, system-ui, sans-serif">Roboto</option>
                      <option value="Lato, system-ui, sans-serif">Lato</option>
                      <option value="Source Sans Pro, system-ui, sans-serif">Source Sans Pro</option>
                    </select>
                  </div>
                </div>

                <h4 style={{ margin: '1.25rem 0 0.75rem', fontSize: '0.95rem' }}>Layout</h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                  <div className="form-group">
                    <label>Border Radius</label>
                    <select value={form.layout.borderRadius} onChange={e => setForm({ ...form, layout: { ...form.layout, borderRadius: e.target.value } })}>
                      <option value="4px">Sharp (4px)</option>
                      <option value="6px">Subtle (6px)</option>
                      <option value="8px">Rounded (8px)</option>
                      <option value="12px">Soft (12px)</option>
                      <option value="16px">Pill-ish (16px)</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Header Style</label>
                    <select value={form.layout.headerStyle} onChange={e => setForm({ ...form, layout: { ...form.layout, headerStyle: e.target.value } })}>
                      <option value="solid">Solid</option>
                      <option value="gradient">Gradient</option>
                      <option value="transparent">Transparent</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Card Style</label>
                    <select value={form.layout.cardStyle} onChange={e => setForm({ ...form, layout: { ...form.layout, cardStyle: e.target.value } })}>
                      <option value="elevated">Elevated</option>
                      <option value="bordered">Bordered</option>
                      <option value="soft">Soft</option>
                      <option value="classic">Classic</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Button Style</label>
                    <select value={form.layout.buttonStyle} onChange={e => setForm({ ...form, layout: { ...form.layout, buttonStyle: e.target.value } })}>
                      <option value="rounded">Rounded</option>
                      <option value="sharp">Sharp</option>
                      <option value="pill">Pill</option>
                      <option value="classic">Classic</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editing ? 'Save Changes' : 'Create Theme'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
