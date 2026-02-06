import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'

export default function GamepadController({ gamepadRef, enabled = true, sensitivity = 1 }) {
  const connectedRef = useRef(false)
  const prevInteractRef = useRef(false)

  useEffect(() => {
    const onConnect = (e) => {
      console.log('[Gamepad] Connectée:', e.gamepad.id)
      connectedRef.current = true
    }

    const onDisconnect = () => {
      console.log('[Gamepad] Déconnectée')
      connectedRef.current = false
    }

    window.addEventListener('gamepadconnected', onConnect)
    window.addEventListener('gamepaddisconnected', onDisconnect)

    // Vérifier si une manette est déjà connectée (important pour les manettes filaires)
    const checkExistingGamepads = () => {
      const gamepads = navigator.getGamepads()
      for (let i = 0; i < gamepads.length; i++) {
        if (gamepads[i]) {
          console.log('[Gamepad] Manette déjà connectée:', gamepads[i].id)
          connectedRef.current = true
          break
        }
      }
    }
    
    // Vérifier après un court délai pour laisser le navigateur initialiser
    setTimeout(checkExistingGamepads, 100)

    return () => {
      window.removeEventListener('gamepadconnected', onConnect)
      window.removeEventListener('gamepaddisconnected', onDisconnect)
    }
  }, [])

  useFrame(() => {
    if (!enabled) {
      // Reset quand désactivé
      gamepadRef.current = {
        moveX: 0,
        moveY: 0,
        lookX: 0,
        lookY: 0,
        jump: false,
        interact: false,
        sprint: false,
        boost: false,
        drift: false
      }
      return
    }

    const gamepads = navigator.getGamepads()
    const gp = gamepads[0]

    if (!gp) {
      connectedRef.current = false
      gamepadRef.current = {
        moveX: 0,
        moveY: 0,
        lookX: 0,
        lookY: 0,
        jump: false,
        interact: false,
        sprint: false,
        boost: false,
        drift: false
      }
      return
    }

    connectedRef.current = true

    const DEAD_ZONE = 0.15

    // Joystick gauche (déplacement/direction)
    const leftX = Math.abs(gp.axes[0]) > DEAD_ZONE ? gp.axes[0] : 0
    const leftY = Math.abs(gp.axes[1]) > DEAD_ZONE ? gp.axes[1] : 0

    // Joystick droit (caméra)
    const rightX = Math.abs(gp.axes[2]) > DEAD_ZONE ? gp.axes[2] : 0
    const rightY = Math.abs(gp.axes[3]) > DEAD_ZONE ? gp.axes[3] : 0

    // Boutons
    const aButton = gp.buttons[0]?.pressed    // A - Boost (voiture) / Saut (joueur)
    const bButton = gp.buttons[1]?.pressed    // B - Sortir/Interagir
    const startButton = gp.buttons[9]?.pressed // START - Pause
    const rb = gp.buttons[5]?.pressed         // RB - Drift
    const lt = gp.buttons[6]?.value           // LT (analogique) - Frein/Arrière
    const rt = gp.buttons[7]?.value           // RT (analogique) - Accélération

    // Debug : log quand B est pressé
    if (bButton && !gamepadRef.current.interact) {
      console.log('[Gamepad] B/Circle pressé')
    }

    // Mise à jour du ref partagé
    gamepadRef.current = {
      moveX: leftX,
      moveY: leftY,
      lookX: rightX * sensitivity * 300,
      lookY: rightY * sensitivity * 300,
      jump: aButton,        // Saut (joueur)
      interact: bButton,    // Interagir/Sortir
      pause: startButton,
      sprint: lt > 0.5,     // Sprint (joueur, via LT)
      boost: aButton,       // Boost (voiture, bouton A)
      drift: rb,            // Drift (voiture, RB)
      accelerate: rt,       // Accélération (voiture, RT analogique 0-1)
      brake: lt             // Frein/Arrière (voiture, LT analogique 0-1)
    }
  })

  return null
}
