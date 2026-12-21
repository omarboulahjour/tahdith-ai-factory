import { Check, Clock, LoaderCircle, TriangleAlert, UserRound } from 'lucide-react'
import type { Faille, Gravite } from '../donnees/types'

export const GRAVITES: Record<Gravite, string> = { critique: 'Critique', elevee: 'Élevée', moyenne: 'Moyenne', faible: 'Faible' }
const NIVEAU: Record<Gravite, number> = { critique: 4, elevee: 3, moyenne: 2, faible: 1 }

export const BadgeGravite = ({ g }: { g: Gravite }) => (
  <span className={`gravite ${g}`}>
    <span className="barres" aria-hidden="true">{[1, 2, 3, 4].map((n) => <i key={n} className={n <= NIVEAU[g] ? 'on' : ''} />)}</span>
    {GRAVITES[g]}
  </span>
)

export function BadgeStatut({ f }: { f: Pick<Faille, 'statut' | 'escalade'> }) {
  if (f.escalade) return <span className="statut attente"><UserRound size={14} />Confiée à l’équipe</span>
  switch (f.statut) {
    case 'ouverte': return <span className="statut ouvert"><TriangleAlert size={14} />Ouverte</span>
    case 'correctif': return <span className="statut attente"><LoaderCircle size={14} className="tourne" />Correctif en préparation</span>
    case 'tests': return <span className="statut attente"><LoaderCircle size={14} className="tourne" />Tests en cours</span>
    case 'validation': return <span className="statut attente"><Clock size={14} />À valider</span>
    case 'deploiement': return <span className="statut attente"><LoaderCircle size={14} className="tourne" />Déploiement</span>
    case 'corrigee': return <span className="statut bon"><Check size={14} />Corrigée</span>
  }
}

export function ilYA(t: number) {
  const s = Math.max(0, (Date.now() - t) / 1000)
  const f = new Intl.RelativeTimeFormat('fr', { numeric: 'auto' })
  if (s < 45) return 'à l’instant'
  if (s < 3600) return f.format(-Math.round(s / 60), 'minute')
  if (s < 86400) return f.format(-Math.round(s / 3600), 'hour')
  return f.format(-Math.round(s / 86400), 'day')
}

export const duree = (ms: number) => {
  const s = Math.round(ms / 1000)
  return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`
}
