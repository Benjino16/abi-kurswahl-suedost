import { useCallback, useEffect, useState } from 'react'
import { MAX_PUNKTE, leerePunkte, type Punkte } from './domain/noten'
import { AKTUELL, JAHRGAENGE, jahrgang } from './domain/jahrgaenge'
import { angebotFuer, ergaenzePflicht } from './domain/solver'
import { SLOTS, leereWahl, type Jahrgang, type Wahl } from './domain/types'

export type Ansicht = 'wahl' | 'noten'
export type Skala = 'noten' | 'punkte'

export interface Zustand {
  /** Abiturjahr, dessen Kursangebot gilt. */
  abitur: number
  /** Kurswahl oder Notenrechner. */
  ansicht: Ansicht
  wahl: Wahl
  punkte: Punkte
  skala: Skala
}

const SCHLUESSEL = 'kurswahl:v1'
/** URL-Parameter für den Jahrgang, z. B. `?abi=2023`; hat Vorrang vor dem gespeicherten Jahrgang. */
const URL_PARAMETER = 'abi'
/** URL-Parameter für die Ansicht, z. B. `?ansicht=noten`; hat Vorrang vor der gespeicherten Ansicht. */
const URL_ANSICHT = 'ansicht'

const istJahrgang = (abitur: unknown): abitur is number => JAHRGAENGE.some((j) => j.abitur === abitur)

function abiturAusUrl(): number | null {
  try {
    const abitur = Number(new URLSearchParams(location.search).get(URL_PARAMETER))
    return istJahrgang(abitur) ? abitur : null
  } catch {
    return null
  }
}

function ansichtAusUrl(): Ansicht | null {
  try {
    const ansicht = new URLSearchParams(location.search).get(URL_ANSICHT)
    return ansicht === 'wahl' || ansicht === 'noten' ? ansicht : null
  } catch {
    return null
  }
}

/** Hält die URL-Parameter synchron; aktueller Jahrgang und Kurswahl brauchen keine. */
function schreibeUrl(abitur: number, ansicht: Ansicht) {
  const url = new URL(location.href)
  if (abitur === AKTUELL.abitur) url.searchParams.delete(URL_PARAMETER)
  else url.searchParams.set(URL_PARAMETER, String(abitur))
  if (ansicht === 'wahl') url.searchParams.delete(URL_ANSICHT)
  else url.searchParams.set(URL_ANSICHT, ansicht)
  if (url.href !== location.href) history.replaceState(history.state, '', url)
}

const standard = (): Zustand => ({
  abitur: AKTUELL.abitur,
  ansicht: 'wahl',
  wahl: leereWahl(),
  punkte: leerePunkte(),
  skala: 'noten',
})

function lade(): Zustand {
  const z = standard()
  const ausUrl = abiturAusUrl()
  if (ausUrl !== null) z.abitur = ausUrl
  const ansichtUrl = ansichtAusUrl()
  if (ansichtUrl !== null) z.ansicht = ansichtUrl
  try {
    const roh = JSON.parse(localStorage.getItem(SCHLUESSEL) ?? 'null') as {
      abitur?: unknown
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
    if (ansichtUrl === null && roh?.ansicht === 'noten') z.ansicht = 'noten'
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

/** Statische Pflichtfächer sind immer eingetragen. */
export const normalisiere = (z: Zustand): Zustand => ({ ...z, wahl: ergaenzePflicht(jahrgang(z.abitur), z.wahl) })

/** Jahrgang, Wahl und Noten, im Browser des Nutzers gespeichert. */
export function useGespeicherterZustand() {
  const [zustand, setZustand] = useState(() => normalisiere(lade()))
  useEffect(() => schreibeUrl(zustand.abitur, zustand.ansicht), [zustand.abitur, zustand.ansicht])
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
