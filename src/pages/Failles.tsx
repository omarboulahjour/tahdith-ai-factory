import { Search } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BadgeGravite, BadgeStatut, GRAVITES, ilYA } from '../composants/Badges'
import { APPLICATIONS } from '../donnees/organisation'
import type { AppId, Gravite } from '../donnees/types'
import { useMagasin } from '../magasin/magasin'
import { nomApp } from '../magasin/moteur'

const ORDRE: Gravite[] = ['critique', 'elevee', 'moyenne', 'faible']

export function Failles() {
  const failles = useMagasin((s) => s.failles)
  const [vue, setVue] = useState<'actives' | 'valider' | 'corrigees'>('actives')
  const [app, setApp] = useState<AppId | ''>('')
  const [gravite, setGravite] = useState<Gravite | ''>('')
  const [q, setQ] = useState('')

  const vues = {
    actives: failles.filter((f) => f.statut !== 'corrigee'),
    valider: failles.filter((f) => f.statut === 'validation'),
    corrigees: failles.filter((f) => f.statut === 'corrigee'),
  }
  const liste = vues[vue]
    .filter((f) => (!app || f.app === app) && (!gravite || f.gravite === gravite) && `${f.id} ${f.titre} ${f.fichier} ${f.cwe}`.toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => ORDRE.indexOf(a.gravite) - ORDRE.indexOf(b.gravite) || b.detectee - a.detectee)

  return (
    <div className="page">
      <h1>Failles et correctifs</h1>
      <div className="filtres">
        <div className="onglets" role="group" aria-label="Statut">
          {([['actives', 'À traiter'], ['valider', 'À valider'], ['corrigees', 'Corrigées']] as const).map(([k, t]) => (
            <button key={k} aria-pressed={vue === k} className={vue === k ? 'on' : ''} onClick={() => setVue(k)}>{t} <span>{vues[k].length}</span></button>
          ))}
        </div>
        <select aria-label="Application" value={app} onChange={(e) => setApp(e.target.value as AppId | '')}>
          <option value="">Toutes les applications</option>
          {APPLICATIONS.map((a) => <option key={a.id} value={a.id}>{a.nom}</option>)}
        </select>
        <select aria-label="Gravité" value={gravite} onChange={(e) => setGravite(e.target.value as Gravite | '')}>
          <option value="">Toutes les gravités</option>
          {ORDRE.map((g) => <option key={g} value={g}>{GRAVITES[g]}</option>)}
        </select>
        <label className="recherche"><Search size={17} /><input aria-label="Rechercher une faille" placeholder="Rechercher" value={q} onChange={(e) => setQ(e.target.value)} /></label>
      </div>
      {liste.length === 0 ? <p className="rien grand">Aucune faille ne correspond à ces filtres.</p> : (
        <ul className="table-failles">
          {liste.map((f) => (
            <li key={f.id}>
              <Link to={`/app/failles/${f.id}`}>
                <BadgeGravite g={f.gravite} />
                <span className="quoi"><b>{f.titre}</b><small>{nomApp(f.app)}, <code>{f.fichier}</code></small></span>
                <span className="ref">{f.id}<small>{f.outil}</small></span>
                <BadgeStatut f={f} />
                <time>{ilYA(f.corrigee ?? f.detectee)}</time>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
