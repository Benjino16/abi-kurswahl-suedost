import { describe, expect, it } from 'vitest'
import { istFach } from './faecher'
import { JAHRGAENGE } from './jahrgaenge'
import { alleGueltigenWahlen } from './solver'
import { SLOTS } from './types'

// Prüft die echten Kursangebote nur auf Plausibilität, nicht auf einzelne Fächer.
describe.each(JAHRGAENGE)('Abitur $abitur', (jahrgang) => {
  it('kennt nur Fächer aus den Stammdaten', () => {
    expect(Object.keys(jahrgang.angebot).filter((id) => !istFach(id))).toEqual([])
  })

  it('markiert nur angebotene Kurse als unsicher', () => {
    const fehlend = Object.entries(jahrgang.unsicher ?? {}).flatMap(([id, kategorien]) =>
      kategorien.filter((k) => !jahrgang.angebot[id]?.includes(k)).map((k) => `${id} (${k})`),
    )
    expect(fehlend).toEqual([])
  })

  it('lässt mindestens eine gültige Wahl zu', () => {
    expect(alleGueltigenWahlen(jahrgang).length).toBeGreaterThan(0)
  })

  it('bietet nur Kurse an, die in einer gültigen Wahl vorkommen können', () => {
    const gueltig = alleGueltigenWahlen(jahrgang)
    const unwaehlbar = Object.entries(jahrgang.angebot).flatMap(([id, kategorien]) =>
      kategorien
        .filter((k) => !gueltig.some((w) => SLOTS.some((s) => s.kategorie === k && w[s.id] === id)))
        .map((k) => `${id} (${k})`),
    )
    expect(unwaehlbar).toEqual([])
  })
})

it('hat eindeutige Abiturjahre', () => {
  const jahre = JAHRGAENGE.map((j) => j.abitur)
  expect(new Set(jahre).size).toBe(jahre.length)
})
