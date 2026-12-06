import type { Jahrgang } from './types'

/**
 * Festes Kursangebot für die Logik-Tests. Es ist bewusst von den echten
 * Jahrgängen entkoppelt, damit Änderungen am Angebot keine Tests brechen.
 */
export const TEST_JAHRGANG: Jahrgang = {
  abitur: 0,
  angebot: {
    deutsch: ['lk', 'gk', 'mgk'],
    englisch: ['lk', 'gk', 'mgk'],
    russisch: ['mgk'],
    kunst: ['lk'],
    ds: ['ak'],
    geografie: ['gk', 'mgk', 'ak'],
    politik: ['gk', 'mgk', 'ak'],
    mathe: ['lk', 'gk'],
    biologie: ['lk', 'ak'],
    chemie: ['lk', 'gk', 'mgk', 'ak'],
  },
}
