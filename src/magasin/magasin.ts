import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { APPLICATIONS, faillesInitiales } from '../donnees/organisation'
import { MODULES } from '../donnees/transformer'
import type { AppId, Faille, Gravite, ScenarioId } from '../donnees/types'

export type Phase = 'surveillance' | 'analyse' | 'correctif' | 'tests' | 'validation' | 'deploiement' | 'termine' | 'escalade'

export type Trace = { id: number; source: string; texte: string; ton?: 'bon' | 'alerte' }

export type Execution = {
  scenario: ScenarioId
  failleId: string
  sha: string
  phase: Phase
  debut: number
  fin?: number
  scoreAvant: number
  traces: Trace[]
}

export type Evenement = { id: number; t: number; app: AppId; ton: 'alerte' | 'bon' | 'attente' | 'info'; texte: string; failleId?: string }

export type PointScore = { score: number; note: string }

export type DossierUsager = {
  ref: string
  demarche: string
  nom: string
  nature: string
  etape: number
  rejete?: boolean
  t: number
}

export type Etat = {
  failles: Faille[]
  historique: Record<AppId, PointScore[]>
  journal: Evenement[]
  execution: Execution | null
  prochain: number
  vitesse: 1 | 3
  appli: AppId
  modules: Record<string, number>
  dossiers: DossierUsager[]
}

export const POIDS: Record<Gravite, number> = { critique: 32, elevee: 16, moyenne: 6, faible: 2 }

/** Score sur 100 : chaque faille non corrigée retire des points selon sa gravité. */
export const scoreDe = (failles: Faille[], app: AppId) =>
  Math.max(0, 100 - failles.filter((f) => f.app === app && f.statut !== 'corrigee').reduce((s, f) => s + POIDS[f.gravite], 0))

export function etatInitial(): Etat {
  const t = Date.now()
  const failles = faillesInitiales(t)
  const historique = {} as Etat['historique']
  for (const a of APPLICATIONS) {
    const points = a.historique.map((score, i) => ({
      score,
      note: i === 0 ? 'Premier contrôle' : score > a.historique[i - 1] ? 'Correctif déployé' : score < a.historique[i - 1] ? 'Nouvelle faille détectée' : 'Commit contrôlé',
    }))
    points[points.length - 1].score = scoreDe(failles, a.id)
    historique[a.id] = points
  }
  const h = 3_600_000
  return {
    failles,
    historique,
    journal: [
      { id: 5, t: t - 0.2 * h, app: 'mobile', ton: 'info', texte: 'Commit contrôlé, aucune nouvelle faille' },
      { id: 4, t: t - 7 * h, app: 'dossiers', ton: 'attente', texte: 'Correctif TAH-207 prêt, en attente de validation', failleId: 'TAH-207' },
      { id: 3, t: t - 7.1 * h, app: 'dossiers', ton: 'alerte', texte: 'Faille TAH-207 détectée', failleId: 'TAH-207' },
      { id: 2, t: t - 28 * h, app: 'remboursements', ton: 'attente', texte: 'Correctif TAH-205 prêt, en attente de validation', failleId: 'TAH-205' },
      { id: 1, t: t - 214 * h, app: 'portail', ton: 'bon', texte: 'Correctif TAH-192 déployé', failleId: 'TAH-192' },
    ],
    execution: null,
    prochain: 208,
    vitesse: 1,
    appli: 'portail',
    modules: Object.fromEntries(MODULES.map((m) => [m.id, m.depart])),
    dossiers: [
      { ref: 'RS-2026-0412', demarche: 'soins', nom: 'Youssef El Amrani', nature: 'Consultation', etape: 2, t: t - 26 * h },
      { ref: 'AT-2026-0188', demarche: 'attestation', nom: 'Hanane Tazi', nature: 'Employeur', etape: 1, t: t - 3 * h },
    ],
  }
}

/** Après un rechargement, les minuteries n’existent plus : on revient à un état stable. */
function stabiliser(e: Etat): Etat {
  const ex = e.execution
  const stable = !ex || ['validation', 'termine', 'escalade'].includes(ex.phase)
  let { failles, historique, journal } = e
  if (ex && !stable && ex.phase !== 'deploiement') {
    // la démo interrompue est oubliée : faille, point du graphique et journal
    failles = failles.filter((f) => f.id !== ex.failleId)
    journal = journal.filter((j) => j.failleId !== ex.failleId)
    historique = Object.fromEntries(Object.entries(historique).map(([a, p]) => [a, p.filter((x) => !x.note.startsWith(ex.failleId))])) as Etat['historique']
  }
  failles = failles.map((f) =>
    f.statut === 'deploiement' ? { ...f, statut: 'validation' } : f.statut === 'correctif' || f.statut === 'tests' ? { ...f, statut: 'ouverte' } : f,
  )
  const execution = stable ? ex : ex!.phase === 'deploiement' ? { ...ex!, phase: 'validation' as Phase } : null
  return { ...e, failles, historique, journal, execution }
}

export const useMagasin = create<Etat>()(
  persist(() => etatInitial(), {
    name: 'tahdith-demo-v1',
    storage: createJSONStorage(() => sessionStorage),
    merge: (sauve, courant) => (sauve ? stabiliser({ ...courant, ...(sauve as Etat) }) : courant),
  }),
)

export const lire = useMagasin.getState
export const ecrire = useMagasin.setState
