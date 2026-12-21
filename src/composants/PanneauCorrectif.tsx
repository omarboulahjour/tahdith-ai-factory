import { Check, LoaderCircle, Sparkles, UserRound } from 'lucide-react'
import { useState } from 'react'
import { scenario } from '../donnees/scenarios'
import type { Faille } from '../donnees/types'
import { demanderCorrectif, refuser, reprendre, valider } from '../magasin/moteur'
import { Diff } from './Code'
import { EssaiAttaque } from './EssaiAttaque'

/** La pull request : explication, diff, tests, et la décision de l’ingénieur. */
export function PanneauCorrectif({ f }: { f: Faille }) {
  const [refus, setRefus] = useState(false)
  const [motif, setMotif] = useState('')
  const p = f.propositions[f.version]
  const motifs = f.scenario ? scenario(f.scenario).motifs : ['Ajouter un test supplémentaire', 'Tracer l’événement au journal']
  const pret = ['validation', 'deploiement', 'corrigee'].includes(f.statut) || f.escalade

  if (f.statut === 'ouverte' && !f.escalade)
    return (
      <div className="vide">
        <p>Aucun correctif n’a encore été préparé pour cette faille.</p>
        <button className="btn principal" onClick={() => demanderCorrectif(f.id)}><Sparkles size={17} />Demander un correctif à l’agent</button>
      </div>
    )

  return (
    <article className="pr">
      <header>
        <p className="meta">Pull request {f.id}, proposition {f.version + 1}</p>
        <h3>{p.resume}</h3>
      </header>
      {f.refus.length > 0 && (
        <ul className="retours">
          {f.refus.map((r, i) => <li key={i}><UserRound size={15} /><span><b>Votre retour :</b> {r}</span></li>)}
        </ul>
      )}
      {f.statut !== 'correctif' && <p className="explication">{p.explication}</p>}
      <Diff key={f.version} fichier={f.fichier} lignes={p.diff} anime={f.statut === 'correctif'} />

      {f.statut === 'correctif' ? (
        <p className="attente-agent"><LoaderCircle size={17} className="tourne" />L’agent rédige le correctif et son explication.</p>
      ) : (
        <ListeTests key={`t${f.version}`} tests={p.tests} finis={pret} />
      )}

      {f.scenario === 'sqli' && pret && <EssaiAttaque strict={f.version > 0} />}

      {f.statut === 'validation' && !refus && (
        <div className="decision">
          <p><b>À vous de décider.</b> Rien n’est déployé sans l’accord d’un ingénieur.</p>
          <div className="boutons">
            <button className="btn valider" onClick={() => valider(f.id)}><Check size={18} />Valider et déployer</button>
            <button className="btn" onClick={() => setRefus(true)}>Refuser</button>
          </div>
        </div>
      )}
      {f.statut === 'validation' && refus && (
        <form
          className="decision refus"
          onSubmit={(e) => {
            e.preventDefault()
            if (!motif.trim()) return
            refuser(f.id, motif.trim())
            setRefus(false)
            setMotif('')
          }}
        >
          <label htmlFor="motif">Que doit améliorer l’agent ?</label>
          <div className="puces">
            {motifs.map((m) => <button type="button" key={m} className={motif === m ? 'on' : ''} onClick={() => setMotif(m)}>{m}</button>)}
          </div>
          <input id="motif" value={motif} onChange={(e) => setMotif(e.target.value)} placeholder="Votre retour" autoFocus />
          <div className="boutons">
            <button className="btn principal" disabled={!motif.trim()}>Demander une nouvelle proposition</button>
            <button type="button" className="btn" onClick={() => setRefus(false)}>Annuler</button>
          </div>
        </form>
      )}
      {f.statut === 'deploiement' && <p className="attente-agent"><LoaderCircle size={17} className="tourne" />Correctif validé, déploiement en cours.</p>}
      {f.escalade && (
        <div className="decision">
          <p><b>L’agent n’a pas d’autre proposition fiable.</b> La faille est confiée à votre équipe, avec l’historique des échanges.</p>
          <div className="boutons"><button className="btn" onClick={() => reprendre(f.id)}>Reprendre la dernière proposition</button></div>
        </div>
      )}
    </article>
  )
}

function ListeTests({ tests, finis }: { tests: string[]; finis?: boolean }) {
  return (
    <section className={`tests ${finis ? 'finis' : ''}`}>
      <h4>{finis ? `${tests.length} tests réussis sur ${tests.length}` : 'Tests en cours'}</h4>
      <ul>{tests.map((t, i) => <li key={t} style={{ '--i': i } as React.CSSProperties}><Check size={16} />{t}</li>)}</ul>
    </section>
  )
}
