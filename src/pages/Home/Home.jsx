import { useState } from 'react'
import BugReport from '../../components/BugReport/BugReport'
import '../../styles/home.css'

export default function Home({ onStart }) {
    const [showBug, setShowBug] = useState(false)

    return (
        <div className="home-root">
            <section className="home-content">

                {/* ===== PRÉSENTATION ===== */}
                <div className="home-panel">
                    <h1 className="pause-title">IUT 3D</h1>

                    <p>
                        IUT 3D est une expérience interactive permettant de découvrir
                        l’IUT à travers une navigation libre inspirée d&apos;un jeu vidéo.
                    </p>

                    <p>
                        Le projet repose sur une modélisation 3D temps réel et un
                        système de déplacement immersif, offrant une nouvelle manière
                        d’explorer les espaces.
                    </p>
                </div>

                {/* ===== OBJECTIF ===== */}
                <div className="home-panel">
                    <h2 className="home-section-title">Objectif</h2>

                    <p>
                        Explorer librement les espaces de l’IUT, comprendre
                        l’organisation des lieux et expérimenter une visite
                        interactive fluide et intuitive.
                    </p>
                </div>

                {/* ===== ÉTAT DU PROJET ===== */}
                <div className="home-panel">
                    
                    <p>
                        Étant seul sur ce projet commencé récemment, le jeu est encore
                        en développement et évolue continuellement.
                    </p>

                    <p>
                        L’objectif est de proposer un IUT entièrement explorable,
                        de l’extérieur à l’intérieur, avec à terme des
                        interactions et mini-jeux.
                    </p>

                    <p>
                        <em>(Si vous êtes patient, des nouveautés arriveront même
                            dans la semaine.)</em>
                    </p>
                </div>

                {/* ===== CONTRÔLES ===== */}
                <h2 className="home-section-title">Contrôles</h2>

                <div className="controls-free">

                    {/* --- MARCHE --- */}
                    <div className="controls-block">
                        <h3 className="controls-subtitle">Marche</h3>

                        <div className="controls-row">
                            {/* Clavier */}
                            <div className="hud-row">
                                <div className="key-row">
                                    <div className="key">Z</div>
                                </div>

                                <div className="key-row">
                                    <div className="key">Q</div>
                                    <div className="key">S</div>
                                    <div className="key">D</div>
                                </div>

                                <div className="hud-extra">
                                    <div className="key wide">SHIFT</div>
                                    <div className="key wide">ESPACE</div>
                                </div>
                            </div>

                            {/* Texte */}
                            <div className="controls-text">
                                <p><strong>Z Q S D</strong> — Se déplacer</p>
                                <p><strong>Souris</strong> — Vue</p>
                                <p><strong>SHIFT</strong> — Sprint</p>
                                <p><strong>ESPACE</strong> — Sauter</p>
                                <p><strong>E</strong> — Entrer dans un véhicule</p>
                                <p><strong>P / ÉCHAP</strong> — Pause</p>
                            </div>
                        </div>
                    </div>

                    {/* --- VÉHICULE --- */}
                    <div className="controls-block">
                        <h3 className="controls-subtitle">Véhicule</h3>

                        <div className="controls-row">
                            {/* Clavier */}
                            <div className="hud-row">
                                <div className="key-row">
                                    <div className="key">Z</div>
                                </div>

                                <div className="key-row">
                                    <div className="key">Q</div>
                                    <div className="key">S</div>
                                    <div className="key">D</div>
                                </div>

                                <div className="hud-extra">
                                    <div className="key wide">SHIFT</div>
                                    <div className="key wide">CLIC G</div>
                                </div>
                            </div>

                            {/* Texte */}
                            <div className="controls-text">
                                <p><strong>Z / S</strong> — Accélérer / Freiner</p>
                                <p><strong>Q / D</strong> — Direction</p>
                                <p><strong>SHIFT</strong> — Drift</p>
                                <p><strong>Clic gauche</strong> — Boost</p>
                                <p><strong>E</strong> — Sortir du véhicule</p>
                                <p><strong>P / ÉCHAP</strong> — Pause</p>
                            </div>
                        </div>
                    </div>

                </div>

                {/* ===== INCITATION ===== */}
                <div className="home-hint">
                    ↓ Lancer l’expérience ↓
                </div>

                {/* ===== MENU JOUER ===== */}
                <div className="pause-panel">
                    <div className="pause-actions">
                        <button className="btn primary" onClick={onStart}>
                            ▶ Jouer
                        </button>

                        {showBug && <BugReport onBack={() => setShowBug(false)} context={{ page: 'home' }} />}

                        <button className="btn" onClick={() => setShowBug(true)}>
                            Signaler un bug
                        </button>
                    </div>
                </div>

            </section>
        </div>
    )
}
