import { FAECHER, sortiert } from './faecher'
import { pruefeWahl } from './regeln'
import { KATEGORIEN, SLOTS, leereWahl, type Jahrgang, type Kategorie, type Slot, type SlotId, type Wahl } from './types'

/** Fach-IDs, die im Jahrgang in der Kursart des Slots angeboten werden. */
export const angebotFuer = (jahrgang: Jahrgang, slot: Slot): string[] =>
  FAECHER.filter((f) => jahrgang.angebot[f.id]?.includes(slot.kategorie)).map((f) => f.id)

const cache = new WeakMap<Jahrgang, Wahl[]>()

/**
 * Alle vollständigen, regelkonformen Wahlen. Der Suchraum ist klein genug
 * (wenige Fächer pro Slot), um ihn einmalig komplett aufzuzählen.
 */
export function alleGueltigenWahlen(jahrgang: Jahrgang): Wahl[] {
  const vorhanden = cache.get(jahrgang)
  if (vorhanden) return vorhanden
  const ergebnis: Wahl[] = []
  const aktuell = leereWahl()
  const belegt = new Set<string>()

  const belege = (i: number) => {
    if (i === SLOTS.length) {
      if (pruefeWahl(aktuell).length === 0) ergebnis.push({ ...aktuell })
      return
    }
    const slot = SLOTS[i]
    for (const id of angebotFuer(jahrgang, slot)) {
      if (belegt.has(id)) continue
      aktuell[slot.id] = id
      belegt.add(id)
      belege(i + 1)
      belegt.delete(id)
    }
    aktuell[slot.id] = null
  }

  belege(0)
  cache.set(jahrgang, ergebnis)
  return ergebnis
}

/**
 * Für jeden Slot die Fächer, mit denen sich die übrigen bereits getroffenen
 * Entscheidungen noch zu einer gültigen Gesamtwahl ergänzen lassen. Der eigene
 * Wert eines Slots wird dabei ignoriert, damit er sich jederzeit ändern lässt.
 */
export function moeglicheFaecher(jahrgang: Jahrgang, wahl: Wahl): Record<SlotId, Set<string>> {
  const moeglich = Object.fromEntries(SLOTS.map((s) => [s.id, new Set<string>()])) as Record<SlotId, Set<string>>
  const gesetzt = SLOTS.filter((s) => wahl[s.id] !== null)

  for (const kandidat of alleGueltigenWahlen(jahrgang)) {
    // Weicht der Kandidat in genau einem gesetzten Slot ab, ist er nur für diesen Slot eine Alternative.
    let abweichung: SlotId | null = null
    let zuViele = false
    for (const s of gesetzt) {
      if (kandidat[s.id] === wahl[s.id]) continue
      if (abweichung) {
        zuViele = true
        break
      }
      abweichung = s.id
    }
    if (zuViele) continue
    if (abweichung) moeglich[abweichung].add(kandidat[abweichung]!)
    else for (const s of SLOTS) moeglich[s.id].add(kandidat[s.id]!)
  }
  return moeglich
}

function* kombinationen<T>(liste: T[], groesse: number, ab = 0): Generator<T[]> {
  if (groesse === 0) {
    yield []
    return
  }
  for (let i = ab; i <= liste.length - groesse; i++)
    for (const rest of kombinationen(liste, groesse - 1, i + 1)) yield [liste[i], ...rest]
}

/**
 * Kleinste Fächergruppe S, von der jede Kandidatenwahl in Slot a oder b
 * mindestens ein Fach enthält. Bei Gleichstand gewinnt eine Gruppe mit dem
 * bevorzugten (bereits gewählten) Fach, danach die Reihenfolge im Kursangebot.
 */
export function kleinsteGruppe(kandidaten: Wahl[], a: SlotId, b: SlotId, bevorzugt?: string | null): Set<string> {
  const paare = [...new Map(kandidaten.map((v) => [[v[a], v[b]].sort().join('|'), [v[a]!, v[b]!]])).values()]
  const faecher = sortiert(paare.flat())
  for (let groesse = 1; groesse < faecher.length; groesse++) {
    const treffer = [...kombinationen(faecher, groesse)].filter((gruppe) =>
      paare.every(([x, y]) => gruppe.includes(x) || gruppe.includes(y)),
    )
    if (treffer.length > 0) return new Set(treffer.find((g) => bevorzugt && g.includes(bevorzugt)) ?? treffer[0])
  }
  return new Set(faecher)
}

const pflichtCache = new WeakMap<Jahrgang, { kategorie: Kategorie; fach: string }[]>()

/** Fächer, die unabhängig von jeder Auswahl in einer bestimmten Kursart belegt werden müssen. */
export function statischePflichtfaecher(jahrgang: Jahrgang) {
  const vorhanden = pflichtCache.get(jahrgang)
  if (vorhanden) return vorhanden
  const gueltig = alleGueltigenWahlen(jahrgang)
  const pflicht = KATEGORIEN.flatMap((k) => {
    const slots = SLOTS.filter((s) => s.kategorie === k.id)
    return FAECHER.filter(
      (f) => gueltig.length > 0 && gueltig.every((v) => slots.some((s) => v[s.id] === f.id)),
    ).map((f) => ({ kategorie: k.id, fach: f.id }))
  })
  pflichtCache.set(jahrgang, pflicht)
  return pflicht
}

/** Trägt statische Pflichtfächer in den ersten freien Slot ihrer Kursart ein. */
export function ergaenzePflicht(jahrgang: Jahrgang, wahl: Wahl): Wahl {
  const neu = { ...wahl }
  for (const { kategorie, fach } of statischePflichtfaecher(jahrgang)) {
    if (Object.values(neu).includes(fach)) continue
    const frei = SLOTS.find((s) => s.kategorie === kategorie && neu[s.id] === null)
    if (frei) neu[frei.id] = fach
  }
  return neu
}

/** Pro Kursart die Fächer einer Wahl, unabhängig davon, in welchem Slot sie stehen. */
type Kombination = Record<Kategorie, string[]>

const kombination = (wahl: Wahl): Kombination =>
  Object.fromEntries(
    KATEGORIEN.map((k) => [
      k.id,
      SLOTS.filter((s) => s.kategorie === k.id && wahl[s.id] !== null).map((s) => wahl[s.id]!),
    ]),
  ) as Kombination

const kombinationenCache = new WeakMap<Jahrgang, Kombination[]>()

/**
 * Alle gültigen Wahlen ohne Doppelungen durch die Slot-Reihenfolge:
 * LK 1 Deutsch und LK 2 Englisch ist dieselbe Kombination wie umgekehrt.
 */
export function eindeutigeKombinationen(jahrgang: Jahrgang): Kombination[] {
  const vorhanden = kombinationenCache.get(jahrgang)
  if (vorhanden) return vorhanden
  const eindeutig = new Map<string, Kombination>()
  for (const wahl of alleGueltigenWahlen(jahrgang)) {
    const k = kombination(wahl)
    eindeutig.set(KATEGORIEN.map((kat) => [...k[kat.id]].sort().join('+')).join('|'), k)
  }
  const ergebnis = [...eindeutig.values()]
  kombinationenCache.set(jahrgang, ergebnis)
  return ergebnis
}

/** Anzahl gültiger Kombinationen insgesamt und davon noch mit der (Teil-)Wahl erreichbar. */
export function zaehleKombinationen(jahrgang: Jahrgang, wahl: Wahl) {
  const alle = eindeutigeKombinationen(jahrgang)
  const gewaehlt = kombination(wahl)
  // Pro Kursart müssen die gewählten Fächer in der Kombination stecken, egal in welchem Slot.
  const passt = (k: Kombination) =>
    KATEGORIEN.every((kat) =>
      gewaehlt[kat.id].every((id, i) => k[kat.id].includes(id) && gewaehlt[kat.id].indexOf(id) === i),
    )
  return { gesamt: alle.length, moeglich: alle.filter(passt).length }
}

/** Lässt sich die (Teil-)Wahl noch regelkonform vervollständigen? */
export const istVervollstaendigbar = (jahrgang: Jahrgang, wahl: Wahl) =>
  alleGueltigenWahlen(jahrgang).some((k) => SLOTS.every((s) => wahl[s.id] === null || k[s.id] === wahl[s.id]))
