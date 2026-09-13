import React, { useState } from 'react'
import { useApp } from '../../context/AppContext.jsx'

// Feedback form: submit bug reports / feature requests / general feedback.
export default function FeedbackPage() {
  const { submitFeedback, user } = useApp()
  const [type, setType] = useState('bug')
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [contact, setContact] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!title.trim() || !content.trim()) return
    submitFeedback({ type, title: title.trim(), content: content.trim(), contact: contact.trim() })
    setSubmitted(true)
    setTitle(''); setContent(''); setContact('')
    setTimeout(() => setSubmitted(false), 3000)
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h2 style={{ fontSize: 22, marginBottom: 4 }}>💬 用户反馈</h2>
        <p style={{ color: 'var(--vb-text-2)', marginBottom: 20 }}>
          你的意见对 Vibebots 非常重要！无论是 bug 报告、功能建议还是使用体验，都欢迎告诉我们。
        </p>

        {submitted && (
          <div style={styles.success} className="vb-fade-in">
            ✅ 反馈已提交，感谢你的支持！
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={styles.label}>反馈类型</label>
            <div style={{ display: 'flex', gap: 8 }}>
              {[
                { v: 'bug', l: '🐛 Bug 报告' },
                { v: 'feature', l: '✨ 功能建议' },
                { v: 'experience', l: '💡 使用体验' },
                { v: 'other', l: '📝 其他' }
              ].map((o) => (
                <button
                  key={o.v}
                  type="button"
                  onClick={() => setType(o.v)}
                  style={{
                    ...styles.typeBtn,
                    background: type === o.v ? 'var(--vb-primary)' : 'var(--vb-surface-2)',
                    color: type === o.v ? '#fff' : 'var(--vb-text)'
                  }}
                >
                  {o.l}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label style={styles.label}>标题</label>
            <input className="vb-input" placeholder="简短描述你的反馈" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>

          <div>
            <label style={styles.label}>详细描述</label>
            <textarea className="vb-textarea" placeholder="请详细描述问题或建议..." rows={6} value={content} onChange={(e) => setContent(e.target.value)} required />
          </div>

          <div>
            <label style={styles.label}>联系方式（可选）</label>
            <input className="vb-input" placeholder="邮箱或其他联系方式，方便我们回复你" value={contact} onChange={(e) => setContact(e.target.value)} />
          </div>

          <button type="submit" className="vb-btn" style={{ alignSelf: 'flex-start' }}>
            提交反馈
          </button>
        </form>

        <div style={{ marginTop: 24, fontSize: 12, color: 'var(--vb-text-2)' }}>
          当前用户：{user ? user.username : '未登录'} · 反馈将保存在本地浏览器中。
        </div>
      </div>
    </div>
  )
}

const styles = {
  page: { flex: 1, padding: 20, overflowY: 'auto', display: 'flex', justifyContent: 'center' },
  card: { background: '#fff', padding: 28, borderRadius: 12, border: '1px solid var(--vb-border)', boxShadow: 'var(--vb-shadow)', width: '100%', maxWidth: 640 },
  label: { display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 },
  typeBtn: { padding: '8px 14px', borderRadius: 8, fontSize: 13, transition: 'all 0.15s' },
  success: { background: '#e8f7f1', color: '#1a9d6e', padding: 12, borderRadius: 8, marginBottom: 16, fontWeight: 500 }
}
