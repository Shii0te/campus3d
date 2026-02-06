import { useGLTF } from '@react-three/drei'
import { useEffect } from 'react'
import { TELEPORTS } from '../data/teleports'

export default function Interior({ buildingId }) {
  const config = TELEPORTS[buildingId?.toUpperCase()]
  if (!config || !config.glb) return null

  const gltf = useGLTF(config.glb)

  useEffect(() => {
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
        obj.frustumCulled = true
      }
    })
  }, [gltf])

  return <primitive object={gltf.scene} />
}
