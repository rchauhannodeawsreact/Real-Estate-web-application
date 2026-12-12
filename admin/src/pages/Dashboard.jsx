import { useState, useEffect } from 'react'
import axios from 'axios'
import { Building2, Home, Key, Star, Users, Palette } from 'lucide-react'

export default function Dashboard() {
  const [stats, setStats] = useState(null)

  useEffect(() => {
    axios.get('/api/dashboard/stats').then(res => setStats(res.data)).catch(console.error)
  }, [])

  if (!stats) return <div>Loading...</div>

  const cards = [
    { label: 'Total Properties', value: stats.totalProperties, icon: Building2, color: '#3b82f6', bg: '#dbeafe' },
    { label: 'For Sale', value: stats.forSale, icon: Home, color: '#8b5cf6', bg: '#ede9fe' },
    { label: 'For Rent', value: stats.forRent, icon: Key, color: '#06b6d4', bg: '#cffafe' },
    { label: 'Featured', value: stats.featured, icon: Star, color: '#f59e0b', bg: '#fef3c7' },
    { label: 'Agents', value: stats.totalAgents, icon: Users, color: '#10b981', bg: '#d1fae5' },
    { label: 'Active Theme', value: stats.activeTheme, icon: Palette, color: '#ec4899', bg: '#fce7f3' },
  ]

  return (
    <div>
      <h1 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>Dashboard</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1rem' }}>
        {cards.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="card stat-card">
            <div className="stat-icon" style={{ background: bg }}>
              <Icon size={22} style={{ color }} />
            </div>
            <div>
              <div className="stat-value">{value}</div>
              <div className="stat-label">{label}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
