import { useMemo, type ReactNode } from 'react'
import { gefuehrteAnzeige } from './anzeige'
import { Notenrechner } from './components/Notenrechner'
import { SlotKarte } from './components/SlotKarte'
import { KurswahlUebersicht } from './components/Uebersicht'
import { JAHRGAENGE, jahrgang } from './domain/jahrgaenge'
import { leerePunkte } from './domain/noten'
import { istVervollstaendigbar } from './domain/solver'
import { KATEGORIEN, SLOTS, leereWahl, type SlotId } from './domain/types'
import { normalisiere, useGespeicherterZustand, wechsleJahrgang, type Ansicht } from './zustand'

const TABS: { id: Ansicht; label: ReactNode }[] = [
  {
    id: 'wahl',
    label: (
      <>
        Kurswahl<span className="nur-breit">-Helfer</span>
      </>
    ),
  },
  { id: 'noten', label: 'Notenrechner' },
]

function App() {
  const [zustand, setZustand] = useGespeicherterZustand()
  const { abitur, ansicht, wahl, punkte, skala } = zustand
  const j = jahrgang(abitur)

  const anzeige = useMemo(() => gefuehrteAnzeige(j, wahl), [j, wahl])
  const sackgasse = ansicht === 'wahl' && !istVervollstaendigbar(j, wahl)

  const waehle = (slot: SlotId, id: string | null) => setZustand((z) => ({ ...z, wahl: { ...z.wahl, [slot]: id } }))
  const setAnsicht = (a: Ansicht) => setZustand((z) => ({ ...z, ansicht: a }))
  const zuruecksetzen = () =>
    setZustand((z) => (z.ansicht === 'noten' ? { ...z, punkte: leerePunkte() } : { ...z, wahl: leereWahl() }))
  const grundzustand = normalisiere({ ...zustand, wahl: leereWahl() }).wahl
  const hatAuswahl =
    ansicht === 'noten'
      ? SLOTS.some((s) => punkte[s.id] !== null)
      : SLOTS.some((s) => wahl[s.id] !== grundzustand[s.id])

  return (
    <main>
      <div className="steuerung">
        <div className="modus tabs" role="group" aria-label="Ansicht">
          {TABS.map((t) => (
            <button key={t.id} type="button" aria-pressed={ansicht === t.id} onClick={() => setAnsicht(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="zuruecksetzen"
          aria-label="Zurücksetzen"
          onClick={zuruecksetzen}
          disabled={!hatAuswahl}
        >
          <span className="nur-breit">Zurücksetzen</span>
          <span className="nur-schmal" aria-hidden="true">
            ↺
          </span>
        </button>
      </div>

      {ansicht === 'noten' ? (
        <Notenrechner
          wahl={wahl}
          punkte={punkte}
          skala={skala}
          onPunkte={(slot, p) => setZustand((z) => ({ ...z, punkte: { ...z.punkte, [slot]: p } }))}
          onSkala={(s) => setZustand((z) => ({ ...z, skala: s }))}
        />
      ) : (
        <>
          {sackgasse && (
            <div className="sackgasse" role="alert">
              Deine aktuelle Auswahl lässt sich nicht mehr regelkonform vervollständigen. Entferne einzelne Fächer oder
              setze die Wahl zurück.
            </div>
          )}

          <div className="raster">
            {KATEGORIEN.map((k) => (
              <section key={k.id} className="kategorie">
                <h2>{k.label}</h2>
                {SLOTS.filter((s) => s.kategorie === k.id).map((slot) => (
                  <SlotKarte
                    key={slot.id}
                    slot={slot}
                    gewaehlt={wahl[slot.id]}
                    anzeige={anzeige[slot.id]}
                    onWaehle={(id) => waehle(slot.id, id)}
                  />
                ))}
              </section>
            ))}
          </div>

          <KurswahlUebersicht wahl={wahl} jahrgang={j} />
        </>
      )}

      <footer className="jahrgang">
        <label>
          Kursangebot für das Abitur{' '}
          <select value={abitur} onChange={(e) => setZustand((z) => wechsleJahrgang(z, Number(e.target.value)))}>
            {JAHRGAENGE.map((jg) => (
              <option key={jg.abitur} value={jg.abitur}>
                {jg.abitur}
              </option>
            ))}
          </select>
        </label>
      </footer>
    </main>
  )
}

export default App
