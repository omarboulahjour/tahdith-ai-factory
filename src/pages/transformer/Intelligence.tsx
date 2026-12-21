import { Thermometer, Users, Zap } from 'lucide-react'
import { useEffect, useState } from 'react'

const HEURES = [
  [8, 14, 16], [9, 31, 29], [10, 46, 42], [11, 52, 55], [12, 33, 36], [13, 21, 19], [14, null, 38], [15, null, 47], [16, null, 28],
] as [number, number | null, number][]
const MAX = 60

type Mesures = { temp: number[]; file: number[]; watt: number[] }
const depart: Mesures = {
  temp: Array.from({ length: 24 }, (_, i) => 19.4 + Math.sin(i / 3) * 0.4),
  file: Array.from({ length: 24 }, (_, i) => Math.round(9 + Math.sin(i / 2.4) * 3)),
  watt: Array.from({ length: 24 }, (_, i) => 6.2 + Math.cos(i / 3.1) * 0.5),
}

export function Intelligence() {
  const [m, setM] = useState(depart)
  const [chaud, setChaud] = useState(false)
  const [vise, setVise] = useState<number | null>(null)
  useEffect(() => {
    const t = setInterval(() => {
      setM((x) => {
        const dt = x.temp.at(-1)!
        const cible = chaud ? 31 : 19.5
        return {
          temp: [...x.temp.slice(1), dt + (cible - dt) * 0.3 + (Math.random() - 0.5) * 0.3],
          file: [...x.file.slice(1), Math.max(2, Math.min(18, x.file.at(-1)! + Math.round((Math.random() - 0.5) * 3)))],
          watt: [...x.watt.slice(1), Math.max(5, Math.min(8, x.watt.at(-1)! + (Math.random() - 0.5) * 0.4))],
        }
      })
    }, 1500)
    return () => clearInterval(t)
  }, [chaud])
  const temp = m.temp.at(-1)!
  const alerte = temp > 26

  return (
    <>
      <p className="chapo">Une fois le système modernisé, les capteurs et les données des agences l’alimentent en direct. Mesures simulées.</p>
      <div className="capteurs">
        <Capteur I={Thermometer} nom="Salle des archives" valeur={`${temp.toFixed(1).replace('.', ',')} °C`} serie={m.temp} bornes={[17, 33]} alerte={alerte} />
        <Capteur I={Users} nom="File d’attente, agence de Rabat" valeur={`${m.file.at(-1)} personnes`} serie={m.file} bornes={[0, 20]} />
        <Capteur I={Zap} nom="Consommation du siège" valeur={`${m.watt.at(-1)!.toFixed(1).replace('.', ',')} kW`} serie={m.watt} bornes={[4, 9]} />
      </div>
      <div className={`incident ${alerte ? 'on' : ''}`} role="status">
        <p>{alerte ? <><b>Surchauffe dans la salle des archives.</b> L’agent recommande de vérifier la climatisation et a prévenu le responsable du site.</> : chaud ? 'La température monte dans la salle des archives.' : 'Tous les capteurs sont dans leurs limites. L’alerte part au-dessus de 26 °C.'}</p>
        <button className="btn petit" onClick={() => setChaud(!chaud)}>{chaud ? 'Rétablir la climatisation' : 'Simuler une surchauffe'}</button>
      </div>
      <section className="affluence">
        <h2>Le modèle prévoit un second pic à 15 h</h2>
        <p>Visiteurs par heure, agence de Rabat, aujourd’hui</p>
        <ul className="legende"><li className="sain">Constaté</li><li className="prevu">Prévu</li></ul>
        <div className="colonnes">
          {HEURES.map(([h, reel, prevu], i) => (
            <div key={h} tabIndex={0} onPointerEnter={() => setVise(i)} onPointerLeave={() => setVise(null)} onFocus={() => setVise(i)} onBlur={() => setVise(null)} aria-label={`${h} h : ${reel === null ? '' : `${reel} constatés, `}${prevu} prévus`}>
              <div className="paire">
                {reel !== null && <i className="reel" style={{ height: `${(reel / MAX) * 100}%` }} />}
                <i className="prev" style={{ height: `${(prevu / MAX) * 100}%` }}>{h === 15 && <b>{prevu}</b>}</i>
              </div>
              <span>{h} h</span>
              {vise === i && <div className="bulle"><b>{h} h</b>{reel !== null && <span>{reel} constatés</span>}<span>{prevu} prévus</span></div>}
            </div>
          ))}
        </div>
        <p className="conseil"><b>Conseil de l’agent :</b> ouvrir un troisième guichet entre 14 h 30 et 16 h.</p>
      </section>
    </>
  )
}

function Capteur({ I, nom, valeur, serie, bornes: [a, b], alerte }: { I: typeof Zap; nom: string; valeur: string; serie: number[]; bornes: [number, number]; alerte?: boolean }) {
  const pts = serie.map((v, i) => `${(i / (serie.length - 1)) * 200},${50 - ((v - a) / (b - a)) * 46}`).join(' ')
  return (
    <div className={alerte ? 'alerte' : ''}>
      <p><I size={18} />{nom}</p>
      <strong>{valeur}</strong>
      <svg viewBox="0 0 200 52" preserveAspectRatio="none" aria-hidden="true"><polyline points={pts} fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" /></svg>
    </div>
  )
}
