import { useEffect, useRef } from 'react'

const SCHLUESSEL = 'kurswahl:hinweis-gesehen'

function gesehen() {
  try {
    return localStorage.getItem(SCHLUESSEL) !== null
  } catch {
    return false
  }
}

/** Warnpunkte, die im Hinweis beim ersten Besuch und im Kontakt-Dialog stehen. */
export function Warnungen({ abitur }: { abitur: number }) {
  return (
    <ul>
      <li>
        Dies ist <strong>keine offizielle Webseite der Schule</strong>. Alle Angaben ohne Gewähr – verbindlich ist allein,
        was die Schule mitteilt.
      </li>
      <li>
        Das Kursangebot gilt für den <strong>Abiturjahrgang {abitur}</strong>. Einen anderen Jahrgang kannst du unten auf
        der Seite auswählen.
      </li>
    </ul>
  )
}

/** Einmaliger Hinweis beim ersten Besuch: inoffizielle Seite, gilt für den gewählten Jahrgang. */
export function Hinweis({ abitur }: { abitur: number }) {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (!gesehen()) dialog.current?.showModal()
  }, [])

  const merken = () => {
    try {
      localStorage.setItem(SCHLUESSEL, '1')
    } catch {
      // Ohne Storage erscheint der Hinweis beim nächsten Besuch erneut.
    }
  }

  return (
    <dialog ref={dialog} className="uebersicht hinweis" aria-labelledby="hinweis-titel" onClose={merken}>
      <h2 id="hinweis-titel">Bitte beachten</h2>
      <Warnungen abitur={abitur} />
      <button type="button" className="uebersicht-knopf" onClick={() => dialog.current?.close()}>
        Verstanden
      </button>
    </dialog>
  )
}
