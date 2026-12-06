import { FooterDialog } from './FooterDialog'
import { Warnungen } from './Hinweis'

export const EMAIL = 'benjino@posteo.de'

/** Infos zur Seite und Kontaktadresse. */
export function Kontakt({ abitur }: { abitur: number }) {
  return (
    <FooterDialog titel="Kontakt">
      <p>Diese Website ist als Hilfe für meine Freunde gedacht. Bei Fragen, Fehlern oder Ideen schreib mir gern:</p>
      <p>
        <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
      </p>
      <Warnungen abitur={abitur} />
    </FooterDialog>
  )
}
