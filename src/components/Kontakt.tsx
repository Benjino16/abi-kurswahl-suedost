import { useRef } from 'react'
import { Warnungen } from './Hinweis'

const EMAIL = 'benjino@posteo.de'

/** Footer-Knopf, der Infos zur Seite und die Kontaktadresse in einem Dialog zeigt. */
export function Kontakt({ abitur }: { abitur: number }) {
  const dialog = useRef<HTMLDialogElement>(null)
  return (
    <>
      <button type="button" className="kontakt-knopf" onClick={() => dialog.current?.showModal()}>
        Kontakt
      </button>
      <dialog
        ref={dialog}
        className="uebersicht hinweis"
        aria-labelledby="kontakt-titel"
        // Klick auf den abgedunkelten Hintergrund schließt den Dialog.
        onClick={(e) => e.target === dialog.current && dialog.current.close()}
      >
        <h2 id="kontakt-titel">Kontakt</h2>
        <p>
          Diese Website ist als Hilfe für meine Freunde gedacht. Bei Fragen, Fehlern oder Ideen schreib mir gern:
        </p>
        <p>
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
        </p>
        <Warnungen abitur={abitur} />
        <button type="button" className="uebersicht-knopf" onClick={() => dialog.current?.close()}>
          Schließen
        </button>
      </dialog>
    </>
  )
}
