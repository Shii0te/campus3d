import { useEffect, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

export function useBallInteraction({ ballRef, controlMode }) {
  const { camera } = useThree()
  const [held, setHeld] = useState(false)

  // Positionner la balle devant les bras
  useFrame(() => {
    if (!held || !ballRef.current) return

    const offset = new THREE.Vector3(0, -0.25, -1)
    offset.applyQuaternion(camera.quaternion)
    offset.add(camera.position)

    ballRef.current.setNextKinematicTranslation(offset)
  })

  useEffect(() => {
    const onMouseDown = (e) => {
      if (e.button !== 0) return
      if (controlMode === 'car') return
      if (!ballRef.current) return

      setHeld(true)
      ballRef.current.setBodyType('kinematicPosition')
    }

    const onMouseUp = () => {
      if (!held || !ballRef.current) return

      setHeld(false)
      ballRef.current.setBodyType('dynamic')

      const dir = new THREE.Vector3()
      camera.getWorldDirection(dir)

      ballRef.current.applyImpulse(
        {
          x: dir.x * 5,
          y: 2,
          z: dir.z * 5,
        },
        true
      )
    }

    window.addEventListener('mousedown', onMouseDown)
    window.addEventListener('mouseup', onMouseUp)

    return () => {
      window.removeEventListener('mousedown', onMouseDown)
      window.removeEventListener('mouseup', onMouseUp)
    }
  }, [held, controlMode])
}
