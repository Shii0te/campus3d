import { useFrame, useThree } from '@react-three/fiber'
import { useRef } from 'react'

export default function TeleportDetector({
  teleports,
  mode, // 'outside' | 'inside'
  currentBuilding, // { buildingId, doorId }
  onChange,
  radius = 2,
  checkInterval = 0.15
}) {
  const { camera } = useThree()
  const lastFound = useRef(null)
  const acc = useRef(0)
  const radiusSq = radius * radius

  useFrame((_, delta) => {
    acc.current += delta
    if (acc.current < checkInterval) return
    acc.current = 0

    if (!camera) return

    let found = null

    if (mode === 'outside') {
      // Cherche tous les points extérieurs
      for (const buildingId in teleports) {
        const building = teleports[buildingId]
        const doors = building.doors || {}

        for (const doorId in doors) {
          const tp = doors[doorId]
          const pos = tp.outside.position

          const dx = camera.position.x - pos[0]
          const dz = camera.position.z - pos[2]

          if (dx * dx + dz * dz < radiusSq) {
            found = {
              buildingId,
              doorId,
              type: 'outside',
              target: tp.inside
            }
            console.log('[TeleportDetector] Found outside:', found)
            break
          }
        }
        if (found) break
      }
    } else if (mode === 'inside' && currentBuilding) {
      // Cherche uniquement les points intérieurs du bâtiment actuel
      const building = teleports[currentBuilding.buildingId]
      const doors = building?.doors || {}

      for (const doorId in doors) {
        const tp = doors[doorId]
        const pos = tp.inside.position

        const dx = camera.position.x - pos[0]
        const dy = camera.position.y - pos[1]
        const dz = camera.position.z - pos[2]

        if (dx * dx + dy * dy + dz * dz < radiusSq) {
          found = {
            buildingId: currentBuilding.buildingId,
            doorId,
            type: 'inside',
            target: tp.outside
          }
          console.log('[TeleportDetector] Found inside:', found)
          break
        }
      }
    }

    if (found !== lastFound.current) {
      lastFound.current = found
      onChange(found)
    }
  })

  return null
}
