import { Canvas, useThree, useFrame } from '@react-three/fiber'
import { Stats, AdaptiveDpr, PerformanceMonitor } from '@react-three/drei'
import { useEffect, useRef, useState, useCallback } from 'react'
import { Physics } from '@react-three/rapier'
import { Suspense } from 'react'
import LoadingScreen from '../../components/LoadingScreen'

import { Map } from '../../components/Map'
import { Player } from '../../components/Player'
import { Car } from '../../components/Car/Car'
import MobileControls from '../../components/MobileControls'
import BugReport from '../../components/BugReport/BugReport'
import TeleportDetector from '../../components/TeleportDetector'
import Interior from '../../components/Interior'
import { TELEPORTS } from '../../data/teleports'
import GamepadController from '../../components/GamepadController'

import '../../styles/game.css'

export default function Game({ autoLock, onAutoLockDone, onMainMenu }) {

    const safeExitPointerLock = () => {
        try {
            if (document.pointerLockElement) {
                document.exitPointerLock()
            }
        } catch { }
    }

    const [worldReady, setWorldReady] = useState(true)
    const [showBug, setShowBug] = useState(false)
    const [nearBall, setNearBall] = useState(false)
    const [nearWelcomeCharacter, setNearWelcomeCharacter] = useState(false)
    const [welcomeDialogActive, setWelcomeDialogActive] = useState(false)
    const [displayedText, setDisplayedText] = useState('')
    const [playerPos, setPlayerPos] = useState({ x: 0, y: 0, z: 0 })

    const canvasRef = useRef()
    const [hasControl, setHasControl] = useState(false)
    const [paused, setPaused] = useState(false)
    const pausedRef = useRef(false)

    // Sync pausedRef avec paused
    useEffect(() => {
        pausedRef.current = paused
        if (paused) {
            setMenuIndex(-1) // Reset à la sensibilité quand on ouvre le menu
        }
    }, [paused])

    const [sensitivity, setSensitivity] = useState(0.005)
    const [inputMode, setInputMode] = useState('keyboard') // 'keyboard' | 'gamepad'
    const playerRef = useRef(null)
    const carRef = useRef()
    const [nearCar, setNearCar] = useState(false)
    const exitCarPoseRef = useRef(null)

    // Navigation dans le menu
    const [menuIndex, setMenuIndex] = useState(-1) // -1 = sensibilité, 0+ = boutons

    const teleportPlayer = useCallback((pos, rot) => {
        playerRef.current?.teleport(pos, rot)
    }, [])

    const [worldColliders, setWorldColliders] = useState({
        ground: [],
        walls: []
    })

    function isRealMobile() {
        if (typeof navigator === 'undefined' || typeof window === 'undefined') {
            return false
        }

        if (navigator.userAgentData?.mobile === true) {
            return true
        }

        const ua = navigator.userAgent
        const isMobileUA = /Android|iPhone|iPad|iPod/i.test(ua)

        const isTouchMobile =
            navigator.maxTouchPoints > 0 &&
            /iPhone|iPad|iPod|Android/i.test(ua)

        return isMobileUA || isTouchMobile
    }

    const [isTouch] = useState(() => isRealMobile())

    const touchRef = useRef({
        moveX: 0,
        moveY: 0,
        lookDX: 0,
        lookDY: 0,
        jump: false,
        sprint: false,
        interact: false,
        boost: false,
        drift: false
    })

    const gamepadRef = useRef({
        moveX: 0,
        moveY: 0,
        lookX: 0,
        lookY: 0,
        jump: false,
        interact: false,
        pause: false,
        sprint: false,
        boost: false,
        drift: false
    })

    const prevPauseRef = useRef(false)
    const prevInteractRef = useRef(false)
    const prevWelcomeInteractRef = useRef(false)
    const prevMenuUpRef = useRef(false)
    const prevMenuDownRef = useRef(false)
    const prevMenuSelectRef = useRef(false)
    const prevMenuLeftRef = useRef(false)
    const prevMenuRightRef = useRef(false)

    function WorldColliders({ onReady }) {
        const { scene } = useThree()
        const prevCount = useRef(0)
        const scan = useCallback(() => {
            const ground = []
            const walls = []

            scene.traverse((obj) => {
                if (!obj.isObject3D) return
                if (obj.userData?.isGround) ground.push(obj)
                if (obj.userData?.isCollider) walls.push(obj)
            })

            onReady({ ground, walls })
        }, [scene, onReady])

        useEffect(() => {
            scan()
            prevCount.current = scene.children.length
        }, [scan, scene])

        useFrame(() => {
            if (scene.children.length !== prevCount.current) {
                prevCount.current = scene.children.length
                scan()
            }
        })

        return null
    }

    function PlayerPositionTracker({ onChange }) {
        const { camera } = useThree()

        useFrame(() => {
            onChange({
                x: camera.position.x,
                y: camera.position.y,
                z: camera.position.z
            })
        })

        return null
    }

    const goMainMenu = () => {
        setPaused(false)
        if (document.pointerLockElement) {
            document.exitPointerLock()
        }
        onMainMenu?.()
        window.location.reload();
    }

    const restart = () => {
        setWorldReady(false)
        playerRef.current?.reset()
        setPaused(false)
        if (!isTouch) canvasRef.current?.requestPointerLock?.()

        // Attendre que les colliders soient prêts avant de réactiver la physique
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                setWorldReady(true)
            })
        })
    }

    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return

        if (isTouch) {
            setHasControl(true)
            return
        }

        const requestLock = () => {
            if (!pausedRef.current && document.pointerLockElement !== canvas) {
                canvas.requestPointerLock()
            }
        }

        const onLockChange = () => {
            const locked = document.pointerLockElement === canvas
            setHasControl(locked)
            if (!locked) setPaused(true)
        }

        const onKeyDown = (e) => {
            // Ignore si on tape dans un input/textarea
            const isTyping = document.activeElement?.tagName === 'INPUT' ||
                document.activeElement?.tagName === 'TEXTAREA'

            if (e.code === 'KeyP' && !isTyping) {
                e.preventDefault()
                setPaused(true)
                document.exitPointerLock()
            }
        }

        if (autoLock) {
            canvas.requestPointerLock()
            onAutoLockDone?.()
        }

        canvas.addEventListener('click', requestLock)
        document.addEventListener('pointerlockchange', onLockChange)
        window.addEventListener('keydown', onKeyDown)

        return () => {
            canvas.removeEventListener('click', requestLock)
            document.removeEventListener('pointerlockchange', onLockChange)
            window.removeEventListener('keydown', onKeyDown)
        }
    }, [autoLock, onAutoLockDone, isTouch])

    const resume = () => {
        setPaused(false)
        if (!isTouch) canvasRef.current?.requestPointerLock?.()
    }

    const [inputState, setInputState] = useState({
        forward: false,
        backward: false,
        left: false,
        right: false,
        sprint: false,
        jump: false,
        mouseLeft: false,
        mouseRight: false
    })

    const [controlMode, setControlMode] = useState('player')

    const [mode, setMode] = useState('outside')
    const [currentBuilding, setCurrentBuilding] = useState(null)
    const [nearTeleport, setNearTeleport] = useState(null)
    const [showLoading, setShowLoading] = useState(true)
    const [pendingTeleport, setPendingTeleport] = useState(null)

    const executeTeleport = useCallback((tp) => {
        setWorldReady(false)

        if (tp.type === 'outside') {
            setMode('inside')
            setCurrentBuilding({
                buildingId: tp.buildingId,
                doorId: tp.doorId
            })
        } else {
            setMode('outside')
            setCurrentBuilding(null)
        }

        teleportPlayer(tp.target.position, tp.target.rotation)

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                setWorldReady(true)
                setPaused(false)
            })
        })
    }, [teleportPlayer])

    const handleLoadingComplete = useCallback(() => {
        if (pendingTeleport) {
            executeTeleport(pendingTeleport)
            setPendingTeleport(null)
        }
        // Ne pas setShowLoading(false) ici, le fade-out le gère
        setTimeout(() => {
            setShowLoading(false)
        }, 600) // Après l'animation fade-out (500ms + marge)
    }, [pendingTeleport, executeTeleport])

    useEffect(() => {
        const onKeyDown = (e) => {
            if (e.code !== 'KeyE') return
            if (paused) return // ✅ Déjà présent, mais important
            if (controlMode !== 'player') return
            if (!nearTeleport) return

            // Démarrer le chargement
            setPendingTeleport(nearTeleport)
            setShowLoading(true)
        }

        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
    }, [paused, controlMode, nearTeleport])

    // Interaction avec le personnage de bienvenue
    useEffect(() => {
        const onKeyDown = (e) => {
            if (e.code !== 'KeyE') return
            if (paused) return
            if (controlMode !== 'player') return
            if (!nearWelcomeCharacter) return

            // Démarrer le dialogue
            if (!welcomeDialogActive) {
                setWelcomeDialogActive(true)
                setDisplayedText('')
            }
        }

        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
    }, [paused, controlMode, nearWelcomeCharacter, welcomeDialogActive])

    // Interaction gamepad avec le personnage de bienvenue
    useEffect(() => {
        if (paused || controlMode !== 'player' || !nearWelcomeCharacter) return

        const checkGamepad = () => {
            const g = gamepadRef.current
            if (!g) return

            const risingInteract = !!(g.interact && !prevWelcomeInteractRef.current)
            prevWelcomeInteractRef.current = !!g.interact

            if (risingInteract && !welcomeDialogActive) {
                setWelcomeDialogActive(true)
                setDisplayedText('')
            }
        }

        const interval = setInterval(checkGamepad, 100)
        return () => clearInterval(interval)
    }, [paused, controlMode, nearWelcomeCharacter, welcomeDialogActive])

    // Effet typewriter pour le dialogue
    useEffect(() => {
        if (!welcomeDialogActive) return

        const fullText = "Tu te trouves ici au cœur du campus, un lieu où les idées prennent forme et où les projets deviennent réalité. Que tu sois là pour découvrir les bâtiments, explorer les formations ou simplement te repérer, prends le temps d’observer autour de toi. Chaque espace a son histoire, chaque salle a vu passer des étudiants, des projets, des réussites… et parfois quelques nuits blanches. Avance, explore, entre dans les bâtiments et fais comme chez toi: ici, c’est aussi ton campus."
        let currentIndex = 0

        const interval = setInterval(() => {
            if (currentIndex <= fullText.length) {
                setDisplayedText(fullText.substring(0, currentIndex))
                currentIndex++
            } else {
                clearInterval(interval)
            }
        }, 20) // 20ms entre chaque caractère

        return () => clearInterval(interval)
    }, [welcomeDialogActive])

    // Réinitialiser le dialogue quand on s'éloigne
    useEffect(() => {
        if (!nearWelcomeCharacter && welcomeDialogActive) {
            setWelcomeDialogActive(false)
            setDisplayedText('')
        }
    }, [nearWelcomeCharacter, welcomeDialogActive])

    // Navigation dans le menu avec manette/clavier
    useEffect(() => {
        if (!paused) return

        const menuItemsCount = showBug ? 1 : 5 // Reprendre, Menu principal, Signaler bug, Reset, Changer mode

        const handleMenuNavigation = () => {
            const gamepads = navigator.getGamepads()
            const gp = gamepads[0]

            if (gp) {
                // D-pad ou joystick gauche pour naviguer
                const up = gp.buttons[12]?.pressed || gp.axes[1] < -0.5
                const down = gp.buttons[13]?.pressed || gp.axes[1] > 0.5
                const left = gp.buttons[14]?.pressed || gp.axes[0] < -0.5
                const right = gp.buttons[15]?.pressed || gp.axes[0] > 0.5
                const aButton = gp.buttons[0]?.pressed // A pour valider

                if (up && !prevMenuUpRef.current) {
                    setMenuIndex(prev => Math.max(-1, prev - 1))
                }
                if (down && !prevMenuDownRef.current) {
                    setMenuIndex(prev => Math.min(menuItemsCount - 1, prev + 1))
                }

                // Ajuster la sensibilité si on est sur le slider (index -1)
                if (menuIndex === -1) {
                    if (left && !prevMenuLeftRef.current) {
                        setSensitivity(prev => Math.max(0.001, prev - 0.001))
                    }
                    if (right && !prevMenuRightRef.current) {
                        setSensitivity(prev => Math.min(0.02, prev + 0.001))
                    }
                }

                if (aButton && !prevMenuSelectRef.current && menuIndex >= 0) {
                    triggerMenuAction(menuIndex)
                }

                prevMenuUpRef.current = up
                prevMenuDownRef.current = down
                prevMenuLeftRef.current = left
                prevMenuRightRef.current = right
                prevMenuSelectRef.current = aButton
            }
        }

        const onKeyDown = (e) => {
            if (e.code === 'ArrowUp') {
                e.preventDefault()
                setMenuIndex(prev => Math.max(-1, prev - 1))
            } else if (e.code === 'ArrowDown') {
                e.preventDefault()
                setMenuIndex(prev => Math.min(menuItemsCount - 1, prev + 1))
            } else if (e.code === 'ArrowLeft' && menuIndex === -1) {
                e.preventDefault()
                setSensitivity(prev => Math.max(0.001, prev - 0.001))
            } else if (e.code === 'ArrowRight' && menuIndex === -1) {
                e.preventDefault()
                setSensitivity(prev => Math.min(0.02, prev + 0.001))
            } else if ((e.code === 'Enter' || e.code === 'Space') && menuIndex >= 0) {
                e.preventDefault()
                triggerMenuAction(menuIndex)
            }
        }

        const interval = setInterval(handleMenuNavigation, 100)
        window.addEventListener('keydown', onKeyDown)

        return () => {
            clearInterval(interval)
            window.removeEventListener('keydown', onKeyDown)
        }
    }, [paused, menuIndex, showBug])

    const triggerMenuAction = (index) => {
        if (showBug) {
            setShowBug(false)
            return
        }

        switch (index) {
            case 0: resume(); break
            case 1: goMainMenu(); break
            case 2: setShowBug(true); break
            case 3: restart(); break
            case 4: // Toggle input mode
                setInputMode(prev => prev === 'keyboard' ? 'gamepad' : 'keyboard')
                break
        }
    }

    const handleTeleport = (tp) => {
        setWorldReady(false)

        if (tp.type === 'outside') {
            setMode('inside')
            setCurrentBuilding({
                buildingId: tp.buildingId,
                doorId: tp.doorId
            })
        } else {
            setMode('outside')
            setCurrentBuilding(null)
        }

        teleportPlayer(tp.target.position, tp.target.rotation)

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                setWorldReady(true)
                setPaused(false)
            })
        })
    }

    return (
        <div className="game-root">
            {/* Écran de chargement */}
            {showLoading && (
                <LoadingScreen
                    onComplete={handleLoadingComplete}
                />
            )}

            {hasControl && !paused && <div className="crosshair" />}

            {paused && (
                <div className="pause-overlay">
                    <div className="pause-panel">
                        <h1 className="pause-title">PAUSE</h1>

                        <div className={`pause-setting ${inputMode === 'gamepad' && menuIndex === -1 ? 'menu-selected' : ''}`}>
                            <span>SENSIBILITÉ</span>
                            <input
                                type="range"
                                min="0.001"
                                max="0.02"
                                step="0.001"
                                value={sensitivity}
                                onChange={(e) => setSensitivity(parseFloat(e.target.value))}
                            />
                        </div>

                        <div className="pause-setting">
                            <span>MODE DE CONTRÔLE</span>
                            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                                <button
                                    className={`btn ${inputMode === 'keyboard' ? 'primary' : ''}`}
                                    onClick={() => setInputMode('keyboard')}
                                >
                                    ⌨️ Clavier
                                </button>
                                <button
                                    className={`btn ${inputMode === 'gamepad' ? 'primary' : ''}`}
                                    onClick={() => setInputMode('gamepad')}
                                >
                                    🎮 Manette
                                </button>
                            </div>
                        </div>

                        <div className="pause-actions">
                            {!showBug && (
                                <>
                                    <button
                                        className={`btn primary ${inputMode === 'gamepad' && menuIndex === 0 ? 'menu-selected' : ''}`}
                                        onClick={resume}
                                    >
                                        Reprendre
                                    </button>
                                    <button
                                        className={`btn ${inputMode === 'gamepad' && menuIndex === 1 ? 'menu-selected' : ''}`}
                                        onClick={goMainMenu}
                                    >
                                        Menu principal
                                    </button>
                                </>
                            )}
                            {showBug && <BugReport onBack={() => setShowBug(false)} context={{ page: 'game', mode: controlMode }} />}

                            <button
                                className={`btn ${inputMode === 'gamepad' && menuIndex === 2 ? 'menu-selected' : ''}`}
                                onClick={() => setShowBug(true)}
                            >
                                Signaler un bug
                            </button>
                            {!showBug && (
                                <>
                                    <button
                                        className={`btn ghost ${inputMode === 'gamepad' && menuIndex === 3 ? 'menu-selected' : ''}`}
                                        onClick={restart}
                                    >
                                        Réinitialiser la position
                                    </button>
                                    <button
                                        className={`btn ${inputMode === 'gamepad' && menuIndex === 4 ? 'menu-selected' : ''}`}
                                        onClick={() => setInputMode(prev => prev === 'keyboard' ? 'gamepad' : 'keyboard')}
                                    >
                                        Changer mode: {inputMode === 'keyboard' ? '🎮' : '⌨️'}
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {!isTouch && !paused && hasControl && inputMode === 'keyboard' && (
                <div className="hud">
                    <div className="hud-move">
                        <div className="hud-keys">
                            <div className="key-row">
                                <span className={`key ${inputState.forward ? 'active' : ''}`}>Z/W</span>
                            </div>

                            <div className="key-row">
                                <span className={`key ${inputState.left ? 'active' : ''}`}>Q/A</span>
                                <span className={`key ${inputState.backward ? 'active' : ''}`}>S</span>
                                <span className={`key ${inputState.right ? 'active' : ''}`}>D</span>
                            </div>

                            <div className="hud-extra">
                                <span className={`key wide ${inputState.sprint ? 'active' : ''}`}>
                                    SHIFT
                                </span>
                                <span className={`key wide ${inputState.jump ? 'active' : ''}`}>
                                    ESPACE
                                </span>
                            </div>
                        </div>
                        <div className="mouse">
                            <div className="hud-mouse">
                                <span className={`key mouseG ${inputState.mouseLeft ? 'active' : ''}`}> G</span>
                                <span className={`key mouseR ${inputState.mouseRight ? 'active' : ''}`}> D</span>
                            </div>
                            <span className={`key wide mouseBody`}></span>
                        </div>
                    </div>

                    <div className="hud-menu">
                        <span className="key">P</span>
                        <span className="hud-label">Menu</span>
                    </div>

                    <div className="hud-status">
                        <span className={`status ${inputState.sprint ? 'on' : ''}`}>🏃</span>
                        <span className={`status ${inputState.jump ? 'on' : ''}`}>⬆️</span>
                    </div>
                </div>
            )}

            {!isTouch && !paused && hasControl && inputMode === 'gamepad' && controlMode === 'player' && (
                <div className="hud">
                    <div className="hud-gamepad">
                        <div className="gamepad-control">
                            <span className="key gamepad-icon">🕹️</span>
                            <span className="gamepad-label">Gauche : Déplacement</span>
                        </div>
                        <div className="gamepad-control">
                            <span className="key gamepad-icon">🕹️</span>
                            <span className="gamepad-label">Droit : Caméra</span>
                        </div>
                        <div className="gamepad-control">
                            <span className="key">A</span>
                            <span className="gamepad-label">Saut</span>
                        </div>
                        <div className="gamepad-control">
                            <span className="key">B</span>
                            <span className="gamepad-label">Interagir</span>
                        </div>
                        <div className="gamepad-control">
                            <span className="key">LT</span>
                            <span className="gamepad-label">Sprint</span>
                        </div>
                        <div className="gamepad-control">
                            <span className="key">RT</span>
                            <span className="gamepad-label">Boost</span>
                        </div>
                    </div>

                    <div className="hud-menu">
                        <span className="key">START</span>
                        <span className="hud-label">Menu</span>
                    </div>
                </div>
            )}

            {!isTouch && !paused && hasControl && inputMode === 'gamepad' && controlMode === 'car' && (
                <div className="hud">
                    <div className="hud-gamepad">
                        <div className="gamepad-control">
                            <span className="key gamepad-icon">🕹️</span>
                            <span className="gamepad-label">Gauche : Direction</span>
                        </div>
                        <div className="gamepad-control">
                            <span className="key gamepad-icon">🕹️</span>
                            <span className="gamepad-label">Droit : Caméra</span>
                        </div>
                        <div className="gamepad-control">
                            <span className="key">RT</span>
                            <span className="gamepad-label">Accélérer</span>
                        </div>
                        <div className="gamepad-control">
                            <span className="key">LT</span>
                            <span className="gamepad-label">Freiner / Reculer</span>
                        </div>
                        <div className="gamepad-control">
                            <span className="key">A</span>
                            <span className="gamepad-label">Boost</span>
                        </div>
                        <div className="gamepad-control">
                            <span className="key">RB</span>
                            <span className="gamepad-label">Drift</span>
                        </div>
                        <div className="gamepad-control">
                            <span className="key">B</span>
                            <span className="gamepad-label">Sortir</span>
                        </div>
                    </div>

                    <div className="hud-menu">
                        <span className="key">START</span>
                        <span className="hud-label">Menu</span>
                    </div>
                </div>
            )}

            {!paused && !showLoading && controlMode === 'player' && nearTeleport && (
                <div className="enter-prompt car-prompt">
                    {nearTeleport.type === 'outside'
                        ? (inputMode === 'gamepad' ? 'B pour entrer' : (isTouch ? 'ENTRER' : 'E pour entrer'))
                        : (inputMode === 'gamepad' ? 'B pour sortir' : (isTouch ? 'SORTIR' : 'E pour sortir'))
                    }
                </div>
            )}

            <div className="debug-pos">
                <strong>Joueur</strong><br />
                x: {playerPos.x.toFixed(2)}
                y: {playerPos.y.toFixed(2)}
                z: {playerPos.z.toFixed(2)}
            </div>

            {!paused && !showLoading && controlMode === 'player' && nearCar && (
                <div className="car-prompt">
                    {inputMode === 'gamepad'
                        ? 'B pour conduire'
                        : (isTouch ? 'appuie sur ENTRER pour conduire' : 'appuie sur E pour conduire')
                    }
                </div>
            )}

            {!paused && !showLoading && controlMode === 'player' && nearBall && (
                <div className="ball-prompt">
                    Clic gauche pour tirer
                </div>
            )}

            {/* Personnage de bienvenue - Prompt pour interagir */}
            {!paused && !showLoading && controlMode === 'player' && nearWelcomeCharacter && !welcomeDialogActive && (
                <div className="car-prompt">
                    {inputMode === 'gamepad'
                        ? 'B pour parler'
                        : (isTouch ? 'PARLER' : 'E pour parler')
                    }
                </div>
            )}

            {/* Personnage de bienvenue - Boîte de dialogue */}
            {!paused && !showLoading && controlMode === 'player' && welcomeDialogActive && (
                <div style={{
                    position: 'fixed',
                    bottom: '60px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: '80%',
                    maxWidth: '800px',
                    background: 'rgba(0, 0, 0, 0.85)',
                    border: '3px solid #5fa2ff',
                    borderRadius: '12px',
                    padding: '25px 30px',
                    zIndex: 10,
                    pointerEvents: 'none',
                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.7)'
                }}>
                    <div style={{
                        color: '#5fa2ff',
                        fontSize: '1rem',
                        fontWeight: '700',
                        marginBottom: '10px',
                        letterSpacing: '1px'
                    }}>
                        Steeve - Developpeur / Modeleur du jeu
                    </div>
                    <div style={{
                        color: '#fff',
                        fontSize: '1.3rem',
                        fontWeight: '500',
                        lineHeight: '1.5',
                        minHeight: '40px'
                    }}>
                        {displayedText}
                        {displayedText.length < "Bienvenue à l'IUT de Laval !".length && (
                            <span style={{ animation: 'blink 1s infinite' }}>▌</span>
                        )}
                    </div>
                </div>
            )}

            <Canvas
                ref={canvasRef}
                shadows
                gl={{
                    antialias: true,
                    powerPreference: 'high-performance'
                }}
                dpr={[1, 1]}
                style={{ touchAction: 'none' }}
                camera={{ position: [0, 5, 20], fov: 60 }}
            >
                <color attach="background" args={['#69aef8']} />

                <ambientLight intensity={1} color="#e6f1ff" />

                <directionalLight
                    position={[10, 80, 10]}
                    intensity={1.5}
                    color="#fff4e0"
                    castShadow
                    shadow-mapSize-width={2048}
                    shadow-mapSize-height={2048}
                    shadow-camera-left={-100}
                    shadow-camera-right={100}
                    shadow-camera-top={100}
                    shadow-camera-bottom={-100}
                    shadow-camera-near={0.5}
                    shadow-camera-far={200}
                    shadow-bias={-0.0001}
                />

                <directionalLight
                    position={[-30, 20, -20]}
                    intensity={0.5}
                    color="#d9e6ff"
                />

                <PerformanceMonitor />
                <AdaptiveDpr />

                <WorldColliders onReady={setWorldColliders} />
                <Physics gravity={[0, -9.81, 0]} key={mode}>
                    <Suspense fallback={null}>
                        {mode === 'outside' && <Map key="outside-map" onNearWelcomeCharacter={setNearWelcomeCharacter} welcomeDialogActive={welcomeDialogActive} />}

                        {mode === 'inside' && currentBuilding && (
                            <Interior
                                key={`inside-${currentBuilding.buildingId}`}
                                buildingId={currentBuilding.buildingId}
                                doorId={currentBuilding.doorId}
                            />
                        )}

                        <TeleportDetector
                            teleports={TELEPORTS}
                            mode={mode}
                            currentBuilding={currentBuilding}
                            onChange={setNearTeleport}
                        />

                        <GamepadController
                            gamepadRef={gamepadRef}
                            enabled={!paused && inputMode === 'gamepad'}
                            sensitivity={sensitivity}
                        />

                        <GamepadPauseHandler
                            gamepadRef={gamepadRef}
                            onPause={() => {
                                setPaused(true)
                                document.exitPointerLock()
                            }}
                        />

                        <GamepadInteractHandler
                            gamepadRef={gamepadRef}
                            paused={paused}
                            controlMode={controlMode}
                            nearTeleport={nearTeleport}
                            onInteract={(tp) => {
                                setPendingTeleport(tp)
                                setShowLoading(true)
                            }}
                        />

                        <Player
                            ref={playerRef}
                            paused={paused}
                            sensitivity={sensitivity}
                            onInputChange={setInputState}
                            worldReady={worldReady}
                            controlMode={controlMode}
                            setControlMode={setControlMode}
                            carRef={carRef}
                            groundColliders={worldColliders.ground}
                            touchRef={isTouch ? touchRef : null}
                            gamepadRef={inputMode === 'gamepad' ? gamepadRef : null}
                            onCarProximityChange={setNearCar}
                            exitCarPoseRef={exitCarPoseRef}
                        />

                        <PlayerPositionTracker onChange={setPlayerPos} />

                        <Car
                            ref={carRef}
                            position={[72, 4.6, 18]}
                            enabled={controlMode === 'car'}
                            setControlMode={setControlMode}
                            groundColliders={worldColliders.ground}
                            wallColliders={worldColliders.walls}
                            touchRef={isTouch ? touchRef : null}
                            gamepadRef={inputMode === 'gamepad' ? gamepadRef : null}
                            onExitPose={(pose) => { exitCarPoseRef.current = pose }}
                        />
                    </Suspense>
                </Physics>

                <Stats />
            </Canvas>
        </div>
    )

    function GamepadPauseHandler({ gamepadRef, onPause }) {
        const prevRef = useRef(false)

        useFrame(() => {
            const g = gamepadRef.current
            if (!g) return

            const risingPause = !!(g.pause && !prevRef.current)
            prevRef.current = !!g.pause

            if (risingPause) {
                onPause()
            }
        })

        return null
    }

    function GamepadInteractHandler({ gamepadRef, paused, controlMode, nearTeleport, onInteract }) {
        const prevRef = useRef(false)

        useFrame(() => {
            if (paused) return
            if (controlMode !== 'player') return
            if (!nearTeleport) return

            const g = gamepadRef.current
            if (!g) return

            const risingInteract = !!(g.interact && !prevRef.current)
            prevRef.current = !!g.interact

            if (risingInteract) {
                onInteract(nearTeleport)
            }
        })

        return null
    }
}