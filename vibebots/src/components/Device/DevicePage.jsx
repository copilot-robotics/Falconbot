import React, { useState, useEffect, useRef } from 'react'
import { useApp } from '../../context/AppContext.jsx'
import { RobotSocket } from '../../services/websocketService.js'

// "我的机器人" page:
//  - Bind/unbind physical robot devices (stored in user profile)
//  - Real-time connection panel: connect via WebSocket, upload code, send commands
export default function DevicePage() {
  const { user, bindDevice, unbindDevice } = useApp()
  const [name, setName] = useState('')
  const [deviceId, setDeviceId] = useState('')

  // WebSocket state
  const [status, setStatus] = useState('disconnected')
  const [logs, setLogs] = useState([])
  const [cmd, setCmd] = useState('')
  const socketRef = useRef(null)

  useEffect(() => {
    socketRef.current = new RobotSocket({
      onStatus: setStatus,
      onLog: (text) => setLogs((l) => [...l, { text, time: Date.now() }])
    })
    return () => socketRef.current?.disconnect()
  }, [])

  const addLog = (text) => setLogs((l) => [...l, { text, time: Date.now() }])

  const handleBind = (e) => {
    e.preventDefault()
    if (!user) {
      addLog('请先登录后再绑定设备')
      return
    }
    if (!name.trim() || !deviceId.trim()) return
    bindDevice({ name: name.trim(), deviceId: deviceId.trim() })
    setName('')
    setDeviceId('')
    addLog(`✅ 已绑定设备: ${name.trim()} (${deviceId.trim()})`)
  }

  const connect = () => socketRef.current?.connect()
  const disconnect = () => socketRef.current?.disconnect()
  const sendCmd = () => {
    if (!cmd.trim()) return
    socketRef.current?.sendCommand(cmd.trim())
    setCmd('')
  }
  const uploadDemo = () => {
    const demo = `// demo code
robot.move.forward(10)
robot.wait(500)
robot.turn.left(90)`
    socketRef.current?.sendCode(demo).then((res) => {
      addLog(res.simulated ? '（模拟模式）' : '（真实机器人）')
    })
  }

  const statusColor = {
    disconnected: '#999',
    connecting: 'var(--vb-warning)',
    connected: 'var(--vb-accent)',
    error: 'var(--vb-danger)'
  }[status]

  return (
    <div style={styles.page}>
      <div style={styles.left}>
        <h2 style={styles.h2}>🤖 我的机器人设备</h2>
        <p style={styles.sub}>绑定你的实体机器人硬件，绑定后可在编程台直接联机调试。</p>

        {!user && (
          <div style={styles.warn}>请先登录后再绑定设备。</div>
        )}

        <form onSubmit={handleBind} style={styles.form}>
          <div>
            <label style={styles.label}>设备名称</label>
            <input
              className="vb-input"
              placeholder="例如：我的 Microduck"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div>
            <label style={styles.label}>设备 ID / 序列号</label>
            <input
              className="vb-input"
              placeholder="例如：MD-2024-001"
              value={deviceId}
              onChange={(e) => setDeviceId(e.target.value)}
            />
          </div>
          <button type="submit" className="vb-btn" disabled={!user}>
            ＋ 绑定设备
          </button>
        </form>

        <div style={styles.deviceList}>
          {(user?.devices || []).length === 0 ? (
            <div style={styles.empty}>还没有绑定的设备</div>
          ) : (
            user.devices.map((d) => (
              <div key={d.id} style={styles.deviceCard}>
                <div>
                  <div style={{ fontWeight: 600 }}>{d.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--vb-text-2)' }}>
                    ID: {d.deviceId} · 绑定于 {new Date(d.boundAt).toLocaleDateString()}
                  </div>
                </div>
                <button className="vb-btn danger" style={{ padding: '4px 10px' }} onClick={() => unbindDevice(d.id)}>
                  解绑
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      <div style={styles.right}>
        <h2 style={styles.h2}>🔌 联机调试</h2>
        <p style={styles.sub}>通过 WebSocket 连接真实机器人，下发代码与指令。</p>

        <div style={styles.connRow}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: statusColor }} />
            <span style={{ fontWeight: 600 }}>
              {status === 'disconnected' && '未连接'}
              {status === 'connecting' && '连接中...'}
              {status === 'connected' && '已连接'}
              {status === 'error' && '连接错误'}
            </span>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="vb-btn" onClick={connect} disabled={status === 'connected' || status === 'connecting'}>
              连接
            </button>
            <button className="vb-btn secondary" onClick={disconnect} disabled={status === 'disconnected'}>
              断开
            </button>
            <button className="vb-btn secondary" onClick={uploadDemo} disabled={status !== 'connected'}>
              下发示例代码
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
          <input
            className="vb-input"
            placeholder="发送指令，例如: move.forward(10)"
            value={cmd}
            onChange={(e) => setCmd(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendCmd()}
            disabled={status !== 'connected'}
          />
          <button className="vb-btn" onClick={sendCmd} disabled={status !== 'connected'}>发送</button>
        </div>

        <div style={styles.console}>
          {logs.length === 0 ? (
            <div style={{ color: '#888' }}>等待操作...</div>
          ) : (
            logs.map((l, i) => (
              <div key={i} style={{ color: '#e4e4f0', fontSize: 12, lineHeight: '20px' }}>
                [{new Date(l.time).toLocaleTimeString()}] {l.text}
              </div>
            ))
          )}
        </div>

        <div style={{ fontSize: 11, color: 'var(--vb-text-2)', marginTop: 8 }}>
          💡 真实机器人 WebSocket 接口已预留（见 src/services/websocketService.js），默认连接 ws://localhost:8765；
          连接失败时自动切换到模拟模式供演示。
        </div>
      </div>
    </div>
  )
}

const styles = {
  page: { flex: 1, display: 'flex', gap: 16, padding: 16, overflow: 'auto' },
  left: { flex: 1, minWidth: 0 },
  right: { flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' },
  h2: { fontSize: 20, marginBottom: 4 },
  sub: { color: 'var(--vb-text-2)', fontSize: 13, marginBottom: 16 },
  warn: { background: '#fff3e0', color: '#e67700', padding: 10, borderRadius: 8, marginBottom: 12 },
  form: { display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 16 },
  label: { display: 'block', fontSize: 12, color: 'var(--vb-text-2)', marginBottom: 4 },
  deviceList: { display: 'flex', flexDirection: 'column', gap: 8 },
  empty: { color: 'var(--vb-text-2)', fontSize: 13, padding: 20, textAlign: 'center', background: '#fff', borderRadius: 8, border: '1px dashed var(--vb-border)' },
  deviceCard: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: 12, background: '#fff', borderRadius: 8, border: '1px solid var(--vb-border)'
  },
  connRow: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    background: '#fff', padding: 12, borderRadius: 8, border: '1px solid var(--vb-border)'
  },
  console: {
    flex: 1, background: '#1e1e2e', borderRadius: 8, padding: 12,
    marginTop: 12, overflowY: 'auto', minHeight: 200, fontFamily: "'Courier New', monospace"
  }
}
