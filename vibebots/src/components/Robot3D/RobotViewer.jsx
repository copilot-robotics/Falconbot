import React, { useEffect, useRef, useState, useImperativeHandle, forwardRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import URDFLoader from 'urdf-loader'

/**
 * RobotViewer — Three.js + urdf-loader 3D robot preview.
 *
 * Features:
 *  - Loads the default Microduck URDF from /robots/microduck.urdf
 *  - Accepts user-uploaded URDF text via the `urdfText` prop
 *  - OrbitControls for drag-to-rotate / zoom
 *  - Exposes `setJointAngle(name, rad)` and `animate()` via ref for AI/code control
 *  - Ground grid + lights for a friendly look
 */
const RobotViewer = forwardRef(function RobotViewer({ urdfText, onJointsChange }, ref) {
  const mountRef = useRef(null)
  const stateRef = useRef({})
  const [joints, setJoints] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Initialize Three.js scene once
  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    const width = mount.clientWidth
    const height = mount.clientHeight

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0xf0f0f8)

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.01, 100)
    camera.position.set(1.2, 1.0, 1.4)

    // WebGL may be unavailable in some sandboxed/headless environments.
    // Fail gracefully instead of crashing the whole React tree.
    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch (e) {
      setError('当前环境不支持 WebGL，无法显示 3D 机器人预览。请使用支持 WebGL 的浏览器。')
      setLoading(false)
      return
    }
    renderer.setSize(width, height)
    renderer.setPixelRatio(window.devicePixelRatio)
    renderer.shadowMap.enabled = true
    mount.appendChild(renderer.domElement)

    // Lights
    const ambient = new THREE.AmbientLight(0xffffff, 0.6)
    scene.add(ambient)
    const dir = new THREE.DirectionalLight(0xffffff, 0.9)
    dir.position.set(2, 3, 2)
    dir.castShadow = true
    scene.add(dir)

    // Ground grid
    const grid = new THREE.GridHelper(4, 20, 0xccccdd, 0xe8e8f0)
    grid.position.y = -0.35
    scene.add(grid)

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.target.set(0, 0, 0)

    stateRef.current = { scene, camera, renderer, controls, robot: null, frameId: null }

    const animate = () => {
      stateRef.current.frameId = requestAnimationFrame(animate)
      controls.update()
      renderer.render(scene, camera)
    }
    animate()

    const onResize = () => {
      if (!mount) return
      const w = mount.clientWidth
      const h = mount.clientHeight
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    window.addEventListener('resize', onResize)
    stateRef.current.onResize = onResize

    return () => {
      cancelAnimationFrame(stateRef.current.frameId)
      window.removeEventListener('resize', onResize)
      controls.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement)
      }
    }
  }, [])

  // Load a URDF (either default Microduck or uploaded text)
  useEffect(() => {
    const { scene } = stateRef.current
    if (!scene) {
      // WebGL unavailable; nothing to attach to.
      setLoading(false)
      return
    }

    // Remove previous robot
    if (stateRef.current.robot) {
      scene.remove(stateRef.current.robot)
      stateRef.current.robot.traverse((o) => {
        if (o.geometry) o.geometry.dispose()
        if (o.material) {
          const mats = Array.isArray(o.material) ? o.material : [o.material]
          mats.forEach((m) => m.dispose())
        }
      })
      stateRef.current.robot = null
    }

    setLoading(true)
    setError(null)

    const loader = new URDFLoader()
    // Microduck uses only primitive geometries, so the path resolver is a no-op.
    // For URDFs with mesh files, the pathPrefix would point to the mesh directory.
    loader.loadMeshCb = (path, manager, done) => {
      // Unsupported mesh in this prototype (would need mesh asset upload).
      console.warn('URDF contains mesh references which are not supported in this prototype:', path)
      done(new THREE.BufferGeometry())
    }

    const buildRobot = (urdfString) => {
      try {
        const robot = loader.parse(urdfString)
        // Center & scale the robot so it fits the view
        const box = new THREE.Box3().setFromObject(robot)
        const center = box.getCenter(new THREE.Vector3())
        robot.position.sub(center)
        robot.position.y += (box.max.y - box.min.y) / 2 - 0.35
        scene.add(robot)
        stateRef.current.robot = robot

        // Collect joint info for the UI slider panel
        const jointList = Object.keys(robot.joints || {}).map((name) => ({
          name,
          jointType: robot.joints[name].jointType,
          angle: robot.joints[name].angle || 0,
          limit: robot.joints[name].limit || { lower: -Math.PI, upper: Math.PI }
        }))
        setJoints(jointList)
        onJointsChange && onJointsChange(jointList)
      } catch (e) {
        console.error(e)
        setError('URDF 解析失败: ' + e.message)
      } finally {
        setLoading(false)
      }
    }

    if (urdfText) {
      buildRobot(urdfText)
    } else {
      fetch('/robots/microduck.urdf')
        .then((r) => r.text())
        .then(buildRobot)
        .catch((e) => {
          setError('加载默认机器人失败: ' + e.message)
          setLoading(false)
        })
    }
  }, [urdfText, onJointsChange])

  // Imperative API for AI / code to control the robot
  useImperativeHandle(ref, () => ({
    setJointAngle(name, rad) {
      const robot = stateRef.current.robot
      if (robot && robot.joints && robot.joints[name]) {
        try {
          robot.joints[name].setJointValue(rad)
        } catch (e) {
          // Some joints may not support setJointValue; ignore.
        }
      }
    },
    // Apply a list of {name, angle} and animate smoothly
    animate(poses, duration = 1000) {
      const robot = stateRef.current.robot
      if (!robot) return
      const start = {}
      const end = {}
      poses.forEach((p) => {
        if (robot.joints[p.name]) {
          start[p.name] = robot.joints[p.name].angle || 0
          end[p.name] = p.angle
        }
      })
      const t0 = performance.now()
      const tick = () => {
        const t = Math.min((performance.now() - t0) / duration, 1)
        Object.keys(start).forEach((name) => {
          const v = start[name] + (end[name] - start[name]) * t
          try { robot.joints[name].setJointValue(v) } catch {}
        })
        if (t < 1) requestAnimationFrame(tick)
      }
      tick()
    },
    reset() {
      const robot = stateRef.current.robot
      if (!robot) return
      Object.keys(robot.joints || {}).forEach((name) => {
        try { robot.joints[name].setJointValue(0) } catch {}
      })
    },
    getJoints() {
      return stateRef.current.robot ? Object.keys(stateRef.current.robot.joints || {}) : []
    }
  }))

  // Slider handler for manual joint control
  const onSlider = (name, value) => {
    const robot = stateRef.current.robot
    if (robot && robot.joints[name]) {
      try {
        robot.joints[name].setJointValue(parseFloat(value))
      } catch {}
    }
  }

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <div ref={mountRef} style={{ width: '100%', height: '100%' }} />

      {loading && (
        <div style={overlayStyle}>
          <div className="vb-tag" style={{ background: '#fff', padding: '8px 14px' }}>
            正在加载机器人模型...
          </div>
        </div>
      )}

      {error && (
        <div style={overlayStyle}>
          <div style={{ background: '#fff', padding: '12px 16px', borderRadius: 8, color: 'var(--vb-danger)', maxWidth: 320 }}>
            {error}
          </div>
        </div>
      )}

      {joints.length > 0 && (
        <div style={{
          position: 'absolute', bottom: 10, left: 10, right: 10,
          background: 'rgba(255,255,255,0.92)', borderRadius: 8, padding: '8px 12px',
          backdropFilter: 'blur(4px)'
        }}>
          <div style={{ fontSize: 12, color: 'var(--vb-text-2)', marginBottom: 4, fontWeight: 600 }}>
            关节控制
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            {joints.filter((j) => j.jointType !== 'fixed').map((j) => (
              <div key={j.name} style={{ minWidth: 120 }}>
                <div style={{ fontSize: 11, color: 'var(--vb-text-2)' }}>{j.name}</div>
                <input
                  type="range"
                  min={j.limit.lower || -Math.PI}
                  max={j.limit.upper || Math.PI}
                  step={0.05}
                  defaultValue={0}
                  onChange={(e) => onSlider(j.name, e.target.value)}
                  style={{ width: '100%' }}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
})

const overlayStyle = {
  position: 'absolute', inset: 0, display: 'flex',
  alignItems: 'center', justifyContent: 'center', pointerEvents: 'none'
}

export default RobotViewer
