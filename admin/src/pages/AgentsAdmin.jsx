import { useState, useEffect } from 'react'
import axios from 'axios'
import { Plus, Pencil, Trash2, X } from 'lucide-react'

const empty = { name: '', email: '', phone: '', avatar: '', bio: '' }

export default function AgentsAdmin() {
  const [agents, setAgents] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(empty)

  const fetch = () => axios.get('/api/agents').then(res => setAgents(res.data))
  useEffect(() => { fetch() }, [])

  const openCreate = () => { setEditing(null); setForm(empty); setShowModal(true) }
  const openEdit = (a) => { setEditing(a); setForm(a); setShowModal(true) }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (editing) await axios.put(`/api/agents/${editing.id}`, form)
    else await axios.post('/api/agents', form)
    setShowModal(false)
    fetch()
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this agent?')) return
    await axios.delete(`/api/agents/${id}`)
    fetch()
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.5rem' }}>Agents</h1>
        <button className="btn btn-primary" onClick={openCreate}><Plus size={16} /> Add Agent</button>
      </div>
      <div className="card table-wrap">
        <table>
          <thead>
            <tr><th>Name</th><th>Email</th><th>Phone</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {agents.map(a => (
              <tr key={a.id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <img src={a.avatar || 'https://i.pravatar.cc/40'} alt="" style={{ width: 32, height: 32, borderRadius: '50%' }} />
                    {a.name}
                  </div>
                </td>
                <td>{a.email}</td>
                <td>{a.phone}</td>
                <td>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <button className="btn btn-outline btn-sm" onClick={() => openEdit(a)}><Pencil size={14} /></button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(a.id)}><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ fontSize: '1.15rem' }}>{editing ? 'Edit Agent' : 'Add Agent'}</h2>
              <button onClick={() => setShowModal(false)} style={{ background: 'none' }}><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group"><label>Name</label><input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
                <div className="form-group"><label>Email</label><input required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></div>
                <div className="form-group"><label>Phone</label><input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></div>
                <div className="form-group"><label>Avatar URL</label><input value={form.avatar} onChange={e => setForm({ ...form, avatar: e.target.value })} /></div>
                <div className="form-group"><label>Bio</label><textarea rows={3} value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} /></div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editing ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
