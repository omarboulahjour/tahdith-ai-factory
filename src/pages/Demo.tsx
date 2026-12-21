import { Check, FastForward, GitCommitHorizontal, RotateCcw, TriangleAlert } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { duree } from '../composants/Badges'
import { Editeur } from '../composants/Code'
import { Compteur, mention, niveau } from '../composants/Compteur'
import { PanneauCorrectif } from '../composants/PanneauCorrectif'
import { SCENARIOS, scenario } from '../donnees/scenarios'
import type { Scenario, ScenarioId } from '../donnees/types'
import { ecrire, scoreDe, useMagasin, type Execution, type Phase } from '../magasin/magasin'
import { commiter, fermerExecution, nomApp, occupee } from '../magasin/moteur'

const ETAPES = ['Introduire une faille', 'Les agents la détectent', 'Le correctif arrive', 'Un ingénieur valide']
const rang = (p?: Phase) => (!p ? 0 : p === 'surveillance' || p === 'analyse' ? 1 : p === 'correctif' || p === 'tests' ? 2 : p === 'termine' ? 4 : 3)

const CHAINE: { p: Phase; t: string; d: string }[] = [
  { p: 'surveillance', t: 'Surveillance continue', d: 'GitHub Actions' },
  { p: 'analyse', t: 'Analyse des failles', d: 'Semgrep et Trivy' },
  { p: 'correctif', t: 'Correctif proposé', d: 'Modèle open-weight local' },
  { p: 'tests', t: 'Tests automatiques', d: 'Suite de l’application' },
  { p: 'validation', t: 'Validation humaine', d: 'Ingénieur sécurité' },
  { p: 'deploiement', t: 'Déploiement', d: 'CI/CD' },
]

export function Demo() {
  const ex = useMagasin((s) => s.execution)
  const failles = useMagasin((s) => s.failles)
  const vitesse = useMagasin((s) => s.vitesse)
  const [choix, setChoix] = useState<ScenarioId>(ex?.scenario ?? 'sqli')
  const s = scenario(ex?.scenario ?? choix)
  const f = ex ? failles.find((x) => x.id === ex.failleId) : undefined
  const score = scoreDe(failles, 'portail')
  const etape = rang(ex?.phase)

  return (
    <div className="page demo">
      <div className="titre-demo">
        <h1>Démo en direct</h1>
        <div className="outils">
          {ex && <Chrono ex={ex} />}
          <button className={`btn petit ${vitesse === 3 ? 'actif' : ''}`} aria-pressed={vitesse === 3} onClick={() => ecrire({ vitesse: vitesse === 3 ? 1 : 3 })}><FastForward size={16} />Accélérer ×3</button>
        </div>
      </div>
      <ol className="etapes">
        {ETAPES.map((t, i) => (
          <li key={t} className={i < etape ? 'faite' : i === etape ? 'encours' : ''} aria-current={i === etape ? 'step' : undefined}>
            <span>{i < etape ? <Check size={16} /> : i + 1}</span>{t}
          </li>
        ))}
      </ol>

      <div className="scene">
        <section className="gauche">
          {!ex && <Choix choix={choix} setChoix={setChoix} />}
          {(!ex || !f || f.statut === 'ouverte') && ex?.phase !== 'escalade' && <Redaction key={s.id} s={s} ex={ex} detectee={!!f} />}
          {ex && f && (f.statut !== 'ouverte' || f.escalade) && f.statut !== 'corrigee' && <PanneauCorrectif f={f} />}
          {ex?.phase === 'termine' && <Bilan ex={ex} score={score} titre={s.faille.titre} />}
        </section>

        <aside className="droite">
          <div className={`score-vif ${niveau(score)}`}>
            <p>{nomApp('portail')}</p>
            <strong><Compteur valeur={score} /><small>/100</small></strong>
            <p>{mention(score)}</p>
          </div>
          <ol className="chaine">
            {CHAINE.map((c, i) => {
              const iActif = ex ? (ex.phase === 'termine' ? 6 : ex.phase === 'escalade' ? 4 : CHAINE.findIndex((x) => x.p === ex.phase)) : -1
              return (
                <li key={c.p} className={i < iActif ? 'faite' : i === iActif ? 'encours' : ''}>
                  <span className="puce">{i < iActif && <Check size={13} />}</span><b>{c.t}</b><span>{c.d}</span>
                </li>
              )
            })}
          </ol>
          <Traces ex={ex} />
        </aside>
      </div>
    </div>
  )
}

function Choix({ choix, setChoix }: { choix: ScenarioId; setChoix: (s: ScenarioId) => void }) {
  return (
    <fieldset className="choix">
      <legend>Quelle faille introduire dans le portail adhérents ?</legend>
      {SCENARIOS.map((s) => (
        <label key={s.id} className={choix === s.id ? 'on' : ''}>
          <input type="radio" name="scenario" value={s.id} checked={choix === s.id} onChange={() => setChoix(s.id)} />
          <b>{s.nom}</b><span>{s.accroche}</span>
        </label>
      ))}
    </fieldset>
  )
}

/** L’éditeur : les lignes vulnérables s’écrivent sous les yeux du jury. */
function Redaction({ s, ex, detectee }: { s: Scenario; ex: Execution | null; detectee: boolean }) {
  const total = s.insertion.join('\n').length
  const [n, setN] = useState(ex ? total : 0)
  const [ecrit, setEcrit] = useState(!!ex)
  useEffect(() => {
    if (!ecrit || n >= total) return
    const m = setTimeout(() => setN((x) => Math.min(total, x + 3)), 22)
    return () => clearTimeout(m)
  }, [ecrit, n, total])

  const { lignes, marques, curseur } = useMemo(() => {
    const saisies = ecrit ? s.insertion.join('\n').slice(0, n).split('\n') : []
    return {
      lignes: [...s.base.slice(0, s.apres), ...saisies, ...s.base.slice(s.apres)],
      marques: new Set(saisies.map((_, i) => s.apres + i)),
      curseur: ecrit && n < total ? s.apres + saisies.length - 1 : undefined,
    }
  }, [s, n, ecrit, total])
  const fini = ecrit && n >= total

  return (
    <>
      <Editeur fichier={s.faille.fichier} lignes={lignes} marques={marques} curseur={curseur} alerte={detectee ? s.apres : undefined} />
      {detectee ? (
        <div className="constat-faille" role="status">
          <TriangleAlert size={20} />
          <div><b>{s.faille.titre}</b><p>{s.faille.description}</p><p><b>Risque :</b> {s.faille.impact}</p></div>
        </div>
      ) : ex ? (
        <p className="aide">Le commit est parti. Les agents analysent le fichier modifié.</p>
      ) : (
        <div className="boutons">
          {!ecrit
            ? <button className="btn principal grand" onClick={() => setEcrit(true)}>Écrire le code vulnérable</button>
            : <button className="btn principal grand" disabled={!fini} onClick={() => commiter(s.id)}><GitCommitHorizontal size={19} />Commiter</button>}
          {fini && <span className="message-commit">{s.commit}</span>}
        </div>
      )}
    </>
  )
}

function Bilan({ ex, score, titre }: { ex: Execution; score: number; titre: string }) {
  const creux = useMagasin((s) => s.historique.portail.findLast((p) => p.note === `${ex.failleId} détectée`)?.score ?? 0)
  return (
    <div className="bilan-demo" role="status">
      <h2>Faille corrigée en {duree(ex.fin! - ex.debut)}</h2>
      <p>{titre}. Le correctif validé est en production.</p>
      <div className="remontee">
        <div><span>Avant le commit</span><b>{ex.scoreAvant}</b></div>
        <div className="bas"><span>Faille détectée</span><b>{creux}</b></div>
        <div className="haut"><span>Après validation</span><b>{score}</b></div>
      </div>
      <p className="note">Durée de la simulation. Avec de vrais outils, comptez quelques minutes.</p>
      <div className="boutons">
        <Link className="btn principal" to="/app">Voir le tableau de bord</Link>
        <Link className="btn" to={`/app/failles/${ex.failleId}`}>Revoir le correctif</Link>
        <button className="btn" onClick={fermerExecution}><RotateCcw size={16} />Essayer une autre faille</button>
      </div>
    </div>
  )
}

function Chrono({ ex }: { ex: Execution }) {
  const [t, setT] = useState(Date.now())
  const actif = occupee(ex.phase)
  useEffect(() => {
    if (!actif) return
    const m = setInterval(() => setT(Date.now()), 500)
    return () => clearInterval(m)
  }, [actif])
  if (ex.phase === 'escalade') return null
  return <span className="chrono">Depuis le commit : <b>{duree(Math.max(0, (ex.fin ?? t) - ex.debut))}</b></span>
}

function Traces({ ex }: { ex: Execution | null }) {
  const zone = useRef<HTMLOListElement>(null)
  useEffect(() => { zone.current?.scrollTo({ top: 1e6 }) }, [ex?.traces.length])
  return (
    <div className="traces">
      <h2>Journal des agents</h2>
      {!ex ? <p>Les agents attendent le prochain commit.</p> : (
        <ol ref={zone} aria-live="polite" tabIndex={0}>
          {ex.traces.map((t) => <li key={t.id} className={t.ton}><b>{t.source}</b> {t.texte}</li>)}
        </ol>
      )}
    </div>
  )
}
