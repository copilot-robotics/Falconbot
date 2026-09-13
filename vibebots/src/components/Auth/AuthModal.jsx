import React, { useState } from 'react'
import { useApp } from '../../context/AppContext.jsx'

// Login / Register modal. Triggered via window.__vbShowAuth(mode).
export default function AuthModal({ mode, onClose }) {
  const { login, register } = useApp()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const submit = (e) => {
    e.preventDefault()
    setError('')
    if (!username.trim() || !password) {
      setError('请输入用户名和密码')
      return
    }
    const fn = mode === 'register' ? register : login
    const res = fn({ username: username.trim(), password })
    if (!res.ok) {
      setError(res.msg)
      return
    }
    onClose()
  }

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.card} onClick={(e) => e.stopPropagation()} className="vb-fade-in">
        <div style={styles.title}>{mode === 'register' ? '创建账号' : '欢迎回来'}</div>
        <div style={styles.subtitle}>
          {mode === 'register'
            ? '加入 Vibebots，开启你的机器人编程之旅 🚀'
            : '登录后同步你的项目和积分'}
        </div>

        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <input
            className="vb-input"
            placeholder="用户名"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoFocus
          />
          <input
            className="vb-input"
            type="password"
            placeholder="密码"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && <div style={{ color: 'var(--vb-danger)', fontSize: 13 }}>{error}</div>}
          <button type="submit" className="vb-btn" style={{ width: '100%', justifyContent: 'center' }}>
            {mode === 'register' ? '注册' : '登录'}
          </button>
        </form>

        <div style={{ marginTop: 14, fontSize: 13, color: 'var(--vb-text-2)', textAlign: 'center' }}>
          {mode === 'register' ? '已有账号？' : '还没有账号？'}
          <button
            style={{ color: 'var(--vb-primary)', marginLeft: 4 }}
            onClick={() => onClose(mode === 'register' ? 'login' : 'register')}
          >
            {mode === 'register' ? '去登录' : '去注册'}
          </button>
        </div>
        <div style={{ fontSize: 11, color: '#aaa', marginTop: 10, textAlign: 'center' }}>
          原型演示，数据仅保存在本地浏览器
        </div>
      </div>
    </div>
  )
}

const styles = {
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
  },
  card: {
    background: '#fff', borderRadius: 16, padding: 28, width: 360,
    boxShadow: '0 20px 60px rgba(0,0,0,0.2)'
  },
  title: { fontSize: 22, fontWeight: 700, marginBottom: 4 },
  subtitle: { fontSize: 13, color: 'var(--vb-text-2)', marginBottom: 20 }
}
