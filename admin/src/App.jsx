import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Login from './pages/Login'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import PropertiesAdmin from './pages/PropertiesAdmin'
import AgentsAdmin from './pages/AgentsAdmin'
import ThemesAdmin from './pages/ThemesAdmin'
import SettingsAdmin from './pages/SettingsAdmin'

function PrivateRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>Loading...</div>
  return user ? children : <Navigate to="/login" />
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="properties" element={<PropertiesAdmin />} />
        <Route path="agents" element={<AgentsAdmin />} />
        <Route path="themes" element={<ThemesAdmin />} />
        <Route path="settings" element={<SettingsAdmin />} />
      </Route>
    </Routes>
  )
}
