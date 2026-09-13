// AI service for Vibebots.
// Provides:
//   - text chat with a rule-based bot (LLM backend reserved as `callLLM`)
//   - voice input via Web Speech API (SpeechRecognition)
//   - voice output via SpeechSynthesis
//
// To connect a real LLM (e.g. TRAE 大模型), replace `callLLM` with a fetch
// call to your model endpoint. The rest of the UI already consumes this API.

// ---- LLM placeholder -------------------------------------------------------
// Replace this function with a real model call. Signature must return a string.
export async function callLLM(prompt, history = []) {
  // Reserved TRAE 大模型接入点：
  // const res = await fetch('/api/llm', { method:'POST', body: JSON.stringify({ prompt, history }) })
  // const data = await res.json()
  // return data.reply

  // Fallback: simple keyword-based assistant so the prototype works offline.
  const p = prompt.toLowerCase()
  if (p.includes('你好') || p.includes('hi') || p.includes('hello')) {
    return '你好呀！我是 Vibebots AI 助手 🤖，有什么机器人编程问题想问我吗？'
  }
  if (p.includes('怎么') || p.includes('如何')) {
    return '你可以在左侧代码区编写机器人控制代码，点击「运行」即可在 3D 预览中看到效果。需要我帮你解释某段代码吗？'
  }
  if (p.includes('运行') || p.includes('编译')) {
    return '好的，我将帮你编译并运行代码。运行过程中我会语音播报进度，请稍候。'
  }
  if (p.includes('microduck')) {
    return 'Microduck 是 Vibebots 默认的示例机器人，一只可爱的小鸭子 🦆。它有头部和翅膀两个可动关节，非常适合入门。'
  }
  if (p.includes('urdf')) {
    return 'URDF 是机器人描述文件格式。你可以在预览面板点击「导入 URDF」上传你自己的机器人模型。'
  }
  return `收到你的问题："${prompt}"。（这是占位回复，接入 TRAE 大模型后会返回真实回答。）`
}

// ---- Voice input (SpeechRecognition) ---------------------------------------
export function createVoiceRecognizer({ onResult, onError, onEnd }) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition
  if (!SR) {
    onError && onError('当前浏览器不支持语音识别，请使用 Chrome/Edge。')
    return null
  }
  const rec = new SR()
  rec.lang = 'zh-CN'
  rec.interimResults = true
  rec.continuous = false

  rec.onresult = (e) => {
    let text = ''
    for (let i = 0; i < e.results.length; i++) {
      text += e.results[i][0].transcript
    }
    onResult && onResult(text, e.results[e.results.length - 1].isFinal)
  }
  rec.onerror = (e) => onError && onError(e.error || '语音识别错误')
  rec.onend = () => onEnd && onEnd()
  return rec
}

// ---- Voice output (SpeechSynthesis) ----------------------------------------
export function speak(text, opts = {}) {
  if (!('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = opts.lang || 'zh-CN'
  u.rate = opts.rate || 1
  u.pitch = opts.pitch || 1
  window.speechSynthesis.speak(u)
  return u
}

export function stopSpeaking() {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel()
}

// ---- Compile / run progress simulation -------------------------------------
// Returns an async generator that yields progress messages. In production this
// would be driven by a real backend / robot websocket.
export async function* runCodeStream(code) {
  const steps = [
    '正在分析代码结构...',
    '语法检查通过 ✓',
    '正在编译为机器人指令...',
    '编译完成，生成 ' + Math.ceil(code.length / 10) + ' 条指令',
    '连接到机器人运行时...',
    '执行中...',
    '运行完成 ✓'
  ]
  for (const s of steps) {
    await new Promise((r) => setTimeout(r, 600))
    yield s
  }
}
