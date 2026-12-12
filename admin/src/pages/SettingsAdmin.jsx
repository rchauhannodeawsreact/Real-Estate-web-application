import { useState, useEffect } from 'react'
import axios from 'axios'
import { Save } from 'lucide-react'

export default function SettingsAdmin() {
  const [settings, setSettings] = useState(null)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    axios.get('/api/settings').then(res => setSettings(res.data))
  }, [])

  const handleSave = async (e) => {
    e.preventDefault()
    await axios.put('/api/settings', settings)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  if (!settings) return <div>Loading...</div>

  return (
    <div>
      <h1 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>Site Settings</h1>
      <form onSubmit={handleSave}>
        <div className="card" style={{ padding: '1.5rem', maxWidth: 640 }}>
          <div className="form-group">
            <label>Site Name</label>
            <input value={settings.siteName || ''} onChange={e => setSettings({ ...settings, siteName: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Tagline</label>
            <input value={settings.tagline || ''} onChange={e => setSettings({ ...settings, tagline: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Hero Title</label>
            <input value={settings.heroTitle || ''} onChange={e => setSettings({ ...settings, heroTitle: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Hero Subtitle</label>
            <input value={settings.heroSubtitle || ''} onChange={e => setSettings({ ...settings, heroSubtitle: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Contact Email</label>
            <input type="email" value={settings.contactEmail || ''} onChange={e => setSettings({ ...settings, contactEmail: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Contact Phone</label>
            <input value={settings.contactPhone || ''} onChange={e => setSettings({ ...settings, contactPhone: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Address</label>
            <input value={settings.address || ''} onChange={e => setSettings({ ...settings, address: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Footer Text</label>
            <input value={settings.footerText || ''} onChange={e => setSettings({ ...settings, footerText: e.target.value })} />
          </div>
          <button type="submit" className="btn btn-primary">
            <Save size={16} /> {saved ? 'Saved!' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  )
}
