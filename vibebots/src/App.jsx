import React, { useState, useEffect } from 'react'
import { useApp } from './context/AppContext.jsx'
import Header from './components/Layout/Header.jsx'
import IDEWorkspace from './components/IDE/IDEWorkspace.jsx'
import DevicePage from './components/Device/DevicePage.jsx'
import CommunityPage from './components/Community/CommunityPage.jsx'
import FeedbackPage from './components/Feedback/FeedbackPage.jsx'
import AuthModal from './components/Auth/AuthModal.jsx'

// Root application: header + view router (IDE / Device / Community / Feedback)
// + auth modal triggered via window.__vbShowAuth.
export default function App() {
  const { view } = useApp()
  const [authMode, setAuthMode] = useState(null) // null | 'login' | 'register'

  // Expose a global trigger so the Header can open the auth modal.
  useEffect(() => {
    window.__vbShowAuth = (mode) => setAuthMode(mode)
    return () => { delete window.__vbShowAuth }
  }, [])

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Header />

      <main style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {view === 'ide' && <IDEWorkspace />}
        {view === 'device' && <DevicePage />}
        {view === 'community' && <CommunityPage />}
        {view === 'feedback' && <FeedbackPage />}
      </main>

      {authMode && (
        <AuthModal
          mode={authMode}
          onClose={(next) => setAuthMode(next || null)}
        />
      )}
    </div>
  )
}
