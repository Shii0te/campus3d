import { useGLTF } from '@react-three/drei'
import { useLayoutEffect } from 'react'
import { TELEPORTS } from '../data/teleports'

export default function Interior({ buildingId }) {
  const config = TELEPORTS[buildingId?.toUpperCase()]
  if (!config || !config.glb) return null

  const gltf = useGLTF(config.glb)

  useLayoutEffect(() => {
    if (!gltf?.scene) return

    gltf.scene.traverse((obj) => {
      if (obj.isMesh) {
        obj.matrixAutoUpdate = false
        obj.updateMatrix()
        if (obj.castShadow !== undefined) obj.castShadow = false
        if (obj.receiveShadow !== undefined) obj.receiveShadow = false

        const name = (obj.name || '').toLowerCase()
        if (name.includes('ground') || name.includes('floor') || obj.userData?.isGround) {
          obj.userData.isGround = true
        }
        
        // Cacher les hitboxes dans les intérieurs aussi
        if (name.startsWith('hitbox-')) {
          obj.userData.isCollider = true
          obj.visible = false
          if (obj.material) {
            obj.material.opacity = 0
            obj.material.transparent = true
            obj.material.colorWrite = false
          }
          obj.renderOrder = -999
        }
        
        obj.frustumCulled = true
      }
    })
  }, [gltf])

  return <primitive object={gltf.scene} />
}
