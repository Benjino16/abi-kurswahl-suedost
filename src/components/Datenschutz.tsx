import { FooterDialog } from './FooterDialog'
import { EMAIL } from './Kontakt'

/** Datenschutzerklärung: Hosting bei GitHub Pages, sonst nur lokale Speicherung im Browser. */
export function Datenschutz() {
  return (
    <FooterDialog titel="Datenschutz">
      <h3>Verantwortlich</h3>
      <p>
        Diese Seite ist ein privates, nicht-kommerzielles Projekt und nur für Freunde bestimmt. Kontakt: <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
      </p>

      <h3>Keine Cookies, kein Tracking</h3>
      <p>
        Die Seite setzt keine Cookies, nutzt keine Analyse- oder Tracking-Dienste und lädt keine Inhalte von fremden
        Servern.
      </p>

      <h3>Speicherung im Browser</h3>
      <p>
        Deine Kurswahl, eingetragene Noten, die gewählte Ansicht und das Farbschema sowie ob du den Hinweis beim ersten
        Besuch geschlossen hast, werden nur lokal in deinem Browser (localStorage) gespeichert, damit sie beim nächsten
        Besuch noch da sind. Diese Daten werden nicht übertragen. Du kannst sie jederzeit über die Website-Daten in
        deinem Browser löschen.
      </p>

      <h3>Hosting</h3>
      <p>
        Die Seite wird über GitHub Pages (GitHub Inc., USA) bereitgestellt. Beim Aufruf verarbeitet GitHub technisch
        notwendige Daten wie deine IP-Adresse, um die Seite auszuliefern und abzusichern (Art. 6 Abs. 1 lit. f DSGVO).
        Details stehen in der{' '}
        <a
          href="https://docs.github.com/de/site-policy/privacy-policies/github-general-privacy-statement"
          target="_blank"
          rel="noreferrer"
        >
          Datenschutzerklärung von GitHub
        </a>
        .
      </p>

      <h3>E-Mail</h3>
      <p>Wenn du mir schreibst, nutze ich deine Nachricht und Adresse nur, um dir zu antworten.</p>

      <h3>Deine Rechte</h3>
      <p>
        Du hast das Recht auf Auskunft, Berichtigung, Löschung und Einschränkung der Verarbeitung deiner Daten sowie auf
        Beschwerde bei einer Datenschutz-Aufsichtsbehörde.
      </p>
    </FooterDialog>
  )
}
