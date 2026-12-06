import { describe, expect, it } from 'vitest'
import { gefuehrteAnzeige } from './anzeige'
import { ergaenzePflicht, statischePflichtfaecher } from './domain/solver'
import { TEST_JAHRGANG as J } from './domain/testJahrgang'
import { leereWahl, type Wahl } from './domain/types'

const start = () => ergaenzePflicht(J, leereWahl())
const optionen = (wahl: Wahl) => {
  const a = gefuehrteAnzeige(J, wahl)
  return (slot: keyof Wahl) => a[slot].optionen
}

describe('statische Pflicht', () => {
  it('erkennt Russisch als festes mGK-Fach', () => {
    expect(statischePflichtfaecher(J)).toEqual([{ kategorie: 'mgk', fach: 'russisch' }])
  })

  it('trägt Russisch in den oberen mGK ein und sperrt ihn', () => {
    const wahl = start()
    expect(wahl.mgk1).toBe('russisch')
    const a = gefuehrteAnzeige(J, wahl)
    expect(a.mgk1).toMatchObject({ optionen: ['russisch'], gesperrt: true })
    expect(a.mgk2.optionen).not.toContain('russisch')
  })

  it('belässt Russisch im unteren mGK, wenn es dort schon steht', () => {
    expect(ergaenzePflicht(J, { ...leereWahl(), mgk2: 'russisch' }).mgk1).toBeNull()
  })
})

describe('unsichere Kurse', () => {
  const unsicher = { ...J, unsicher: { chemie: ['lk' as const] } }

  it('markiert das Fach nur in der betroffenen Kursart', () => {
    const a = gefuehrteAnzeige(unsicher, ergaenzePflicht(unsicher, leereWahl()))
    expect(a.lk2.unsicher).toEqual(['chemie'])
    expect(a.lk2.info).toMatch(/Chemie \(LK\) findet eventuell nicht statt/)
    expect(a.gk1.unsicher).toEqual([])
  })

  it('markiert ohne Eintrag nichts', () => {
    expect(Object.values(gefuehrteAnzeige(J, start())).every((s) => s.unsicher.length === 0)).toBe(true)
  })
})

describe('gefuehrteAnzeige', () => {
  it('begrenzt den oberen LK auf die Pflichtgruppe, der untere zeigt alles', () => {
    const o = optionen(start())
    expect(o('lk1')).toEqual(['deutsch', 'englisch', 'mathe'])
    expect(o('lk2')).toEqual(['deutsch', 'englisch', 'kunst', 'mathe', 'biologie', 'chemie'])
    expect(gefuehrteAnzeige(J, start()).lk1.info).toMatch(/Deutsch, Englisch oder Mathematik/)
  })

  it('macht den unteren Slot zum begrenzten, wenn dort ein Gruppenfach gewählt wird', () => {
    const o = optionen({ ...start(), lk2: 'deutsch' })
    expect(o('lk2')).toEqual(['deutsch', 'englisch', 'mathe'])
    expect(o('lk1')).toContain('kunst')
  })

  it('begrenzt den oberen Slot, wenn unten ein Fach außerhalb der Gruppe steht', () => {
    expect(optionen({ ...start(), lk2: 'kunst' })('lk1')).toEqual(['deutsch', 'englisch', 'mathe'])
  })

  it('hebt die Begrenzung auf, wenn beide Slots belegt sind', () => {
    expect(optionen({ ...start(), lk1: 'deutsch', lk2: 'mathe' })('lk1')).toContain('kunst')
  })

  it('zeigt neben gesperrtem Russisch keine Tausch-Alternative', () => {
    const o = optionen({ ...start(), lk1: 'englisch', lk2: 'kunst' })
    expect(o('mgk1')).toEqual(['russisch'])
    expect(o('mgk2')).toEqual(['deutsch'])
  })

  it('behält bei erzwungenem Paar das gewählte Fach im eigenen Slot', () => {
    const wahl: Wahl = { ...start(), gk1: 'deutsch', gk2: 'geografie', mgk2: 'chemie', lk1: 'mathe' }
    const o = optionen(wahl)
    expect(o('lk1')).toEqual(['mathe'])
    expect(o('lk2')).toEqual(['englisch'])
  })

  it('zeigt neben gewähltem Gesellschaftsfach keine Tausch-Alternative, wenn unten nur Mathe bleibt', () => {
    const o = optionen({ ...start(), gk1: 'geografie', lk1: 'deutsch', lk2: 'englisch' })
    expect(o('gk2')).toEqual(['mathe'])
    expect(o('gk1')).toEqual(['geografie', 'politik'])
  })

  it('verteilt zwei erzwungene Fächer auf beide Slots', () => {
    const wahl: Wahl = { ...start(), gk1: 'deutsch', gk2: 'geografie', mgk2: 'chemie' }
    const o = optionen(wahl)
    expect(o('lk1')).toEqual(['englisch'])
    expect(o('lk2')).toEqual(['mathe'])
  })
})
