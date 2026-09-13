import React, { useRef, useEffect, useState } from 'react'

// Lightweight code editor with line numbers.
// Built on a <textarea> + a synced line-number gutter to avoid pulling in a
// heavy editor dependency. Supports tab indentation and basic styling.
export default function CodeEditor({ value, onChange, language = 'javascript' }) {
  const taRef = useRef(null)
  const gutterRef = useRef(null)
  const [lines, setLines] = useState(value.split('\n').length)

  useEffect(() => {
    setLines(value.split('\n').length)
  }, [value])

  // Sync gutter scroll with textarea
  const onScroll = () => {
    if (gutterRef.current) {
      gutterRef.current.scrollTop = taRef.current.scrollTop
    }
  }

  // Tab key inserts two spaces instead of changing focus
  const onKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault()
      const ta = taRef.current
      const start = ta.selectionStart
      const end = ta.selectionEnd
      const next = value.slice(0, start) + '  ' + value.slice(end)
      onChange(next)
      requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = start + 2
      })
    }
  }

  return (
    <div style={styles.wrap}>
      <div style={styles.toolbar}>
        <span className="vb-tag">main.js</span>
        <span style={{ fontSize: 11, color: 'var(--vb-text-2)', marginLeft: 8 }}>
          {language} · {value.length} 字符
        </span>
      </div>
      <div style={styles.editor}>
        <div ref={gutterRef} style={styles.gutter}>
          {Array.from({ length: lines }, (_, i) => (
            <div key={i} style={styles.gutterLine}>{i + 1}</div>
          ))}
        </div>
        <textarea
          ref={taRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onScroll={onScroll}
          onKeyDown={onKeyDown}
          spellCheck={false}
          style={styles.textarea}
        />
      </div>
    </div>
  )
}

const styles = {
  wrap: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    background: '#1e1e2e',
    borderRadius: 'var(--vb-radius)',
    overflow: 'hidden'
  },
  toolbar: {
    padding: '8px 12px',
    background: '#252538',
    borderBottom: '1px solid #33334a',
    display: 'flex',
    alignItems: 'center'
  },
  editor: {
    display: 'flex',
    flex: 1,
    overflow: 'hidden'
  },
  gutter: {
    background: '#252538',
    color: '#55556e',
    padding: '10px 8px',
    fontFamily: "'Courier New', monospace",
    fontSize: 13,
    lineHeight: '20px',
    textAlign: 'right',
    userSelect: 'none',
    overflow: 'hidden',
    minWidth: 44
  },
  gutterLine: { height: 20 },
  textarea: {
    flex: 1,
    background: 'transparent',
    color: '#e4e4f0',
    border: 'none',
    outline: 'none',
    padding: '10px 12px',
    fontFamily: "'Courier New', monospace",
    fontSize: 13,
    lineHeight: '20px',
    resize: 'none',
    whiteSpace: 'pre',
    overflow: 'auto',
    tabSize: 2
  }
}
