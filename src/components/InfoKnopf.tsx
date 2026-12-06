import { useId, useState } from 'react'

/** Kleines (i), das seinen Hinweis bei Hover, Fokus oder Antippen zeigt. */
export function InfoKnopf({ text }: { text: string }) {
  const id = useId()
  // Antippen öffnet den Hinweis auch auf Touch-Geräten ohne Hover.
  const [offen, setOffen] = useState(false)
  return (
    <button
      type="button"
      className={offen ? 'info offen' : 'info'}
      aria-label="Hinweis"
      aria-describedby={id}
      aria-expanded={offen}
      onClick={() => setOffen((o) => !o)}
      onBlur={() => setOffen(false)}
    >
      i
      <span id={id} role="tooltip" className="tooltip">
        {text}
      </span>
    </button>
  )
}
