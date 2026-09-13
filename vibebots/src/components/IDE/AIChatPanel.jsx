import React, { useState, useRef, useEffect } from 'react'
import { callLLM, createVoiceRecognizer, speak, stopSpeaking, runCodeStream } from '../../services/aiService.js'

/**
 * AIChatPanel — AI conversation panel.
 *  - text + voice input
 *  - text + voice output (speech synthesis)
 *  - confirmation dialogs: when AI decides to run code, it pops a confirm card
 *    and waits for the user to approve before executing.
 *  - `onRunCode` callback is invoked with the code after user confirmation.
 */
export default function AIChatPanel({ onRunCode, onReset, currentCode }) {
  const [messages, setMessages] = useState([
    { role: 'ai', text: '你好！我是 Vibebots AI 🤖。可以问我机器人编程问题，也可以让我帮你运行代码。', id: 'welcome' }
  ])
  const [input, setInput] = useState('')
  const [listening, setListening] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [pendingAction, setPendingAction] = useState(null) // { type:'run', text, code }
  const [voiceEnabled, setVoiceEnabled] = useState(true)
  const recRef = useRef(null)
  const bodyRef = useRef(null)

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight
  }, [messages])

  const pushMsg = (role, text) => {
    setMessages((m) => [...m, { role, text, id: Date.now() + Math.random() }])
    if (role === 'ai' && voiceEnabled) {
      setSpeaking(true)
      speak(text, { onend: () => setSpeaking(false) })
    }
  }

  const handleSend = async (text) => {
    if (!text.trim()) return
    pushMsg('user', text)
    setInput('')

    // If the user says "run"/"运行", trigger the confirm flow
    if (/运行|run|执行|编译|compile/i.test(text)) {
      setPendingAction({ type: 'run', text })
      pushMsg('ai', '我将为你编译并运行当前代码。是否继续？（运行前请确认代码安全）')
      return
    }

    // Otherwise chat with the LLM
    const reply = await callLLM(text, messages)
    pushMsg('ai', reply)
  }

  // Confirmation handlers
  const confirmAction = async () => {
    if (!pendingAction) return
    const action = pendingAction
    setPendingAction(null)
    pushMsg('ai', '好的，开始运行...')

    if (action.type === 'run' && onRunCode) {
      // Stream progress to console-like messages
      for await (const step of runCodeStream(currentCode)) {
        pushMsg('ai', step)
      }
      onRunCode()
    }
  }

  const cancelAction = () => {
    setPendingAction(null)
    pushMsg('ai', '已取消操作。')
  }

  // Voice input
  const toggleListening = () => {
    if (listening) {
      recRef.current?.stop()
      setListening(false)
      return
    }
    const rec = createVoiceRecognizer({
      onResult: (text, isFinal) => {
        setInput(text)
        if (isFinal) {
          setListening(false)
          handleSend(text)
        }
      },
      onError: (err) => {
        setListening(false)
        pushMsg('ai', '语音识别出错: ' + err)
      },
      onEnd: () => setListening(false)
    })
    if (rec) {
      recRef.current = rec
      rec.start()
      setListening(true)
    }
  }

  const toggleVoice = () => {
    setVoiceEnabled((v) => {
      if (v) stopSpeaking()
      return !v
    })
  }

  return (
    <div style={styles.wrap}>
      <div style={styles.header}>
        <span style={{ fontWeight: 600 }}>🤖 AI 助手</span>
        <div style={{ display: 'flex', gap: 4 }}>
          <button
            title={voiceEnabled ? '关闭语音播报' : '开启语音播报'}
            onClick={toggleVoice}
            style={styles.iconBtn}
          >
            {voiceEnabled ? '🔊' : '🔇'}
          </button>
        </div>
      </div>

      <div ref={bodyRef} style={styles.body}>
        {messages.map((m) => (
          <div
            key={m.id}
            style={{
              ...styles.msg,
              alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
              background: m.role === 'user' ? 'var(--vb-primary)' : '#fff',
              color: m.role === 'user' ? '#fff' : 'var(--vb-text)'
            }}
          >
            {m.text}
          </div>
        ))}

        {pendingAction && (
          <div style={styles.confirmCard} className="vb-fade-in">
            <div style={{ fontWeight: 600, marginBottom: 6 }}>⚠️ 确认操作</div>
            <div style={{ fontSize: 13, color: 'var(--vb-text-2)', marginBottom: 10 }}>
              {pendingAction.type === 'run' && '即将编译并运行当前代码到机器人，是否继续？'}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="vb-btn" onClick={confirmAction}>确认执行</button>
              <button className="vb-btn secondary" onClick={cancelAction}>取消</button>
            </div>
          </div>
        )}
      </div>

      <div style={styles.inputBar}>
        <button
          onClick={toggleListening}
          title="语音输入"
          style={{
            ...styles.iconBtn,
            background: listening ? 'var(--vb-danger)' : 'var(--vb-surface-2)',
            color: listening ? '#fff' : 'inherit'
          }}
        >
          🎤
        </button>
        <input
          className="vb-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend(input)}
          placeholder={listening ? '正在聆听...' : '输入消息或点击麦克风语音对话...'}
          style={{ flex: 1 }}
        />
        <button className="vb-btn" onClick={() => handleSend(input)}>发送</button>
      </div>
    </div>
  )
}

const styles = {
  wrap: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    background: '#fff',
    borderRadius: 'var(--vb-radius)',
    border: '1px solid var(--vb-border)',
    overflow: 'hidden'
  },
  header: {
    padding: '10px 14px',
    borderBottom: '1px solid var(--vb-border)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    background: '#fafaff'
  },
  body: {
    flex: 1,
    padding: 12,
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
    background: 'var(--vb-bg)'
  },
  msg: {
    maxWidth: '80%',
    padding: '8px 12px',
    borderRadius: 12,
    fontSize: 13,
    lineHeight: 1.5,
    boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
  },
  confirmCard: {
    background: '#fff8e1',
    border: '1px solid #ffe082',
    borderRadius: 10,
    padding: 12,
    alignSelf: 'stretch'
  },
  inputBar: {
    display: 'flex',
    gap: 8,
    padding: 10,
    borderTop: '1px solid var(--vb-border)',
    alignItems: 'center'
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 16,
    transition: 'background 0.15s'
  }
}
