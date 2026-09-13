import React, { useState } from 'react'
import { useApp } from '../../context/AppContext.jsx'

// Community page:
//  - Browse published projects (cards)
//  - Like & comment
//  - Publish your own project (form)
export default function CommunityPage() {
  const { user, projects, toggleLike, addComment, addProject, addPoints } = useApp()
  const [showPublish, setShowPublish] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [code, setCode] = useState('')
  const [tags, setTags] = useState('')
  const [expanded, setExpanded] = useState({})
  const [commentText, setCommentText] = useState({})

  const handlePublish = (e) => {
    e.preventDefault()
    if (!user) { alert('请先登录'); return }
    if (!title.trim()) return
    addProject({
      title: title.trim(),
      description: description.trim(),
      code,
      tags: tags.split(/[,，]/).map((t) => t.trim()).filter(Boolean)
    })
    addPoints(20)
    setTitle(''); setDescription(''); setCode(''); setTags('')
    setShowPublish(false)
  }

  const submitComment = (pid) => {
    const t = commentText[pid] || ''
    if (!t.trim()) return
    addComment(pid, t.trim())
    setCommentText({ ...commentText, [pid]: '' })
  }

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h2 style={{ fontSize: 22, marginBottom: 4 }}>🌐 机器人社区</h2>
          <p style={{ color: 'var(--vb-text-2)' }}>分享你的机器人项目，和小伙伴一起交流学习</p>
        </div>
        <button className="vb-btn" onClick={() => setShowPublish(!showPublish)}>
          {showPublish ? '取消' : '＋ 发布项目'}
        </button>
      </div>

      {showPublish && (
        <form onSubmit={handlePublish} style={styles.publishCard} className="vb-fade-in">
          <h3 style={{ marginBottom: 12 }}>发布新项目</h3>
          <input className="vb-input" placeholder="项目标题" value={title} onChange={(e) => setTitle(e.target.value)} style={{ marginBottom: 10 }} />
          <textarea className="vb-textarea" placeholder="项目描述" value={description} onChange={(e) => setDescription(e.target.value)} style={{ marginBottom: 10 }} />
          <textarea className="vb-textarea" placeholder="核心代码（可选）" value={code} onChange={(e) => setCode(e.target.value)} rows={5} style={{ marginBottom: 10 }} />
          <input className="vb-input" placeholder="标签，用逗号分隔" value={tags} onChange={(e) => setTags(e.target.value)} style={{ marginBottom: 12 }} />
          <button type="submit" className="vb-btn">发布</button>
        </form>
      )}

      <div style={styles.grid}>
        {projects.map((p) => (
          <div key={p.id} style={styles.card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <h3 style={{ fontSize: 16, marginBottom: 4 }}>{p.title}</h3>
              <button
                onClick={() => user && toggleLike(p.id)}
                style={{ ...styles.like, color: user && p.likedBy.includes(user.id) ? 'var(--vb-danger)' : '#bbb' }}
                title={user ? '点赞' : '请先登录'}
              >
                ❤ {p.likes}
              </button>
            </div>
            <div style={{ fontSize: 12, color: 'var(--vb-text-2)', marginBottom: 8 }}>
              by {p.authorName} · {new Date(p.createdAt).toLocaleDateString()}
            </div>
            <p style={{ fontSize: 13, color: 'var(--vb-text-2)', marginBottom: 8, minHeight: 36 }}>
              {p.description || '暂无描述'}
            </p>
            <div style={{ display: 'flex', gap: 4, marginBottom: 10, flexWrap: 'wrap' }}>
              {(p.tags || []).map((t) => (
                <span key={t} className="vb-tag">{t}</span>
              ))}
            </div>

            {p.code && (
              <button
                onClick={() => setExpanded({ ...expanded, [p.id]: !expanded[p.id] })}
                style={{ fontSize: 12, color: 'var(--vb-primary)', marginBottom: 6 }}
              >
                {expanded[p.id] ? '收起代码' : '查看代码'}
              </button>
            )}
            {expanded[p.id] && p.code && (
              <pre style={styles.codeBlock}>{p.code}</pre>
            )}

            <div style={styles.commentSection}>
              <div style={{ fontSize: 12, color: 'var(--vb-text-2)', marginBottom: 6 }}>
                💬 {p.comments.length} 条评论
              </div>
              {p.comments.map((c) => (
                <div key={c.id} style={styles.comment}>
                  <b style={{ fontSize: 12 }}>{c.author}:</b>
                  <span style={{ fontSize: 12, marginLeft: 4 }}>{c.text}</span>
                </div>
              ))}
              <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
                <input
                  className="vb-input"
                  placeholder={user ? '写评论...' : '登录后评论'}
                  value={commentText[p.id] || ''}
                  onChange={(e) => setCommentText({ ...commentText, [p.id]: e.target.value })}
                  onKeyDown={(e) => e.key === 'Enter' && submitComment(p.id)}
                  disabled={!user}
                  style={{ fontSize: 12 }}
                />
                <button className="vb-btn secondary" onClick={() => submitComment(p.id)} disabled={!user} style={{ padding: '6px 10px' }}>
                  发送
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

const styles = {
  page: { flex: 1, padding: 20, overflowY: 'auto' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  publishCard: { background: '#fff', padding: 20, borderRadius: 12, border: '1px solid var(--vb-border)', marginBottom: 20, boxShadow: 'var(--vb-shadow)' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 },
  card: { background: '#fff', padding: 16, borderRadius: 12, border: '1px solid var(--vb-border)', boxShadow: 'var(--vb-shadow)' },
  like: { background: 'none', fontSize: 14, fontWeight: 600 },
  codeBlock: {
    background: '#1e1e2e', color: '#e4e4f0', padding: 10, borderRadius: 6,
    fontSize: 12, overflowX: 'auto', marginBottom: 10, whiteSpace: 'pre-wrap'
  },
  commentSection: { borderTop: '1px solid var(--vb-border)', paddingTop: 8 },
  comment: { padding: '4px 0', fontSize: 13 }
}
