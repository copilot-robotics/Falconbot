import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { loadUsers, saveUsers, getCurrentUser, setCurrentUser, clearCurrentUser, loadProjects, saveProjects, loadFeedback, saveFeedback } from '../services/storage.js'

const AppContext = createContext(null)

// Central application state: authentication, user profile, points, navigation,
// community projects and feedback. Persisted via localStorage (see storage.js).
export function AppProvider({ children }) {
  const [user, setUser] = useState(null)
  const [view, setView] = useState('ide') // ide | community | feedback | device
  const [projects, setProjects] = useState([])
  const [feedbackList, setFeedbackList] = useState([])

  // Restore session on mount
  useEffect(() => {
    const u = getCurrentUser()
    if (u) setUser(u)
    setProjects(loadProjects())
    setFeedbackList(loadFeedback())
  }, [])

  // ===== Auth =====
  const register = useCallback(({ username, password }) => {
    const users = loadUsers()
    if (users.find((u) => u.username === username)) {
      return { ok: false, msg: '用户名已被注册' }
    }
    const newUser = {
      id: `u_${Date.now()}`,
      username,
      password, // demo only — plain storage
      points: 0,
      level: 1,
      createdAt: Date.now(),
      devices: []
    }
    users.push(newUser)
    saveUsers(users)
    setCurrentUser(newUser)
    setUser(newUser)
    return { ok: true }
  }, [])

  const login = useCallback(({ username, password }) => {
    const users = loadUsers()
    const u = users.find((x) => x.username === username && x.password === password)
    if (!u) return { ok: false, msg: '用户名或密码错误' }
    setCurrentUser(u)
    setUser(u)
    return { ok: true }
  }, [])

  const logout = useCallback(() => {
    clearCurrentUser()
    setUser(null)
  }, [])

  // Add points and level up automatically
  const addPoints = useCallback((amount) => {
    setUser((prev) => {
      if (!prev) return prev
      const points = prev.points + amount
      const level = Math.floor(points / 100) + 1
      const updated = { ...prev, points, level }
      const users = loadUsers().map((u) => (u.id === updated.id ? updated : u))
      saveUsers(users)
      setCurrentUser(updated)
      return updated
    })
  }, [])

  // ===== Device binding =====
  const bindDevice = useCallback((device) => {
    setUser((prev) => {
      if (!prev) return prev
      const devices = [...prev.devices, { ...device, id: `d_${Date.now()}`, boundAt: Date.now() }]
      const updated = { ...prev, devices }
      const users = loadUsers().map((u) => (u.id === updated.id ? updated : u))
      saveUsers(users)
      setCurrentUser(updated)
      return updated
    })
  }, [])

  const unbindDevice = useCallback((deviceId) => {
    setUser((prev) => {
      if (!prev) return prev
      const devices = prev.devices.filter((d) => d.id !== deviceId)
      const updated = { ...prev, devices }
      const users = loadUsers().map((u) => (u.id === updated.id ? updated : u))
      saveUsers(users)
      setCurrentUser(updated)
      return updated
    })
  }, [])

  // ===== Community projects =====
  const addProject = useCallback((project) => {
    const newProject = {
      id: `p_${Date.now()}`,
      authorId: user?.id,
      authorName: user?.username || '匿名',
      likes: 0,
      likedBy: [],
      comments: [],
      createdAt: Date.now(),
      ...project
    }
    setProjects((prev) => {
      const next = [newProject, ...prev]
      saveProjects(next)
      return next
    })
    return newProject
  }, [user])

  const toggleLike = useCallback((projectId) => {
    if (!user) return
    setProjects((prev) => {
      const next = prev.map((p) => {
        if (p.id !== projectId) return p
        const liked = p.likedBy.includes(user.id)
        return liked
          ? { ...p, likes: p.likes - 1, likedBy: p.likedBy.filter((id) => id !== user.id) }
          : { ...p, likes: p.likes + 1, likedBy: [...p.likedBy, user.id] }
      })
      saveProjects(next)
      return next
    })
  }, [user])

  const addComment = useCallback((projectId, text) => {
    if (!user || !text.trim()) return
    setProjects((prev) => {
      const next = prev.map((p) =>
        p.id === projectId
          ? {
              ...p,
              comments: [
                ...p.comments,
                { id: `c_${Date.now()}`, author: user.username, text, createdAt: Date.now() }
              ]
            }
          : p
      )
      saveProjects(next)
      return next
    })
  }, [user])

  // ===== Feedback =====
  const submitFeedback = useCallback((data) => {
    const item = {
      id: `f_${Date.now()}`,
      author: user?.username || '匿名',
      createdAt: Date.now(),
      status: '待处理',
      ...data
    }
    setFeedbackList((prev) => {
      const next = [item, ...prev]
      saveFeedback(next)
      return next
    })
    return item
  }, [user])

  const value = {
    user,
    register,
    login,
    logout,
    addPoints,
    bindDevice,
    unbindDevice,
    view,
    setView,
    projects,
    addProject,
    toggleLike,
    addComment,
    feedbackList,
    submitFeedback
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
