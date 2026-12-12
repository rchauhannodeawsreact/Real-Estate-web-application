import { useState } from 'react'
import { useTheme } from '../context/ThemeContext'
import axios from 'axios'
import { Mail, Phone, MapPin, Check } from 'lucide-react'

export default function Contact() {
  const { settings } = useTheme()
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' })
  const [sent, setSent] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await axios.post('/api/inquiries', form)
      setSent(true)
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div style={{ padding: '2rem 0' }}>
      <div className="container">
        <h1 style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>Contact Us</h1>
        <p style={{ color: 'var(--color-textSecondary)', marginBottom: '2rem' }}>We'd love to hear from you</p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
          <div>
            {sent ? (
              <div style={{ textAlign: 'center', padding: '3rem', background: 'var(--color-surface)', borderRadius: 'var(--border-radius)' }}>
                <Check size={40} style={{ color: 'var(--color-success)', marginBottom: '1rem' }} />
                <h3>Message Sent!</h3>
                <p style={{ color: 'var(--color-textSecondary)' }}>We'll get back to you as soon as possible.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <input required placeholder="Your Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                  style={{ padding: '0.85rem', border: '1px solid var(--color-border)', borderRadius: 'var(--border-radius)', background: 'var(--color-surface)', color: 'var(--color-text)' }} />
                <input required type="email" placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                  style={{ padding: '0.85rem', border: '1px solid var(--color-border)', borderRadius: 'var(--border-radius)', background: 'var(--color-surface)', color: 'var(--color-text)' }} />
                <input placeholder="Phone" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })}
                  style={{ padding: '0.85rem', border: '1px solid var(--color-border)', borderRadius: 'var(--border-radius)', background: 'var(--color-surface)', color: 'var(--color-text)' }} />
                <textarea required rows={5} placeholder="Your Message" value={form.message} onChange={e => setForm({ ...form, message: e.target.value })}
                  style={{ padding: '0.85rem', border: '1px solid var(--color-border)', borderRadius: 'var(--border-radius)', background: 'var(--color-surface)', color: 'var(--color-text)', resize: 'vertical' }} />
                <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>Send Message</button>
              </form>
            )}
          </div>

          <div style={{ background: 'var(--color-surface)', borderRadius: 'var(--border-radius)', padding: '2rem' }}>
            <h3 style={{ marginBottom: '1.5rem' }}>Get in Touch</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {settings?.contactEmail && (
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <Mail size={20} style={{ color: 'var(--color-secondary)', marginTop: 2 }} />
                  <div>
                    <div style={{ fontWeight: 600, marginBottom: '0.2rem' }}>Email</div>
                    <div style={{ color: 'var(--color-textSecondary)' }}>{settings.contactEmail}</div>
                  </div>
                </div>
              )}
              {settings?.contactPhone && (
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <Phone size={20} style={{ color: 'var(--color-secondary)', marginTop: 2 }} />
                  <div>
                    <div style={{ fontWeight: 600, marginBottom: '0.2rem' }}>Phone</div>
                    <div style={{ color: 'var(--color-textSecondary)' }}>{settings.contactPhone}</div>
                  </div>
                </div>
              )}
              {settings?.address && (
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <MapPin size={20} style={{ color: 'var(--color-secondary)', marginTop: 2 }} />
                  <div>
                    <div style={{ fontWeight: 600, marginBottom: '0.2rem' }}>Address</div>
                    <div style={{ color: 'var(--color-textSecondary)' }}>{settings.address}</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <style>{`@media (max-width: 768px) { .container > div[style*="grid-template-columns"] { grid-template-columns: 1fr !important; } }`}</style>
    </div>
  )
}
