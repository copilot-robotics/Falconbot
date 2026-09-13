import React, { forwardRef } from 'react'
import RobotViewer from '../Robot3D/RobotViewer.jsx'

// Preview panel: 3D robot viewer on top, run console on the bottom.
// Forwards a ref to RobotViewer so the AI / run button can control joints.
const PreviewPanel = forwardRef(function PreviewPanel(
  { urdfText, robotName, consoleLines, onImportURDFClick },
  ref
) {
  return (
    <div style={styles.wrap}>
      <div style={styles.toolbar}>
        <span style={{ fontWeight: 600 }}>预览 · {robotName}</span>
        <div style={{ flex: 1 }} />
        <button className="vb-btn ghost" style={{ padding: '4px 10px' }} onClick={onImportURDFClick}>
          📥 导入
        </button>
      </div>

      <div style={styles.viewport}>
        <RobotViewer ref={ref} urdfText={urdfText} />
      </div>

      <div style={styles.console}>
        <div style={styles.consoleTitle}>
          <span style={{ color: 'var(--vb-text-2)', fontSize: 12 }}>控制台</span>
        </div>
        <div style={styles.consoleBody}>
          {consoleLines.length === 0 ? (
            <div style={{ color: '#888', fontSize: 12 }}>等待运行...</div>
          ) : (
            consoleLines.map((l, i) => (
              <div key={i} style={{ color: l.color || '#e4e4f0', fontSize: 12, lineHeight: '20px' }}>
                {l.text}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
})

const styles = {
  wrap: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    background: '#fff',
    borderRadius: 'var(--vb-radius)',
    overflow: 'hidden',
    border: '1px solid var(--vb-border)'
  },
  toolbar: {
    padding: '10px 14px',
    borderBottom: '1px solid var(--vb-border)',
    display: 'flex',
    alignItems: 'center',
    background: '#fafaff'
  },
  viewport: {
    flex: 1,
    minHeight: 240,
    background: '#f0f0f8'
  },
  console: {
    height: 140,
    borderTop: '1px solid var(--vb-border)',
    display: 'flex',
    flexDirection: 'column'
  },
  consoleTitle: {
    padding: '6px 12px',
    background: '#252538',
    color: '#fff'
  },
  consoleBody: {
    flex: 1,
    background: '#1e1e2e',
    padding: '8px 12px',
    overflowY: 'auto',
    fontFamily: "'Courier New', monospace"
  }
}

export default PreviewPanel
