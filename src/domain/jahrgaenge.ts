import type { Jahrgang, Kategorie } from './types'

/**
 * Kursangebot pro Abiturjahrgang, neuester zuerst. Für ein neues Jahr den
 * neuesten Eintrag kopieren und anpassen; ältere Jahrgänge bleiben unverändert.
 */
export const JAHRGAENGE: Jahrgang[] = [
  {
    abitur: 2028,
    angebot: {
      deutsch: ['lk', 'gk', 'mgk'],
      englisch: ['lk', 'gk', 'mgk'],
      russisch: ['mgk'],
      kunst: ['lk'],
      ds: ['ak'],
      geografie: ['gk', 'ak'],
      politik: ['gk', 'ak'],
      mathe: ['lk', 'gk'],
      biologie: ['lk', 'ak'],
      chemie: ['lk', 'ak'],
    },
    unsicher: {
      geografie: ['gk', 'ak'],
    },
  },
  {
    abitur: 2025,
    angebot: {
      deutsch: ['lk', 'gk', 'mgk'],
      englisch: ['lk', 'gk', 'mgk'],
      russisch: ['mgk'],
      kunst: ['lk'],
      ds: ['ak'],
      geografie: ['gk', 'mgk', 'ak'],
      politik: ['gk', 'ak'],
      mathe: ['lk', 'gk'],
      biologie: ['lk', 'ak'],
      chemie: ['lk', 'ak'],
    },
  },
  {
    abitur: 2023,
    angebot: {
      deutsch: ['lk', 'gk', 'mgk'],
      englisch: ['lk', 'gk', 'mgk'],
      russisch: ['mgk'],
      kunst: ['lk'],
      ds: ['ak'],
      geografie: ['gk', 'mgk', 'ak'],
      politik: ['gk', 'ak'],
      mathe: ['lk', 'gk'],
      biologie: ['lk', 'ak'],
      chemie: ['lk', 'ak'],
    },
  },
]

export const AKTUELL = JAHRGAENGE[0]

/** Findet der Kurs im Jahrgang eventuell nicht statt? */
export const istUnsicher = (jahrgang: Jahrgang, fach: string, kategorie: Kategorie) =>
  jahrgang.unsicher?.[fach]?.includes(kategorie) ?? false

/** Jahrgang zum Abiturjahr; unbekannte Jahre fallen auf den aktuellen zurück. */
export const jahrgang = (abitur: number): Jahrgang => JAHRGAENGE.find((j) => j.abitur === abitur) ?? AKTUELL
