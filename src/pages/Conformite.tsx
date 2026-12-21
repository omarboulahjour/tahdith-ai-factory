import { FileText } from 'lucide-react'
import { Link } from 'react-router-dom'
import { REFERENTIELS } from '../donnees/conformite'
import type { Faille } from '../donnees/types'
import { useMagasin } from '../magasin/magasin'

export type Etat3 = 'conforme' | 'encours' | 'traiter'
export const TEXTE: Record<Etat3, string> = { conforme: 'Conforme', encours: 'En cours', traiter: 'À traiter' }
export const evaluer = (id: string, failles: Faille[]) => {
  const liees = failles.filter((f) => f.statut !== 'corrigee' && f.exigences.includes(id))
  const etat: Etat3 = !liees.length ? 'conforme' : liees.some((f) => f.gravite === 'critique' || f.gravite === 'elevee') ? 'traiter' : 'encours'
  return { etat, liees }
}

export function Conformite() {
  const failles = useMagasin((s) => s.failles)
  return (
    <div className="page">
      <div className="titre-ligne">
        <h1>Conformité</h1>
        <Link className="btn principal" to="/rapport"><FileText size={17} />Générer le rapport</Link>
      </div>
      <p className="chapo">Chaque contrôle est relié à une exigence marocaine. Une faille ouverte change l’état de l’exigence, un correctif déployé le rétablit.</p>
      <div className="referentiels">
        {REFERENTIELS.map((r) => {
          const lignes = r.exigences.map((e) => ({ e, ...evaluer(e.id, failles) }))
          const ok = lignes.filter((l) => l.etat === 'conforme').length
          return (
            <section key={r.id}>
              <header>
                <h2>{r.nom}</h2><p>{r.objet}</p>
                <div className="jauge" role="img" aria-label={`${ok} exigences conformes sur ${lignes.length}`}>{lignes.map((l) => <i key={l.e.id} className={l.etat} />)}</div>
                <p><b>{ok} sur {lignes.length}</b> conformes</p>
              </header>
              <ul>
                {lignes.map(({ e, etat, liees }) => (
                  <li key={e.id}>
                    <span><b>{e.titre}</b><small>{e.preuve}</small></span>
                    <span className={`etat ${etat}`}>{TEXTE[etat]}</span>
                    {liees.length > 0 && <span className="liees">{liees.map((f) => <Link key={f.id} to={`/app/failles/${f.id}`}>{f.id}</Link>)}</span>}
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
      <p className="note">Exigences reformulées pour la démonstration. La correspondance exacte avec les textes reste à valider avec un juriste.</p>
    </div>
  )
}
