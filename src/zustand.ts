import { useCallback, useEffect, useState } from 'react'
import { MAX_PUNKTE, leerePunkte, type Punkte } from './domain/noten'
import { AKTUELL, JAHRGAENGE, jahrgang } from './domain/jahrgaenge'
import { angebotFuer, ergaenzePflicht } from './domain/solver'
import { SLOTS, leereWahl, type Jahrgang, type Wahl } from './domain/types'

export type Modus = 'gefuehrt' | 'frei'
export type Ansicht = 'wahl' | 'noten'
export type Skala = 'noten' | 'punkte'

export interface Zustand {
  /** Abiturjahr, dessen Kursangebot gilt. */
  abitur: number
  modus: Modus
  /** Kurswahl oder Notenrechner; der Modus der Kurswahl bleibt beim Wechsel erhalten. */
  ansicht: Ansicht
  wahl: Wahl
  punkte: Punkte
  skala: Skala
}

const SCHLUESSEL = 'kurswahl:v1'
/** URL-Parameter für den Jahrgang, z. B. `?abi=2023`; hat Vorrang vor dem gespeicherten Jahrgang. */
const URL_PARAMETER = 'abi'

const istJahrgang = (abitur: unknown): abitur is number => JAHRGAENGE.some((j) => j.abitur === abitur)

function abiturAusUrl(): number | null {
  try {
    const abitur = Number(new URLSearchParams(location.search).get(URL_PARAMETER))
    return istJahrgang(abitur) ? abitur : null
  } catch {
    return null
  }
}

/** Hält den URL-Parameter synchron; der aktuelle Jahrgang braucht keinen. */
function schreibeUrl(abitur: number) {
  const url = new URL(location.href)
  if (abitur === AKTUELL.abitur) url.searchParams.delete(URL_PARAMETER)
  else url.searchParams.set(URL_PARAMETER, String(abitur))
  if (url.href !== location.href) history.replaceState(history.state, '', url)
}

const standard = (): Zustand => ({
  abitur: AKTUELL.abitur,
  modus: 'gefuehrt',
  ansicht: 'wahl',
  wahl: leereWahl(),
  punkte: leerePunkte(),
  skala: 'noten',
})

function lade(): Zustand {
  const z = standard()
  const ausUrl = abiturAusUrl()
  if (ausUrl !== null) z.abitur = ausUrl
  try {
    const roh = JSON.parse(localStorage.getItem(SCHLUESSEL) ?? 'null') as {
      abitur?: unknown
      modus?: unknown
      ansicht?: unknown
      wahl?: Record<string, unknown>
      punkte?: Record<string, unknown>
      skala?: unknown
    } | null
    if (ausUrl === null && istJahrgang(roh?.abitur)) z.abitur = roh.abitur
    // Nur Einträge übernehmen, die zum Kursangebot des Jahrgangs bzw. zur Punkteskala passen.
    const j = jahrgang(z.abitur)
    for (const s of SLOTS) {
      const id = roh?.wahl?.[s.id]
      if (typeof id === 'string' && angebotFuer(j, s).includes(id)) z.wahl[s.id] = id
      const p = roh?.punkte?.[s.id]
      if (Number.isInteger(p) && (p as number) >= 0 && (p as number) <= MAX_PUNKTE) z.punkte[s.id] = p as number
    }
    if (roh?.modus === 'frei') z.modus = 'frei'
    if (roh?.ansicht === 'noten') z.ansicht = 'noten'
    if (roh?.skala === 'punkte') z.skala = 'punkte'
    return z
  } catch {
    return z
  }
}

/** Entfernt Fächer, die im Jahrgang in der Kursart des Slots nicht angeboten werden. */
const passend = (j: Jahrgang, wahl: Wahl): Wahl => {
  const neu = { ...wahl }
  for (const s of SLOTS) if (neu[s.id] !== null && !angebotFuer(j, s).includes(neu[s.id]!)) neu[s.id] = null
  return neu
}

/** Wechselt den Jahrgang und behält nur Fächer, die dort weiterhin angeboten werden. */
export const wechsleJahrgang = (z: Zustand, abitur: number): Zustand => ({
  ...z,
  abitur,
  wahl: passend(jahrgang(abitur), z.wahl),
})

/** In der geführten Wahl sind statische Pflichtfächer immer eingetragen. */
export const normalisiere = (z: Zustand): Zustand =>
  z.modus === 'gefuehrt' ? { ...z, wahl: ergaenzePflicht(jahrgang(z.abitur), z.wahl) } : z

/** Modus, Wahl und Noten, im Browser des Nutzers gespeichert. */
export function useGespeicherterZustand() {
  const [zustand, setZustand] = useState(() => normalisiere(lade()))
  useEffect(() => schreibeUrl(zustand.abitur), [zustand.abitur])
  useEffect(() => {
    try {
      localStorage.setItem(SCHLUESSEL, JSON.stringify(zustand))
    } catch {
      // Speichern ist nur Komfort; ohne Storage funktioniert die App trotzdem.
    }
  }, [zustand])
  const aendere = useCallback((f: (z: Zustand) => Zustand) => setZustand((z) => normalisiere(f(z))), [])
  return [zustand, aendere] as const
}
