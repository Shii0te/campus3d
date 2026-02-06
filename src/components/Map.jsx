import { useGLTF } from '@react-three/drei'
import { useEffect } from 'react'
import * as THREE from 'three'
import { RigidBody } from '@react-three/rapier'

export function Map() {
  const gltf = useGLTF('/iut-v1.glb')
  useGLTF.preload('/iut-v1.glb')

  /* -------- SETUP SCENE -------- */
  useEffect(() => {
    gltf.scene.traverse((obj) => {
      if (!obj.isMesh) return

      // Ombres
      obj.castShadow = true
      obj.receiveShadow = true

      // SOL
      if (obj.name?.toLowerCase().includes('sol')) {
        obj.userData.isGround = true
      }

      // COLLIDERS
      if (obj.name.startsWith('hitbox-')) {
        obj.userData.isCollider = true
        obj.visible = false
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

    </>
  )
}
