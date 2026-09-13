import React, { useState, useRef, useCallback } from 'react'
import Sidebar from '../Layout/Sidebar.jsx'
import CodeEditor from './CodeEditor.jsx'
import PreviewPanel from './PreviewPanel.jsx'
import AIChatPanel from './AIChatPanel.jsx'
import { useApp } from '../../context/AppContext.jsx'

const DEFAULT_CODE = `// Vibebots 机器人控制代码示例
// 让 Microduck 摇头并扇动翅膀

const robot = new Vibebot();

// 头部左右摇摆
robot.joint('head_joint').angle(0.8);
robot.wait(500);
robot.joint('head_joint').angle(-0.8);
robot.wait(500);
robot.joint('head_joint').angle(0);

// 扇动翅膀
robot.joint('left_wing_joint').angle(1.0);
robot.joint('right_wing_joint').angle(-1.0);
robot.wait(400);
robot.joint('left_wing_joint').angle(0);
robot.joint('right_wing_joint').angle(0);

robot.done();
`

// Main coding workspace: sidebar | editor | preview | AI chat.
export default function IDEWorkspace() {
  const { addPoints } = useApp()
  const [code, setCode] = useState(DEFAULT_CODE)
  const [urdfText, setUrdfText] = useState(null) // null = use default Microduck
  const [robotName, setRobotName] = useState('Microduck')
  const [consoleLines, setConsoleLines] = useState([])
  const robotRef = useRef(null)

  const log = (text, color) => {
    setConsoleLines((prev) => [...prev, { text, color }])
  }

  // Parse the simple demo DSL and drive the robot joints.
  // Supports: robot.joint('name').angle(rad) and robot.wait(ms)
  const runCode = useCallback(async () => {
    if (!robotRef.current) {
      log('⚠️ 机器人模型尚未加载', '#ffb020')
      return
    }
    log('▶ 开始运行代码...', '#2ed3b1')
    log(`代码长度: ${code.length} 字符`, '#888')

    // Extract joint angles from the demo code
    const jointCalls = [...code.matchAll(/joint\(['"]([^'"]+)['"]\)\.angle\(([-\d.]+)\)/g)]
    const waitCalls = [...code.matchAll(/\.wait\((\d+)\)/g)]

    if (jointCalls.length === 0) {
      log('提示: 代码中未识别到 robot.joint 指令', '#ffb020')
    }

    // Build a sequence of (joint, angle) or (wait, ms)
    const tokens = code.match(/(joint\(['"][^'"]+['"]\)\.angle\([-\d.]+\))|(\.wait\(\d+\))/g) || []
    let delay = 0
    for (const tok of tokens) {
      const jm = tok.match(/joint\(['"]([^'"]+)['"]\)\.angle\(([-\d.]+)\)/)
      const wm = tok.match(/\.wait\((\d+)\)/)
      if (jm) {
        const [, name, ang] = jm
        await new Promise((r) => setTimeout(r, delay))
        delay = 0
        robotRef.current.setJointAngle(name, parseFloat(ang))
        log(`  → ${name} = ${ang} rad`, '#aaccff')
      } else if (wm) {
        delay += parseInt(wm[1], 10)
      }
    }

    log('✅ 运行完成', '#2ed3b1')
    addPoints(10) // reward points for running code
  }, [code, addPoints])

  const resetPose = useCallback(() => {
    robotRef.current?.reset()
    setConsoleLines([])
    log('↺ 已重置机器人姿态', '#888')
  }, [])

  const handleImportURDF = (text, name) => {
    setUrdfText(text)
    setRobotName(name.replace(/\.(urdf|xml)$/i, ''))
    log(`📥 已导入 URDF: ${name}`, '#2ed3b1')
  }

  const onImportClick = () => document.getElementById('urdf-upload')?.click()

  return (
    <div style={styles.wrap}>
      <Sidebar
        onImportURDF={handleImportURDF}
        onRun={runCode}
        onReset={resetPose}
        robotName={robotName}
      />

      <div style={styles.center}>
        <div style={styles.editorWrap}>
          <CodeEditor value={code} onChange={setCode} />
        </div>
        <div style={styles.previewWrap}>
          <PreviewPanel
            ref={robotRef}
            urdfText={urdfText}
            robotName={robotName}
            consoleLines={consoleLines}
            onImportURDFClick={onImportClick}
          />
        </div>
      </div>

      <div style={styles.chatWrap}>
        <AIChatPanel onRunCode={runCode} onReset={resetPose} currentCode={code} />
      </div>
    </div>
  )
}

const styles = {
  wrap: {
    flex: 1,
    display: 'flex',
    overflow: 'hidden'
  },
  center: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    padding: 12,
    gap: 12,
    minWidth: 0
  },
  editorWrap: {
    height: '42%',
    minHeight: 180
  },
  previewWrap: {
    flex: 1,
    minHeight: 260
  },
  chatWrap: {
    width: 340,
    padding: '12px 12px 12px 0'
  }
}
