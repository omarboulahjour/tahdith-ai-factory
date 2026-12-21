import { ArrowRight, Play } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { BadgeGravite, BadgeStatut, duree, ilYA } from '../composants/Badges'
import { Compteur, mention, niveau } from '../composants/Compteur'
import { GraphScore } from '../composants/GraphScore'
import { Zellige, type EtatTuile } from '../composants/Zellige'
import { APPLICATIONS, application } from '../donnees/organisation'
import type { Faille } from '../donnees/types'
import { ecrire, scoreDe, useMagasin } from '../magasin/magasin'
import { nomApp } from '../magasin/moteur'

export const etatTuile = (f: Faille): EtatTuile => (f.statut === 'corrigee' ? 'repare' : f.statut === 'ouverte' ? 'faille' : 'attente')

export function TableauDeBord() {
  const { failles, historique, journal, appli, execution } = useMagasin()
  const [tuile, setTuile] = useState<number | null>(null)
  const app = application(appli)
  const miennes = failles.filter((f) => f.app === appli)
  const actives = miennes.filter((f) => f.statut !== 'corrigee')
  const score = scoreDe(failles, appli)
  const attente = failles.filter((f) => f.statut === 'validation')
  const etats = useMemo(() => {
    const e: Record<number, EtatTuile> = {}
    // les failles actives passent devant les tuiles déjà réparées
    for (const f of [...miennes].sort((a, b) => Number(a.statut !== 'corrigee') - Number(b.statut !== 'corrigee'))) e[f.tuile] = etatTuile(f)
    return e
  }, [failles, appli])
  useEffect(() => setTuile(null), [appli])

  const surTuile = tuile === null ? undefined : miennes.find((f) => f.tuile === tuile && f.statut !== 'corrigee') ?? miennes.find((f) => f.tuile === tuile)
  const corrigees = miennes.filter((f) => f.corrigee)
  const delai = corrigees.length ? corrigees.reduce((s, f) => s + f.corrigee! - f.detectee, 0) / corrigees.length : 0

  return (
    <div className="page">
      <div className="choix-app" role="group" aria-label="Application">
        {APPLICATIONS.map((a) => {
          const s = scoreDe(failles, a.id)
          return (
            <button key={a.id} className={a.id === appli ? 'on' : ''} aria-pressed={a.id === appli} onClick={() => ecrire({ appli: a.id })}>
              <span>{a.nom}</span><b className={niveau(s)}>{s}</b>
            </button>
          )
        })}
      </div>

      <div className="tdb">
        <section className="panneau-mur">
          <div className={`resume ${niveau(score)}`}>
            <p className="grand-score"><Compteur valeur={score} /><small>/100</small></p>
            <div>
              <h1>{app.nom} : {mention(score).toLowerCase()}</h1>
              <p>{actives.length === 0 ? 'Aucune faille connue dans les 40 modules.' : `${actives.length} faille${actives.length > 1 ? 's' : ''} à traiter dans les 40 modules.`} {delai > 0 && `Délai moyen de correction : ${delai < 3_600_000 ? duree(delai) : `${Math.round(delai / 3_600_000)} h`}.`}</p>
            </div>
          </div>
          <Zellige
            colonnes={8} rangees={5} etats={etats} noms={app.modules} selection={tuile} surTuile={(i) => setTuile(i === tuile ? null : i)}
            balayage={!!execution && ['surveillance', 'analyse'].includes(execution.phase) && appli === 'portail'}
            titre={`Les 40 modules de ${app.nom}`}
          />
          <div className="sous-mur">
            {tuile === null ? (
              <ul className="legende">
                <li className="sain">Sain</li><li className="faille">Faille ouverte</li><li className="attente">Correctif en cours</li><li className="repare">Réparé</li>
              </ul>
            ) : (
              <p className="fiche-tuile"><code>{app.modules[tuile]}</code>{surTuile ? <Link to={`/app/failles/${surTuile.id}`}>{surTuile.titre} <ArrowRight size={16} /></Link> : <span>Aucune faille connue, contrôlé à chaque commit.</span>}</p>
            )}
          </div>
        </section>

        <div className="cote">
          <section>
            <h2>Score à chaque contrôle</h2>
            <GraphScore key={appli} points={historique[appli]} />
          </section>
          <section>
            <h2>À valider par un ingénieur</h2>
            {attente.length === 0 ? <p className="rien">Aucun correctif en attente.</p> : (
              <ul className="liste-attente">
                {attente.map((f) => (
                  <li key={f.id}><Link to={`/app/failles/${f.id}`}><span><b>{f.titre}</b><small>{nomApp(f.app)}, {ilYA(f.detectee)}</small></span><BadgeGravite g={f.gravite} /></Link></li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      <div className="tdb bas">
        <section>
          <h2>Failles à traiter</h2>
          {actives.length === 0 ? <p className="rien">Rien à traiter sur cette application.</p> : (
            <ul className="liste-failles">
              {actives.map((f) => <li key={f.id}><Link to={`/app/failles/${f.id}`}><b>{f.titre}</b><BadgeGravite g={f.gravite} /><BadgeStatut f={f} /></Link></li>)}
            </ul>
          )}
          <Link className="btn" to="/app/demo"><Play size={16} />Introduire une faille en direct</Link>
        </section>
        <section>
          <h2>Activité des agents</h2>
          <ul className="journal">
            {journal.slice(0, 7).map((j) => (
              <li key={j.id} className={j.ton}><i /><span>{j.texte}<small>{nomApp(j.app)}</small></span><time>{ilYA(j.t)}</time></li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
