// Real-robot communication service (WebSocket).
// This is a reserved interface. In the prototype it simulates a connection so
// the UI (connect / send code / disconnect) is fully functional.
//
// To use a real robot: set WS_URL to your robot's websocket endpoint, then
// handle the message protocol in `onmessage`.

const WS_URL = 'ws://localhost:8765' // placeholder robot endpoint

// Status: 'disconnected' | 'connecting' | 'connected' | 'error'
export class RobotSocket {
  constructor({ onStatus, onMessage, onLog }) {
    this.onStatus = onStatus || (() => {})
    this.onMessage = onMessage || (() => {})
    this.onLog = onLog || (() => {})
    this.ws = null
    this.simulated = false
  }

  async connect(url = WS_URL) {
    this.onStatus('connecting')
    this.onLog(`正在连接机器人 ${url} ...`)

    // Try a real websocket; if it fails, fall back to a simulated connection
    // so the prototype remains usable without hardware.
    try {
      this.ws = new WebSocket(url)
      this.ws.onopen = () => {
        this.simulated = false
        this.onStatus('connected')
        this.onLog('✅ 已连接到真实机器人')
      }
      this.ws.onmessage = (e) => {
        try {
          const data = JSON.parse(e.data)
          this.onMessage(data)
        } catch {
          this.onLog(`收到消息: ${e.data}`)
        }
      }
      this.ws.onerror = () => {
        this.onLog('⚠️ 无法连接真实机器人，切换到模拟模式')
        this._startSimulated()
      }
      this.ws.onclose = () => {
        if (!this.simulated) this.onStatus('disconnected')
      }
    } catch {
      this._startSimulated()
    }
  }

  // Simulated connection for the prototype (no hardware needed).
  _startSimulated() {
    this.simulated = true
    this.onStatus('connected')
    this.onLog('✅ 已连接到模拟机器人（可正常下发代码）')
  }

  // Upload code to the robot. Returns a promise resolving to the ack.
  sendCode(code) {
    if (this.simulated) {
      return new Promise((resolve) => {
        this.onLog(`📤 下发代码 (${code.length} 字节)`)
        setTimeout(() => {
          this.onLog('🤖 机器人开始执行...')
          setTimeout(() => {
            this.onLog('✅ 执行完成')
            resolve({ ok: true, simulated: true })
          }, 1200)
        }, 600)
      })
    }
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'code', code }))
      return Promise.resolve({ ok: true, simulated: false })
    }
    return Promise.reject(new Error('未连接到机器人'))
  }

  sendCommand(cmd) {
    if (this.simulated) {
      this.onLog(`📤 指令: ${cmd}`)
      return Promise.resolve({ ok: true, simulated: true })
    }
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'cmd', cmd }))
      return Promise.resolve({ ok: true })
    }
    return Promise.reject(new Error('未连接到机器人'))
  }

  disconnect() {
    if (this.ws) {
      this.ws.onclose = null
      this.ws.close()
    }
    this.simulated = false
    this.onStatus('disconnected')
    this.onLog('已断开连接')
  }
}
