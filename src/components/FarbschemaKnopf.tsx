import { useEffect, useState } from 'react'

type Farbschema = 'light' | 'dark'

/** Muss zum Inline-Skript in index.html passen, das das Schema vor dem ersten Rendern setzt. */
const SCHLUESSEL = 'kurswahl:farbschema'
const systemDunkel = matchMedia('(prefers-color-scheme: dark)')

const system = (): Farbschema => (systemDunkel.matches ? 'dark' : 'light')
const aktuell = (): Farbschema => (document.documentElement.dataset.theme as Farbschema | undefined) ?? system()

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
      <span aria-hidden="true">{schema === 'dark' ? '☀' : '☾'}</span>
      <span className="farbschema-text" aria-hidden="true">
        {schema === 'dark' ? 'Hell' : 'Dunkel'}
      </span>
    </button>
  )
}
