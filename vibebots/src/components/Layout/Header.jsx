import React from 'react'
import { useApp } from '../../context/AppContext.jsx'

// Top bar: logo, nav, user profile (points / level), login/logout.
export default function Header() {
  const { user, logout, view, setView } = useApp()

  return (
    <header style={styles.header}>
      <div style={styles.logo} onClick={() => setView('ide')}>
        <span style={styles.logoIcon}>🤖</span>
        <span style={styles.logoText}>Vibebots</span>
        <span className="vb-tag" style={{ marginLeft: 8, background: '#efeaff', color: 'var(--vb-primary)' }}>
          IDE
        </span>
      </div>

      <nav style={styles.nav}>
        {[
          { key: 'ide', label: '编程台' },
          { key: 'device', label: '我的机器人' },
          { key: 'community', label: '社区' },
          { key: 'feedback', label: '反馈' }
        ].map((item) => (
          <button
            key={item.key}
            onClick={() => setView(item.key)}
            style={{
              ...styles.navItem,
              color: view === item.key ? 'var(--vb-primary)' : 'var(--vb-text-2)',
              borderBottom: view === item.key ? '2px solid var(--vb-primary)' : '2px solid transparent'
            }}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <div style={styles.right}>
        {user ? (
          <>
            <div style={styles.userChip}>
              <span style={{ fontSize: 18 }}>⭐</span>
              <span style={styles.points}>{user.points}</span>
              <span className="vb-tag" style={{ background: '#fff3e0', color: '#e67700' }}>
                Lv.{user.level}
              </span>
            </div>
            <div style={styles.avatar} title={user.username}>
              {user.username.slice(0, 1).toUpperCase()}
            </div>
            <button className="vb-btn ghost" onClick={logout} style={{ padding: '6px 10px' }}>
              退出
            </button>
          </>
        ) : (
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="vb-btn ghost" onClick={() => window.__vbShowAuth?.('login')}>
              登录
            </button>
            <button className="vb-btn" onClick={() => window.__vbShowAuth?.('register')}>
              注册
            </button>
          </div>
        )}
      </div>
    </header>
  )
}

const styles = {
  header: {
    height: 56,
    display: 'flex',
    alignItems: 'center',
    padding: '0 20px',
    background: '#fff',
    borderBottom: '1px solid var(--vb-border)',
    gap: 24,
    position: 'relative',
    zIndex: 10
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    cursor: 'pointer',
    userSelect: 'none'
  },
  logoIcon: { fontSize: 26 },
  logoText: { fontSize: 20, fontWeight: 700, color: 'var(--vb-primary)' },
  nav: {
    display: 'flex',
    gap: 4,
    flex: 1,
    justifyContent: 'center'
  },
  navItem: {
    padding: '16px 12px',
    fontSize: 14,
    fontWeight: 500,
    transition: 'color 0.15s'
  },
  right: {
    display: 'flex',
    alignItems: 'center',
    gap: 12
  },
  userChip: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    padding: '4px 10px',
    background: 'var(--vb-surface-2)',
    borderRadius: 999
  },
  points: { fontWeight: 600, fontSize: 14 },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: '50%',
    background: 'linear-gradient(135deg, var(--vb-primary), var(--vb-accent))',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 600,
    fontSize: 14
  }
}
