import { useEffect, useState } from 'react'

type Farbschema = 'light' | 'dark'

/** Muss zum Inline-Skript in index.html passen, das das Schema vor dem ersten Rendern setzt. */
const SCHLUESSEL = 'kurswahl:farbschema'
const systemDunkel = matchMedia('(prefers-color-scheme: dark)')

const system = (): Farbschema => (systemDunkel.matches ? 'dark' : 'light')
const aktuell = (): Farbschema => (document.documentElement.dataset.theme as Farbschema | undefined) ?? system()

// Als SVG statt Unicode-Zeichen: iOS zeigt ☀ sonst als buntes Emoji.
const Sonne = () => (
  <svg className="farbschema-icon" viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
  </svg>
)

const Mond = () => (
  <svg className="farbschema-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
  </svg>
)

/** Wechselt zwischen hell und dunkel; entspricht die Wahl dem System, folgt die Seite wieder dem System. */
export function FarbschemaKnopf() {
  const [schema, setSchema] = useState(aktuell)

  // Ohne eigene Wahl folgt der Knopf Änderungen der Systemeinstellung.
  useEffect(() => {
    const aktualisiere = () => setSchema(aktuell())
    systemDunkel.addEventListener('change', aktualisiere)
    return () => systemDunkel.removeEventListener('change', aktualisiere)
  }, [])

  const wechsle = () => {
    const neu: Farbschema = schema === 'dark' ? 'light' : 'dark'
    const wurzel = document.documentElement
    try {
      if (neu === system()) {
        delete wurzel.dataset.theme
        localStorage.removeItem(SCHLUESSEL)
      } else {
        wurzel.dataset.theme = neu
        localStorage.setItem(SCHLUESSEL, neu)
      }
    } catch {
      // Ohne Storage gilt die Wahl nur bis zum Neuladen.
    }
    setSchema(neu)
  }

  const label = schema === 'dark' ? 'Helles Design' : 'Dunkles Design'
  return (
    <button type="button" className="farbschema" aria-label={label} title={label} onClick={wechsle}>
      {schema === 'dark' ? <Sonne /> : <Mond />}
      <span className="farbschema-text" aria-hidden="true">
        {schema === 'dark' ? 'Hell' : 'Dunkel'}
      </span>
    </button>
  )
}
