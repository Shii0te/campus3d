import { useState } from 'react'
import '../../styles/bug-report.css'

export default function BugReport({ onBack, context = {} }) {
  const [sent, setSent] = useState(false)
  const FORM_ENDPOINT = 'https://formspree.io/f/mvzzobba' 

  async function handleSubmit(e) {
    e.preventDefault()

    const formData = new FormData(e.target)

    // contexte utile (page / mode / etc.)
    formData.append('page', context.page || 'unknown')
    formData.append('mode', context.mode || 'unknown')

    await fetch(FORM_ENDPOINT, {
      method: 'POST',
      body: formData,
      headers: { Accept: 'application/json' }
    })

    setSent(true)
  }

  if (sent) {
    return (
      <div className="bug-root">
        <div className="bug-panel">
          <h2>✅ Merci !</h2>
          <p >Le bug a bien été envoyé.</p>

          <button className="btn primary" onClick={onBack}>
            Retour
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="bug-root">
      <div className="bug-panel">
        <h1 className="bug-title">🐞 Signaler un bug</h1>

        <form onSubmit={handleSubmit} className="bug-form">
          <label>
            Titre du bug
            <input
              name="title"
              required
              placeholder="Ex : caméra bloquée après le menu"
            />
          </label>

          <label>
            Description
            <textarea
              name="description"
              required
              rows={4}
              placeholder="Que se passe-t-il exactement ?"
            />
          </label>

          <label>
            Étapes pour reproduire
            <textarea
              name="steps"
              rows={3}
              placeholder="1. Aller à… 2. Appuyer sur…"
            />
          </label>

          <label>
            Appareil / navigateur
            <input
              name="device"
              placeholder="Mac / Chrome / Mobile…"
            />
          </label>

          <div className="bug-actions">
            <button type="submit" className="btn primary">
              Envoyer
            </button>

            <button
              type="button"
              className="btn ghost"
              onClick={onBack}
            >
              Annuler
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
