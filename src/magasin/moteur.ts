import { application } from '../donnees/organisation'
import { scenario as trouverScenario } from '../donnees/scenarios'
import { ETAPES_MIGRATION, MODULES, demarche } from '../donnees/transformer'
import type { AppId, Faille, ScenarioId } from '../donnees/types'
import { ecrire, etatInitial, lire, scoreDe, type DossierUsager, type Evenement, type Phase, type Trace } from './magasin'

/*
 * Moteur de simulation de la boucle Protéger.
 * Aucun code n’est réellement analysé : les étapes sont jouées avec des minuteries,
 * hors de React, pour continuer quand on change d’écran.
 */

let minuteries: number[] = []
let compteur = Date.now()
const id = () => ++compteur
const apres = (ms: number, action: () => void) => {
  minuteries.push(window.setTimeout(action, ms / lire().vitesse))
}

const majFaille = (cible: string, maj: Partial<Faille>) =>
  ecrire((e) => ({ failles: e.failles.map((f) => (f.id === cible ? { ...f, ...maj } : f)) }))

const trouver = (cible: string) => lire().failles.find((f) => f.id === cible)

const consigner = (app: AppId, ton: Evenement['ton'], texte: string, failleId?: string) =>
  ecrire((e) => ({ journal: [{ id: id(), t: Date.now(), app, ton, texte, failleId }, ...e.journal].slice(0, 60) }))

const noterScore = (app: AppId, note: string) =>
  ecrire((e) => ({ historique: { ...e.historique, [app]: [...e.historique[app], { score: scoreDe(e.failles, app), note }] } }))

const phase = (failleId: string, p: Phase, fin?: number) =>
  ecrire((e) => (e.execution?.failleId === failleId ? { execution: { ...e.execution, phase: p, fin: fin ?? e.execution.fin } } : {}))

const tracer = (failleId: string, source: string, texte: string, ton?: Trace['ton']) =>
  ecrire((e) =>
    e.execution?.failleId === failleId ? { execution: { ...e.execution, traces: [...e.execution.traces, { id: id(), source, texte, ton }] } } : {},
  )

export const occupee = (p?: Phase) => !!p && p !== 'termine' && p !== 'escalade'

/** Joue le commit d’un scénario : surveillance, analyse, puis correctif. */
export function commiter(sid: ScenarioId) {
  const e = lire()
  if (occupee(e.execution?.phase)) return
  const s = trouverScenario(sid)
  const m = s.faille
  const fid = `TAH-${e.prochain}`
  const sha = Math.floor(Math.random() * 0xfffffff).toString(16).padStart(7, '0')
  ecrire({
    prochain: e.prochain + 1,
    appli: m.app,
    // rejouer un scénario remplace son passage précédent
    failles: e.failles.filter((f) => f.scenario !== sid),
    execution: { scenario: sid, failleId: fid, sha, phase: 'surveillance', debut: Date.now(), scoreAvant: 0, traces: [] },
  })
  ecrire((x) => ({ execution: { ...x.execution!, scoreAvant: scoreDe(x.failles, m.app) } }))

  tracer(fid, 'git', `Commit ${sha} reçu : ${s.commit}`)
  apres(900, () => tracer(fid, 'CI', 'Chaîne d’intégration déclenchée'))
  apres(1700, () => tracer(fid, 'Surveillance', `1 fichier modifié : ${m.fichier}`))
  apres(2600, () => {
    phase(fid, 'analyse')
    tracer(fid, m.outil, m.outil === 'Trivy' ? 'Analyse des dépendances' : 'Analyse du code modifié')
  })
  apres(4600, () => {
    ecrire((x) => ({
      failles: [{ ...m, id: fid, statut: 'ouverte', version: 0, refus: [], detectee: Date.now(), scenario: sid }, ...x.failles],
    }))
    noterScore(m.app, `${fid} détectée`)
    tracer(fid, m.outil, `${s.regle}, ligne ${m.ligne}`, 'alerte')
    consigner(m.app, 'alerte', `Faille ${fid} détectée`, fid)
  })
  apres(6400, () => tracer(fid, 'Agent analyste', `Gravité ${{ critique: 'critique', elevee: 'élevée', moyenne: 'moyenne', faible: 'faible' }[m.gravite]} : ${m.titre}`, 'alerte'))
  apres(11500, () => demanderCorrectif(fid))
}

/** L’agent correcteur prépare une proposition, puis lance les tests. */
export function demanderCorrectif(fid: string) {
  const f = trouver(fid)
  if (!f) return
  const p = f.propositions[f.version]
  majFaille(fid, { statut: 'correctif', escalade: false })
  phase(fid, 'correctif')
  tracer(fid, 'Agent correcteur', f.version ? 'Nouvelle proposition à partir de votre retour' : 'Lecture du fichier et de ses appels')
  apres(1700, () => tracer(fid, 'Agent correcteur', p.resume))
  apres(4800, () => {
    majFaille(fid, { statut: 'tests' })
    phase(fid, 'tests')
    p.tests.forEach((t, i) => apres(700 * (i + 1), () => tracer(fid, 'Tests', t, 'bon')))
    apres(700 * (p.tests.length + 1) + 300, () => {
      majFaille(fid, { statut: 'validation' })
      phase(fid, 'validation')
      tracer(fid, 'Agent correcteur', 'Pull request ouverte, en attente d’un ingénieur')
      consigner(f.app, 'attente', `Correctif ${fid} prêt, en attente de validation`, fid)
    })
  })
}

export function valider(fid: string) {
  const f = trouver(fid)
  if (f?.statut !== 'validation') return
  majFaille(fid, { statut: 'deploiement' })
  phase(fid, 'deploiement')
  tracer(fid, 'Ingénieur', 'Correctif validé', 'bon')
  apres(1100, () => tracer(fid, 'CI/CD', 'Fusion et déploiement en cours'))
  apres(2800, () => {
    majFaille(fid, { statut: 'corrigee', corrigee: Date.now() })
    noterScore(f.app, `${fid} corrigée`)
    tracer(fid, 'CI/CD', 'Version corrigée en production', 'bon')
    consigner(f.app, 'bon', `Correctif ${fid} déployé`, fid)
    phase(fid, 'termine', Date.now())
  })
}

export function refuser(fid: string, motif: string) {
  const f = trouver(fid)
  if (f?.statut !== 'validation') return
  const refus = [...f.refus, motif]
  tracer(fid, 'Ingénieur', `Correctif refusé : ${motif}`, 'alerte')
  if (f.version + 1 < f.propositions.length) {
    majFaille(fid, { refus, version: f.version + 1 })
    consigner(f.app, 'info', `Correctif ${fid} refusé, nouvelle proposition demandée`, fid)
    demanderCorrectif(fid)
  } else {
    majFaille(fid, { refus, statut: 'ouverte', escalade: true })
    phase(fid, 'escalade')
    tracer(fid, 'Agent correcteur', 'Pas d’autre proposition fiable : la faille est confiée à l’équipe')
    consigner(f.app, 'info', `${fid} confiée à l’équipe après refus`, fid)
  }
}

/** Remet la dernière proposition en validation après une reprise par l’équipe. */
export function reprendre(fid: string) {
  majFaille(fid, { statut: 'validation', escalade: false })
  phase(fid, 'validation')
}

export const fermerExecution = () => ecrire((e) => (occupee(e.execution?.phase) ? {} : { execution: null }))

export function reinitialiser() {
  minuteries.forEach(clearTimeout)
  minuteries = []
  ecrire({ ...etatInitial(), vitesse: lire().vitesse })
}

/* Volet Transformer */

export function migrer(mid: string) {
  const etape = lire().modules[mid]
  if (etape >= ETAPES_MIGRATION.length - 1) return
  ecrire((e) => ({ modules: { ...e.modules, [mid]: etape + 1 } }))
  if (etape + 1 < ETAPES_MIGRATION.length - 1) apres(1600, () => migrer(mid))
  else consigner('dossiers', 'bon', `Module « ${MODULES.find((m) => m.id === mid)!.nom} » migré, contrôlé et mis en production`)
}

export function deposer(did: string, nom: string, nature: string): DossierUsager {
  const d = demarche(did)
  const n = 413 + lire().dossiers.length
  const dossier = { ref: `${d.prefixe}-${new Date().getFullYear()}-0${n}`, demarche: did, nom, nature, etape: 1, t: Date.now() }
  ecrire((e) => ({ dossiers: [dossier, ...e.dossiers] }))
  return dossier
}

export const avancer = (ref: string) => ecrire((e) => ({ dossiers: e.dossiers.map((d) => (d.ref === ref ? { ...d, etape: d.etape + 1 } : d)) }))
export const rejeter = (ref: string) => ecrire((e) => ({ dossiers: e.dossiers.map((d) => (d.ref === ref ? { ...d, rejete: true } : d)) }))
export const nomApp = (a: AppId) => application(a).nom
