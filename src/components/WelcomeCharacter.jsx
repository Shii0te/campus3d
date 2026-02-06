import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useRef, useLayoutEffect } from 'react'
import * as THREE from 'three'

export default function WelcomeCharacter({ position = [-17.32, -3, -35.15], rotation = 0, onNearby, isDialogActive = false }) {
  const { scene } = useGLTF('/perso.glb')
  useGLTF.preload('/perso.glb')
  const groupRef = useRef()
  const timeRef = useRef(0)

  // Activer les ombres sur le modèle
  useLayoutEffect(() => {
    scene.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow = true
        obj.receiveShadow = true
      }
    })
  }, [scene])

  useFrame((state, delta) => {
    if (!groupRef.current) return
    
    timeRef.current += delta
    
    // Animation de flottaison (comme un Mii)
    const floatY = Math.sin(timeRef.current * 2) * 0.15 // Amplitude de 0.15 unités
    const bobble = Math.sin(timeRef.current * 3) * 0.05 // Petit balancement
    
    groupRef.current.position.y = position[1] + floatY
    
    // Rotation - Suivre le joueur pendant le dialogue
    if (isDialogActive) {
      // Calculer l'angle pour faire face à la caméra
      const camera = state.camera
      const dx = camera.position.x - groupRef.current.position.x
      const dz = camera.position.z - groupRef.current.position.z
      const targetRotation = Math.atan2(dx, dz) - Math.PI / 2
      
      // Transition smooth vers la rotation cible
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotation,
        delta * 5
      )
    } else {
      // Animation normale de balancement
      groupRef.current.rotation.y = rotation + Math.sin(timeRef.current * 0.5) * 0.2 + bobble
    }
    
    // Détection de proximité avec la caméra
    const camera = state.camera
    const distance = groupRef.current.position.distanceTo(camera.position)
    
    if (distance < 3 && onNearby) {
      onNearby(true)
    } else if (distance >= 3 && onNearby) {
      onNearby(false)
    }
  })

  return (
    <group ref={groupRef} position={[position[0], position[1], position[2]]}>
      <primitive object={scene} scale={1} />
    </group>
  )
}
