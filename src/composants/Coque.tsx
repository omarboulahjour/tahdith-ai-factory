import { Bug, Cpu, Layers, LayoutDashboard, Menu, Play, RotateCcw, Scale, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { ORGANISATION } from '../donnees/organisation'
import { useMagasin, type Phase } from '../magasin/magasin'
import { occupee, reinitialiser } from '../magasin/moteur'
import { Logo } from './Logo'

const LIENS = [
  { a: '/app', t: 'Tableau de bord', I: LayoutDashboard, fin: true },
  { a: '/app/demo', t: 'Démo en direct', I: Play },
  { a: '/app/failles', t: 'Failles', I: Bug },
  { a: '/app/transformer', t: 'Transformer', I: Layers },
  { a: '/app/conformite', t: 'Conformité', I: Scale },
  { a: '/app/socle', t: 'Agents et socle', I: Cpu },
]

export const PHASES: Record<Phase, string> = {
  surveillance: 'Commit reçu',
  analyse: 'Analyse du code',
  correctif: 'Correctif en préparation',
  tests: 'Tests en cours',
  validation: 'Votre validation est attendue',
  deploiement: 'Déploiement',
  termine: 'Faille corrigée',
  escalade: 'Confiée à l’équipe',
}

export function Coque() {
  const [ouvert, setOuvert] = useState(false)
  const { pathname } = useLocation()
  const ex = useMagasin((s) => s.execution)
  const attente = useMagasin((s) => s.failles.filter((f) => f.statut === 'validation').length)
  useEffect(() => {
    setOuvert(false)
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="coque">
      <aside className={ouvert ? 'ouvert' : ''}>
        <div className="tete">
          <Link to="/" aria-label="Retour à la présentation"><Logo clair /></Link>
          <button className="menu" aria-expanded={ouvert} aria-controls="nav" aria-label="Menu" onClick={() => setOuvert(!ouvert)}>{ouvert ? <X /> : <Menu />}</button>
        </div>
        <nav id="nav" aria-label="Navigation principale">
          {LIENS.map(({ a, t, I, fin }) => (
            <NavLink key={a} to={a} end={fin}>
              <I size={19} />
              <span>{t}</span>
              {a === '/app/failles' && attente > 0 && <em title="Correctifs à valider">{attente}</em>}
            </NavLink>
          ))}
        </nav>
        <div className="pied">
          <p>Maquette de démonstration. L’organisation et les données sont fictives, les analyses sont simulées.</p>
          <button onClick={() => { if (confirm('Remettre la démonstration à son état de départ ?')) reinitialiser() }}><RotateCcw size={16} />Réinitialiser la démo</button>
        </div>
      </aside>
      <div className="corps-app">
        <div className="barre">
          <span className="orga">{ORGANISATION}</span>
          {ex && occupee(ex.phase) && pathname !== '/app/demo' && (
            <Link className={`pilule ${ex.phase}`} to="/app/demo"><i />{ex.failleId} : {PHASES[ex.phase]}</Link>
          )}
          <span className="qui"><span className="avatar" aria-hidden="true">SB</span>Salma Bennani, ingénieure sécurité</span>
        </div>
        <main><Outlet /></main>
      </div>
    </div>
  )
}
