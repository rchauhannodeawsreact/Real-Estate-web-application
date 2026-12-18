import React, { createContext, useContext, useState, useEffect } from 'react'
import axios from 'axios'

const ThemeContext = createContext()

export const useTheme = () => useContext(ThemeContext)

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(null)
  const [settings, setSettings] = useState(null)
  const [loading, setLoading] = useState(true)

  const applyTheme = (themeData) => {
    if (!themeData) return
    const root = document.documentElement
    const { colors, fonts, layout } = themeData

    // Apply CSS variables
    Object.entries(colors).forEach(([key, value]) => {
      root.style.setProperty(`--color-${key}`, value)
    })
    root.style.setProperty('--font-heading', fonts.heading)
    root.style.setProperty('--font-body', fonts.body)
    root.style.setProperty('--border-radius', layout.borderRadius)
    root.style.setProperty('--header-style', layout.headerStyle)
    root.style.setProperty('--card-style', layout.cardStyle)
    root.style.setProperty('--button-style', layout.buttonStyle)

    if (colors?.primary) {
      const themeMeta = document.querySelector('meta[name="theme-color"]')
      if (themeMeta) themeMeta.setAttribute('content', colors.primary)
    }

    setTheme(themeData)
  }

  const fetchThemeAndSettings = async () => {
    try {
      const [themeRes, settingsRes] = await Promise.all([
        axios.get('/api/themes/active'),
        axios.get('/api/settings')
      ])
      applyTheme(themeRes.data)
      setSettings(settingsRes.data)
    } catch (err) {
      console.error('Failed to load theme:', err)
      // Fallback theme
      applyTheme({
        id: 'fallback',
        name: 'Modern Minimal',
        colors: {
          primary: '#0f172a', secondary: '#3b82f6', accent: '#06b6d4',
          background: '#ffffff', surface: '#f8fafc', text: '#0f172a',
          textSecondary: '#64748b', success: '#10b981', warning: '#f59e0b',
          error: '#ef4444', border: '#e2e8f0'
        },
        fonts: { heading: 'Inter, system-ui, sans-serif', body: 'Inter, system-ui, sans-serif' },
        layout: { borderRadius: '8px', headerStyle: 'solid', cardStyle: 'elevated', buttonStyle: 'rounded' }
      })
      setSettings({
        siteName: 'EstateHub',
        tagline: 'Find Your Dream Property',
        heroTitle: 'Discover Your Perfect Home',
        heroSubtitle: 'Browse thousands of properties for sale and rent'
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchThemeAndSettings()
    // Poll for theme changes every 30s (for live theme updates from admin)
    const interval = setInterval(fetchThemeAndSettings, 30000)
    return () => clearInterval(interval)
  }, [])

  return (
    <ThemeContext.Provider value={{ theme, settings, loading, refreshTheme: fetchThemeAndSettings }}>
      {children}
    </ThemeContext.Provider>
  )
}
