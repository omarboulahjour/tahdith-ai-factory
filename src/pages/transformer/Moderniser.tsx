import { ArrowRight, LoaderCircle } from 'lucide-react'
import { useState } from 'react'
import { ETAPES_MIGRATION, MODULES } from '../../donnees/transformer'
import { useMagasin } from '../../magasin/magasin'
import { migrer } from '../../magasin/moteur'

const DOSSIERS = [
  ['2026-1184', 'IDRISSI SAMIRA', 'Consultation', '350,00', 'À vérifier'],
  ['2026-1183', 'OUAZZANI KARIM', 'Pharmacie', '128,50', 'Accepté'],
  ['2026-1181', 'BENJELLOUN LEILA', 'Analyses', '940,00', 'Accepté'],
  ['2026-1176', 'CHRAIBI OMAR', 'Consultation', '300,00', 'À vérifier'],
]

export function Moderniser() {
  const modules = useMagasin((s) => s.modules)
  const [coupe, setCoupe] = useState(50)
  const [lances, setLances] = useState<string[]>([])
  const total = Object.values(modules).filter((m) => m === 4).length
  return (
    <>
      <p className="chapo">L’application métier passe d’Oracle Forms au web, module par module. Chaque module est contrôlé avant sa mise en production.</p>
      <section className="avant-apres" style={{ '--c': `${coupe}%` } as React.CSSProperties}>
        <div className="cadre">
          <Moderne />
          <div className="couche"><Ancien /></div>
          <span className="poignee" aria-hidden="true" />
          <input type="range" min="0" max="100" value={coupe} onChange={(e) => setCoupe(+e.target.value)} aria-label="Comparer l’ancien et le nouvel écran" />
        </div>
        <p className="bornes"><span>Écran Oracle Forms</span><span>Glissez pour comparer</span><span>Écran Tahdith</span></p>
      </section>
      <section>
        <h2>{total} modules sur {MODULES.length} en production</h2>
        <ul className="modules">
          {MODULES.map((m) => {
            const e = modules[m.id]
            const encours = lances.includes(m.id) && e < 4
            return (
              <li key={m.id}>
                <span className="quoi"><b>{m.nom}</b><small>{m.ecrans} écrans</small></span>
                <span className="vers">{m.origine} <ArrowRight size={15} /> {m.cible}</span>
                <span className="avance"><span className="progres" role="img" aria-label={ETAPES_MIGRATION[e]}>{[1, 2, 3, 4].map((i) => <i key={i} className={i <= e ? 'on' : ''} />)}</span>{ETAPES_MIGRATION[e]}</span>
                {e < 4 ? <button className="btn petit" disabled={encours} onClick={() => { setLances([...lances, m.id]); migrer(m.id) }}>{encours ? <><LoaderCircle size={15} className="tourne" />Migration</> : e ? 'Continuer' : 'Migrer'}</button> : <span className="statut bon">En service</span>}
              </li>
            )
          })}
        </ul>
      </section>
    </>
  )
}

const Ancien = () => (
  <div className="ancien" aria-hidden="true">
    <div className="t">GEST_DOSS - [F_INSTR_0012] - Instruction dossiers</div>
    <div className="m"><u>A</u>ction&nbsp; <u>E</u>dition&nbsp; <u>R</u>equête&nbsp; <u>B</u>loc&nbsp; <u>E</u>nregistrement&nbsp; <u>A</u>ide</div>
    <div className="z"><span>NUM_DOSS</span><b>2026-1184</b><span>COD_ADH</span><b>20418837</b><span>DT_DEP</span><b>14/12/2026</b><span>ETAT</span><b>AV</b></div>
    <table><thead><tr><th>N°</th><th>NOM_ADH</th><th>LIB_ACTE</th><th>MT</th><th>ST</th></tr></thead><tbody>{DOSSIERS.map((d) => <tr key={d[0]}>{d.map((c, i) => <td key={i}>{i === 4 ? (c === 'Accepté' ? 'AC' : 'AV') : c}</td>)}</tr>)}</tbody></table>
    <div className="b"><span>F10 Valider</span><span>F7 Requête</span><span>Quitter</span></div>
    <div className="e">Enregistrement : 1/4 &nbsp; &lt;OSC&gt; &lt;DBG&gt;</div>
  </div>
)

const Moderne = () => (
  <div className="moderne" aria-hidden="true">
    <div className="h"><b>Instruction des dossiers</b><span>2 à vérifier</span></div>
    <ul>{DOSSIERS.map((d) => <li key={d[0]}><span><b>{d[1].split(' ').reverse().map((m) => m[0] + m.slice(1).toLowerCase()).join(' ')}</b><small>Dossier {d[0]}</small></span><span>{d[2]}</span><span>{d[3]} MAD</span><em className={d[4] === 'Accepté' ? 'ok' : ''}>{d[4]}</em></li>)}</ul>
  </div>
)
