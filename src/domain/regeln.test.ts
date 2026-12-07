import { describe, expect, it } from 'vitest'
import { pruefeWahl } from './regeln'
import {
  alleGueltigenWahlen,
  eindeutigeKombinationen,
  istVervollstaendigbar,
  moeglicheFaecher,
  zaehleKombinationen,
} from './solver'
import { TEST_JAHRGANG as J } from './testJahrgang'
import { leereWahl, type Wahl } from './types'

const gueltig: Wahl = {
  lk1: 'mathe',
  lk2: 'deutsch',
  gk1: 'geografie',
  gk2: 'chemie',
  mgk1: 'englisch',
  mgk2: 'russisch',
  ak1: 'politik',
  ak2: 'biologie',
}

const regelIds = (wahl: Wahl) => [...new Set(pruefeWahl(wahl).map((v) => v.regel.id))]

describe('pruefeWahl', () => {
  it('akzeptiert eine regelkonforme Wahl', () => {
    expect(pruefeWahl(gueltig)).toEqual([])
  })

  it('erkennt doppelt gewählte Fächer', () => {
    expect(regelIds({ ...gueltig, ak2: 'chemie' })).toContain('eindeutig')
  })

  it('akzeptiert Kunst-LK mit Naturwissenschaft als Anrechnungskurs', () => {
    expect(
      pruefeWahl({
        lk1: 'kunst',
        lk2: 'deutsch',
        gk1: 'geografie',
        gk2: 'mathe',
        mgk1: 'englisch',
        mgk2: 'russisch',
        ak1: 'ds',
        ak2: 'biologie',
      }),
    ).toEqual([])
  })

  it('verlangt zwei Fremdsprachen unter allen Kursen', () => {
    expect(regelIds({ ...gueltig, mgk2: 'politik', ak1: 'ds' })).toEqual(['pflichtfaecher'])
  })

  it('verlangt eine Naturwissenschaft unter allen Kursen', () => {
    const wahl: Wahl = { ...gueltig, gk2: 'politik', ak1: 'ds', ak2: 'geografie', gk1: 'mathe', lk1: 'kunst' }
    expect(regelIds(wahl)).toEqual(['pflichtfaecher'])
    expect(pruefeWahl(wahl)[0].meldung).toBe('Es fehlt eine Naturwissenschaft (Biologie oder Chemie).')
  })

  it('verlangt alle Aufgabenfelder schriftlich', () => {
    expect(regelIds({ ...gueltig, gk1: 'englisch', mgk1: 'geografie' })).toEqual(['aufgabenfelder'])
  })

  it('verlangt Deutsch, Mathe oder Fremdsprache als LK', () => {
    expect(regelIds({ ...gueltig, lk1: 'biologie', lk2: 'chemie', gk2: 'mathe', mgk1: 'deutsch', ak2: 'ds', gk1: 'geografie', mgk2: 'russisch', ak1: 'politik' })).toContain(
      'leistungsfaecher',
    )
  })
})

describe('solver', () => {
  it('findet gültige Wahlen, die alle die Regeln erfüllen', () => {
    const alle = alleGueltigenWahlen(J)
    expect(alle.length).toBeGreaterThan(0)
    expect(alle.every((w) => pruefeWahl(w).length === 0)).toBe(true)
  })

  it('bietet Russisch nur im mündlichen GK an', () => {
    const m = moeglicheFaecher(J, leereWahl())
    expect(m.mgk1.has('russisch')).toBe(true)
    expect(m.lk1.has('russisch')).toBe(false)
  })

  it('erzwingt nach Biologie-LK ein Kernfach als zweiten LK', () => {
    const m = moeglicheFaecher(J, { ...leereWahl(), lk1: 'biologie' })
    expect([...m.lk2].sort()).toEqual(['deutsch', 'englisch', 'mathe'])
  })

  it('bietet nach Kunst-LK nur Kernfächer als zweiten LK an', () => {
    expect(moeglicheFaecher(J, leereWahl()).lk1.has('kunst')).toBe(true)
    const m = moeglicheFaecher(J, { ...leereWahl(), lk1: 'kunst' })
    expect([...m.lk2].sort()).toEqual(['deutsch', 'englisch', 'mathe'])
  })

  it('erlaubt im eigenen Slot weiterhin Alternativen', () => {
    const m = moeglicheFaecher(J, { ...leereWahl(), lk1: 'biologie' })
    expect(m.lk1.size).toBeGreaterThan(1)
  })

  it('lässt nach Englisch im mGK nur noch Russisch als zweiten mGK zu', () => {
    const m = moeglicheFaecher(J, { ...leereWahl(), mgk1: 'englisch' })
    expect([...m.mgk2]).toEqual(['russisch'])
  })

  it('erkennt nicht mehr vervollständigbare Teilwahlen', () => {
    expect(istVervollstaendigbar(J, { ...leereWahl(), mgk1: 'politik', mgk2: 'geografie' })).toBe(false)
    expect(istVervollstaendigbar(J, { ...leereWahl(), lk1: 'mathe' })).toBe(true)
  })
})

describe('zaehleKombinationen', () => {
  it('zählt vertauschte Slots einer Kursart nur einmal', () => {
    const { gesamt } = zaehleKombinationen(J, leereWahl())
    expect(gesamt).toBe(eindeutigeKombinationen(J).length)
    // Jede Kombination taucht in den geordneten Wahlen einmal pro Slot-Reihenfolge der vier Kursarten auf.
    expect(alleGueltigenWahlen(J).length).toBe(gesamt * 2 ** 4)
  })

  it('lässt ohne Auswahl alle Kombinationen offen', () => {
    const { gesamt, moeglich } = zaehleKombinationen(J, leereWahl())
    expect(moeglich).toBe(gesamt)
  })

  it('hängt nicht davon ab, in welchem Slot ein Fach steht', () => {
    const lk1 = zaehleKombinationen(J, { ...leereWahl(), lk1: 'deutsch' }).moeglich
    expect(zaehleKombinationen(J, { ...leereWahl(), lk2: 'deutsch' }).moeglich).toBe(lk1)
    expect(lk1).toBeLessThan(zaehleKombinationen(J, leereWahl()).gesamt)
    const paar = zaehleKombinationen(J, { ...leereWahl(), lk1: 'deutsch', lk2: 'englisch' }).moeglich
    expect(zaehleKombinationen(J, { ...leereWahl(), lk1: 'englisch', lk2: 'deutsch' }).moeglich).toBe(paar)
  })

  it('lässt nach einer vollständigen gültigen Wahl genau eine Kombination übrig', () => {
    expect(zaehleKombinationen(J, alleGueltigenWahlen(J)[0]).moeglich).toBe(1)
  })

  it('meldet keine Kombination für Sackgassen und doppelte Fächer', () => {
    expect(zaehleKombinationen(J, { ...leereWahl(), mgk1: 'politik', mgk2: 'geografie' }).moeglich).toBe(0)
    expect(zaehleKombinationen(J, { ...leereWahl(), lk1: 'deutsch', lk2: 'deutsch' }).moeglich).toBe(0)
  })
})
