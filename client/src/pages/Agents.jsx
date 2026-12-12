import { useState, useEffect } from 'react'
import axios from 'axios'
import { Mail, Phone } from 'lucide-react'

export default function Agents() {
  const [agents, setAgents] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    axios.get('/api/agents').then(res => { setAgents(res.data); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  if (loading) return <div className="loading"><div className="spinner" /></div>

  return (
    <div style={{ padding: '2rem 0' }}>
      <div className="container">
        <h1 style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>Our Agents</h1>
        <p style={{ color: 'var(--color-textSecondary)', marginBottom: '2rem' }}>Meet our experienced real estate professionals</p>
        <div className="grid grid-3">
          {agents.map(agent => (
            <div key={agent.id} className="card" style={{ padding: '1.5rem', textAlign: 'center' }}>
              <img src={agent.avatar} alt={agent.name} style={{ width: '100px', height: '100px', borderRadius: '50%', objectFit: 'cover', margin: '0 auto 1rem' }} />
              <h3 style={{ marginBottom: '0.4rem' }}>{agent.name}</h3>
              <p style={{ color: 'var(--color-textSecondary)', fontSize: '0.9rem', marginBottom: '1rem', lineHeight: 1.5 }}>{agent.bio}</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.9rem' }}>
                <a href={`tel:${agent.phone}`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', color: 'var(--color-secondary)' }}>
                  <Phone size={14} /> {agent.phone}
                </a>
                <a href={`mailto:${agent.email}`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', color: 'var(--color-secondary)' }}>
                  <Mail size={14} /> {agent.email}
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
