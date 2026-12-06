import { useId, useRef, type ReactNode } from 'react'

/** Footer-Link, der seinen Inhalt in einem Dialog zeigt. */
export function FooterDialog({ titel, children }: { titel: string; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titelId = useId()
  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()}>
        {titel}
      </button>
      <dialog
        ref={dialog}
        className="uebersicht hinweis"
        aria-labelledby={titelId}
        // Klick auf den abgedunkelten Hintergrund schließt den Dialog.
        onClick={(e) => e.target === dialog.current && dialog.current.close()}
      >
        <h2 id={titelId}>{titel}</h2>
        {children}
        <button type="button" className="uebersicht-knopf" onClick={() => dialog.current?.close()}>
          Schließen
        </button>
      </dialog>
    </>
  )
}
