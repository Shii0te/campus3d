import { useGLTF } from '@react-three/drei'
import { useLayoutEffect } from 'react'
import * as THREE from 'three'
import { RigidBody } from '@react-three/rapier'
import WelcomeCharacter from './WelcomeCharacter'

export function Map({ onNearWelcomeCharacter, welcomeDialogActive }) {
  const gltf = useGLTF('/iut-v1.glb')
  useGLTF.preload('/iut-v1.glb')

  /* -------- SETUP SCENE (synchrone avant rendu) -------- */
  useLayoutEffect(() => {
    gltf.scene.traverse((obj) => {
      if (!obj.isMesh) return

      // Ombres
      obj.castShadow = true
      obj.receiveShadow = true

      // SOL
      if (obj.name?.toLowerCase().includes('sol')) {
        obj.userData.isGround = true
      }

      // COLLIDERS - on les cache immédiatement et complètement
      if (obj.name.startsWith('hitbox-')) {
        obj.userData.isCollider = true
        obj.visible = false
        // Rendre l'objet complètement invisible
        if (obj.material) {
          obj.material.opacity = 0
          obj.material.transparent = true
          obj.material.colorWrite = false
        }
        // Désactiver le rendu
        obj.renderOrder = -999
      }

      // Stylisation
      if (obj.material) {
        obj.material.roughness = 0.9
        obj.material.metalness = 0
      }
    })
  }, [gltf])

  return (
    <>
      {/* VISUEL (sans collider) */}
      <RigidBody type="fixed" colliders={false}>
        <primitive object={gltf.scene} />
      </RigidBody>

      {/* HITBOXES SIMPLES */}
      {gltf.scene.children
        .filter(o => o.name.startsWith('hitbox-'))
        .map((o, i) => (
          <RigidBody
            key={i}
            type="fixed"
            colliders="cuboid"
            position={o.position}
            rotation={o.rotation}
            scale={o.scale}
          />
        ))}

      {/* PERSONNAGE DE BIENVENUE */}
      <WelcomeCharacter 
        position={[-17.32, -3.75, -35.15]} 
        rotation={-2.5 * Math.PI / 4}
        onNearby={onNearWelcomeCharacter}
        isDialogActive={welcomeDialogActive}
      />

    </>
  )
}
