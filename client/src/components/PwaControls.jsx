import { useEffect, useState } from 'react'
import { Download, WifiOff, X } from 'lucide-react'

const DISMISS_KEY = 'estatehub-pwa-install-dismissed'

export default function PwaControls() {
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  )
  const [installPrompt, setInstallPrompt] = useState(null)
  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem(DISMISS_KEY) === '1'
    } catch {
      return false
    }
  })

  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)
    const handleBeforeInstall = (e) => {
      e.preventDefault()
      setInstallPrompt(e)
    }
    const handleAppInstalled = () => {
      setInstallPrompt(null)
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    window.addEventListener('beforeinstallprompt', handleBeforeInstall)
    window.addEventListener('appinstalled', handleAppInstalled)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall)
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [])

  const handleInstall = async () => {
    if (!installPrompt) return
    await installPrompt.prompt()
    const { outcome } = await installPrompt.userChoice
    if (outcome === 'accepted') {
      setInstallPrompt(null)
    }
  }

  const handleDismiss = () => {
    setDismissed(true)
    try {
      sessionStorage.setItem(DISMISS_KEY, '1')
    } catch {
      // ignore storage errors
    }
  }

  return (
    <>
      {!isOnline && (
        <div
          role="status"
          style={{
            background: '#f59e0b',
            color: '#0f172a',
            padding: '0.5rem 1rem',
            fontSize: '0.875rem',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem',
          }}
        >
          <WifiOff size={16} />
          You are offline. Viewing cached pages and listings.
        </div>
      )}

      {installPrompt && !dismissed && (
        <div
          style={{
            position: 'fixed',
            bottom: '1.25rem',
            right: '1.25rem',
            zIndex: 999,
            background: 'var(--color-primary, #0f172a)',
            color: '#ffffff',
            borderRadius: '12px',
            padding: '0.9rem 1rem',
            boxShadow: '0 12px 30px rgba(0,0,0,0.22)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            maxWidth: '340px',
          }}
        >
          <div style={{ flex: 1, fontSize: '0.875rem', lineHeight: 1.4 }}>
            <div style={{ fontWeight: 600 }}>Install EstateHub App</div>
            <div style={{ opacity: 0.8, fontSize: '0.8rem' }}>
              Quick access &amp; offline property browsing
            </div>
          </div>
          <button
            type="button"
            onClick={handleInstall}
            style={{
              background: 'var(--color-secondary, #3b82f6)',
              color: '#ffffff',
              padding: '0.45rem 0.75rem',
              borderRadius: '8px',
              fontWeight: 600,
              fontSize: '0.8rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
            }}
          >
            <Download size={14} />
            Install
          </button>
          <button
            type="button"
            aria-label="Dismiss install prompt"
            onClick={handleDismiss}
            style={{
              background: 'transparent',
              color: 'rgba(255,255,255,0.7)',
              padding: '0.25rem',
              display: 'inline-flex',
            }}
          >
            <X size={16} />
          </button>
        </div>
      )}
    </>
  )
}
