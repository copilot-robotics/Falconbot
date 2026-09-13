// localStorage persistence helpers for Vibebots.
// Keys are namespaced with vb_ to avoid collisions.

const KEYS = {
  users: 'vb_users',
  current: 'vb_current_user',
  projects: 'vb_projects',
  feedback: 'vb_feedback'
}

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* ignore quota errors */
  }
}

export const loadUsers = () => read(KEYS.users, [])
export const saveUsers = (users) => write(KEYS.users, users)

export const getCurrentUser = () => read(KEYS.current, null)
export const setCurrentUser = (u) => write(KEYS.current, u)
export const clearCurrentUser = () => localStorage.removeItem(KEYS.current)

export const loadProjects = () => read(KEYS.projects, defaultProjects())
export const saveProjects = (p) => write(KEYS.projects, p)

export const loadFeedback = () => read(KEYS.feedback, [])
export const saveFeedback = (f) => write(KEYS.feedback, f)

// Seed a couple of demo community projects so the module isn't empty on first run.
function defaultProjects() {
  return [
    {
      id: 'p_seed_1',
      authorName: '小机器人迷',
      title: 'Microduck 摇头跳舞程序',
      description: '让 Microduck 跟着节拍左右摇头，附带 LED 灯效，适合入门。',
      code: `// 让 Microduck 跟着节奏摇摆
for (let i = 0; i < 8; i++) {
  robot.head.turn(-30)
  robot.wait(300)
  robot.head.turn(30)
  robot.wait(300)
}`,
      tags: ['Microduck', '入门'],
      likes: 24,
      likedBy: [],
      comments: [
        { id: 'c1', author: '码农小明', text: '太可爱了！', createdAt: Date.now() - 100000 }
      ],
      createdAt: Date.now() - 3600000
    },
    {
      id: 'p_seed_2',
      authorName: 'RoboKid',
      title: 'URDF 六足机器人行走',
      description: '导入自定义 URDF 六足机器人，实现三角步态行走。',
      code: `// 三角步态示例
robot.gait.triangle()
robot.move.forward(10)`,
      tags: ['URDF', '步态'],
      likes: 12,
      likedBy: [],
      comments: [],
      createdAt: Date.now() - 7200000
    }
  ]
}
