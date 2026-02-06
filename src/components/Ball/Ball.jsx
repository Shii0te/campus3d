import { RigidBody } from '@react-three/rapier'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export default function Ball({ controlMode, onNearChange, onPositionChange }) {
  const body = useRef()
  const { camera } = useThree()

  const isNearRef = useRef(false)

  /* ===============================
     PROXIMITÉ + POSITION
  =============================== */
  useFrame(() => {
    if (!body.current) return

    const b = body.current.translation()
    const p = camera.position

    const dist = Math.hypot(
      b.x - p.x,
      b.y - p.y,
      b.z - p.z
    )

    const near = dist < 2

    // 🔔 notifier uniquement si changement
    if (near !== isNearRef.current) {
      isNearRef.current = near
      onNearChange?.(near)
    }

    // 📍 debug position (optionnel)
    onPositionChange?.({
      x: b.x,
      y: b.y,
      z: b.z
    })
  })

  /* ===============================
     TIR AU CLIC GAUCHE
  =============================== */
  useEffect(() => {
    const onMouseDown = (e) => {
      if (e.button !== 0) return
      if (controlMode !== 'player') return
      if (!isNearRef.current) return
      if (!body.current) return

      const dir = new THREE.Vector3()
      camera.getWorldDirection(dir)

      body.current.applyImpulse(
        { x: dir.x * 6, y: 1.6, z: dir.z * 6 },
        true
      )
    }

    window.addEventListener('mousedown', onMouseDown)
    return () => window.removeEventListener('mousedown', onMouseDown)
  }, [controlMode, camera])

  return (
    <RigidBody
      ref={body}
      name="ball"
      position={[-14, 3, -27]}
      colliders="ball"
      restitution={0.6}
      friction={0.8}
      mass={1}
      linearDamping={0.3}
      angularDamping={0.3}
    >
      <mesh castShadow receiveShadow>
        <sphereGeometry args={[0.4, 32, 32]} />
        <meshStandardMaterial color="#F2F2F2" />
      </mesh>
    </RigidBody>
  )
}
