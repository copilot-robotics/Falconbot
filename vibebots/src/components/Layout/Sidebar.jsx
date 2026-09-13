import React from 'react'

// Left sidebar: file tree (demo), run controls, URDF import.
// A real IDE would have a project tree; here we show a simplified demo.
export default function Sidebar({ onImportURDF, onRun, onReset, robotName }) {
  return (
    <aside style={styles.sidebar}>
      <div style={styles.section}>
        <div style={styles.sectionTitle}>项目文件</div>
        <div style={styles.fileTree}>
          <div style={styles.folder}>📁 my_robot_project</div>
          <div style={{ ...styles.file, paddingLeft: 24 }}>📄 main.js</div>
          <div style={{ ...styles.file, paddingLeft: 24 }}>📄 robot.config.json</div>
          <div style={{ ...styles.file, paddingLeft: 24 }}>📄 README.md</div>
        </div>
      </div>

      <div style={styles.section}>
        <div style={styles.sectionTitle}>机器人</div>
        <div style={styles.robotBadge}>
          <span style={{ fontSize: 20 }}>🦆</span>
          <div>
            <div style={{ fontWeight: 600 }}>{robotName || 'Microduck'}</div>
            <div style={{ fontSize: 11, color: 'var(--vb-text-2)' }}>默认示例机器人</div>
          </div>
        </div>
        <button className="vb-btn secondary" style={{ width: '100%', marginTop: 8 }} onClick={onImportURDF}>
          📥 导入 URDF
        </button>
        <input
          type="file"
          accept=".urdf,.xml"
          style={{ display: 'none' }}
          id="urdf-upload"
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) {
              const reader = new FileReader()
              reader.onload = () => onImportURDF(reader.result, f.name)
              reader.readAsText(f)
            }
            e.target.value = ''
          }}
        />
      </div>

      <div style={{ ...styles.section, marginTop: 'auto' }}>
        <div style={styles.sectionTitle}>运行控制</div>
        <button className="vb-btn" style={{ width: '100%' }} onClick={onRun}>
          ▶ 运行代码
        </button>
        <button className="vb-btn secondary" style={{ width: '100%', marginTop: 8 }} onClick={onReset}>
          ↺ 重置姿态
        </button>
      </div>
    </aside>
  )
}

const styles = {
  sidebar: {
    width: 220,
    background: '#fff',
    borderRight: '1px solid var(--vb-border)',
    padding: 16,
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
    overflowY: 'auto'
  },
  section: {
    display: 'flex',
    flexDirection: 'column'
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: 700,
    color: 'var(--vb-text-2)',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8
  },
  fileTree: { fontSize: 13, color: 'var(--vb-text)' },
  folder: { padding: '4px 0', cursor: 'pointer' },
  file: {
    padding: '4px 0',
    color: 'var(--vb-text-2)',
    cursor: 'pointer',
    fontSize: 13
  },
  robotBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    background: 'var(--vb-surface-2)',
    borderRadius: 8
  }
}
