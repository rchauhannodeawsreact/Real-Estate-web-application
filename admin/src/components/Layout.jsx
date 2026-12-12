import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { LayoutDashboard, Building2, Users, Palette, Settings, LogOut } from 'lucide-react'

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const links = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/properties', label: 'Properties', icon: Building2 },
    { to: '/agents', label: 'Agents', icon: Users },
    { to: '/themes', label: 'Themes', icon: Palette },
    { to: '/settings', label: 'Settings', icon: Settings },
  ]

  return (
    <div className="admin-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <Building2 size={24} /> EstateHub Admin
        </div>
        <nav className="sidebar-nav">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>
        <div style={{ padding: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ fontSize: '0.85rem', opacity: 0.7, marginBottom: '0.5rem' }}>{user?.name}</div>
          <button onClick={handleLogout} className="nav-item" style={{ width: '100%', background: 'none' }}>
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>
      <div className="main-content">
        <div className="topbar">
          <div style={{ fontWeight: 600 }}>Admin Panel</div>
          <div style={{ fontSize: '0.85rem', color: '#64748b' }}>{user?.email}</div>
        </div>
        <div className="content">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
