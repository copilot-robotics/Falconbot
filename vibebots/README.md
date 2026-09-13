# 🤖 Vibebots

> 面向青少年开发者的 AI 原生机器人编程与调试工具（Web IDE 原型）

Vibebots 是一款 Vibe Coding 风格的机器人开发网页 IDE，参考 Cursor、TRAE 的 AI 原生编码体验，聚焦机器人开发场景。内置 3D 机器人仿真、AI 语音对话、实物联机调试、社区分享等功能，降低青少年上手机器人编程的门槛。

---

## ✨ 功能清单

### 1. Web 网页 IDE 界面
- 三栏布局：左侧项目/机器人控制栏、中间代码编辑区 + 3D 预览面板、右侧 AI 对话面板
- 简约友好的 UI 风格，圆角 + 柔和紫主色，降低青少年上手门槛
- 轻量代码编辑器（带行号、Tab 缩进）

### 2. 机器人 3D 仿真模块
- 内置 **Microduck**（小鸭子）机器人作为默认示例，基于 URDF 描述
- 支持用户上传导入自定义 **URDF** 机器人模型文件
- Three.js + urdf-loader 渲染，OrbitControls 支持拖拽旋转 / 缩放查看姿态
- 底部关节滑块面板，可手动调节每个可动关节
- 暴露 `setJointAngle` / `animate` / `reset` 接口供代码与 AI 控制

### 3. 用户账户系统
- 账号注册 / 登录（数据存储于浏览器 localStorage）
- 积分 & 等级成长体系：运行代码 +10 积分，发布项目 +20 积分，每 100 积分升一级
- 设备绑定功能：绑定实体机器人硬件（名称 + 设备 ID）

### 4. 语音 AI 交互
- 调用浏览器麦克风（Web Speech API `SpeechRecognition`）进行语音输入
- AI 通过 `SpeechSynthesis` 语音播报编译 / 运行进度（可开关）
- AI 主动弹出**确认问答卡片**，等待用户确认后才执行代码运行等操作
- 大模型接入预留接口：`src/services/aiService.js` 中的 `callLLM()`，后续可替换为 TRAE 大模型 API 调用

### 5. 实物机器人联机调试
- 网页端通过 **WebSocket** 连接真实机器人硬件
- 支持下发代码、发送控制指令、实时日志输出
- 连接失败时自动切换到**模拟模式**，无需硬件即可体验完整流程
- WebSocket 接口预留于 `src/services/websocketService.js`，默认端点 `ws://localhost:8765`

### 6. 用户社区模块
- 用户可发布自己的机器人项目（标题、描述、代码、标签）
- 其他人可浏览、点赞（❤）、评论
- 预置两条示例项目，首次访问即可看到内容

### 7. 用户反馈入口
- 表单提交用户意见：Bug 报告 / 功能建议 / 使用体验 / 其他
- 可填写联系方式方便回复

---

## 🛠 技术栈

| 技术 | 用途 | 版本 |
|------|------|------|
| React | UI 框架 | ^18.3 |
| Vite | 构建 / 开发服务器 | ^5.0 |
| Three.js | 3D 渲染引擎 | ^0.160 |
| urdf-loader | URDF 机器人模型加载 | ^0.12 |
| Web Speech API | 语音识别与合成 | 浏览器原生 |
| WebSocket | 实物机器人通信 | 浏览器原生 |
| localStorage | 本地数据持久化 | 浏览器原生 |

> 项目为纯前端实现，无需后端服务。账户、社区、反馈数据均存储在浏览器 localStorage 中。

---

## 🚀 本地启动步骤

### 环境要求
- Node.js >= 16
- npm >= 8

### 安装与运行

```bash
# 1. 进入项目目录
cd vibebots

# 2. 安装依赖
npm install

# 3. 启动开发服务器
npm run dev
```

启动后浏览器访问 [http://localhost:5173](http://localhost:5173) 即可。

### 生产构建

```bash
npm run build      # 输出到 dist/
npm run preview    # 预览构建产物
```

---

## 📁 项目目录结构

```
vibebots/
├── index.html                  # HTML 入口
├── package.json                # 依赖与脚本
├── vite.config.js              # Vite 配置
├── README.md                   # 项目说明
├── public/
│   └── robots/
│       └── microduck.urdf      # 默认 Microduck 机器人 URDF 模型
└── src/
    ├── main.jsx                # React 应用入口
    ├── App.jsx                 # 根组件 + 视图路由
    ├── index.css               # 全局样式
    ├── context/
    │   └── AppContext.jsx      # 全局状态（认证、积分、社区、反馈）
    ├── services/
    │   ├── storage.js          # localStorage 持久化
    │   ├── aiService.js        # AI 对话 / 语音 / 大模型预留接口
    │   └── websocketService.js # 实物机器人 WebSocket 通信
    └── components/
        ├── Layout/
        │   ├── Header.jsx      # 顶部导航栏 + 用户信息
        │   └── Sidebar.jsx     # 左侧项目/机器人控制栏
        ├── IDE/
        │   ├── IDEWorkspace.jsx    # IDE 主工作区
        │   ├── CodeEditor.jsx      # 代码编辑器
        │   ├── PreviewPanel.jsx    # 3D 预览 + 控制台
        │   └── AIChatPanel.jsx     # AI 对话面板（含语音）
        ├── Robot3D/
        │   └── RobotViewer.jsx     # Three.js + urdf-loader 3D 查看器
        ├── Auth/
        │   └── AuthModal.jsx       # 登录 / 注册弹窗
        ├── Device/
        │   └── DevicePage.jsx      # 设备绑定 + 联机调试
        ├── Community/
        │   └── CommunityPage.jsx   # 社区（发布/浏览/点赞/评论）
        └── Feedback/
            └── FeedbackPage.jsx    # 反馈表单
```

---

## 🔌 接口预留说明

### 大模型接入（TRAE 大模型）
文件：`src/services/aiService.js` → `callLLM(prompt, history)`

当前为关键词匹配的占位实现。接入真实大模型时，替换为：

```js
export async function callLLM(prompt, history = []) {
  const res = await fetch('/api/llm', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, history })
  })
  const data = await res.json()
  return data.reply
}
```

### 实物机器人 WebSocket
文件：`src/services/websocketService.js`

默认连接 `ws://localhost:8765`。修改 `WS_URL` 常量为你的机器人 WebSocket 端点即可。消息协议示例：

```json
{ "type": "code", "code": "..." }   // 下发代码
{ "type": "cmd",  "cmd": "..." }    // 发送指令
```

### URDF 网格（Mesh）支持
当前 `RobotViewer` 仅支持 URDF 中的**基本几何体**（box / sphere / cylinder）。Microduck 即使用基本几何体构建。若需加载带 mesh 文件的 URDF，需扩展 `loadMeshCb` 并提供 mesh 资源。

---

## 📝 使用说明

1. **编程台**：在中间代码区编写机器人控制代码（示例语法 `robot.joint('name').angle(rad)` + `robot.wait(ms)`），点击「运行代码」或让 AI 帮你运行。
2. **3D 预览**：拖拽旋转视角，底部滑块手动调节关节；点击「导入 URDF」上传自定义机器人。
3. **AI 对话**：右侧面板输入文字或点击 🎤 语音对话；让 AI「运行代码」时会弹出确认卡片。
4. **我的机器人**：绑定实体设备，通过 WebSocket 联机下发代码。
5. **社区**：发布项目、点赞、评论。
6. **反馈**：提交 Bug 或建议。

---

## ⚠️ 注意事项

- 语音识别（SpeechRecognition）需要 Chrome / Edge 浏览器，且首次使用需授权麦克风。
- WebGL 3D 渲染需要浏览器支持 WebGL（现代浏览器均支持）。
- 原型数据仅存储在本地浏览器，清除浏览器数据会丢失账户与社区内容。
- 后续手机 APP 版本可基于当前 Web 代码通过 PWA / Capacitor 等方案移植。

---

## 📄 License

MIT
