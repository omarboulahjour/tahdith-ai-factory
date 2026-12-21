import { ArrowLeft, Printer } from 'lucide-react'
import { Link } from 'react-router-dom'
import { GRAVITES } from '../composants/Badges'
import { mention } from '../composants/Compteur'
import { Logo } from '../composants/Logo'
import { REFERENTIELS } from '../donnees/conformite'
import { APPLICATIONS, ORGANISATION } from '../donnees/organisation'
import { scoreDe, useMagasin } from '../magasin/magasin'
import { nomApp } from '../magasin/moteur'
import { TEXTE, evaluer } from './Conformite'

const jour = (t: number) => new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })

export function Rapport() {
  const failles = useMagasin((s) => s.failles)
  const actives = failles.filter((f) => f.statut !== 'corrigee')
  const faites = failles.filter((f) => f.statut === 'corrigee')
  return (
    <div className="rapport">
      <div className="actions">
        <Link to="/app/conformite"><ArrowLeft size={17} />Conformité</Link>
        <button className="btn principal" onClick={() => print()}><Printer size={17} />Imprimer ou enregistrer en PDF</button>
      </div>
      <article>
        <header><Logo /><p>Rapport de démonstration, données fictives</p></header>
        <h1>Rapport de sécurité et de conformité</h1>
        <p>{ORGANISATION}, le {jour(Date.now())}</p>
        <h2>Score par application</h2>
        <table>
          <thead><tr><th>Application</th><th>Score</th><th>Niveau</th><th>Failles à traiter</th></tr></thead>
          <tbody>{APPLICATIONS.map((a) => { const s = scoreDe(failles, a.id); return <tr key={a.id}><td>{a.nom}</td><td>{s} sur 100</td><td>{mention(s)}</td><td>{actives.filter((f) => f.app === a.id).length}</td></tr> })}</tbody>
        </table>
        <h2>État des exigences</h2>
        <table>
          <thead><tr><th>Texte</th><th>Exigence</th><th>État</th><th>Failles liées</th></tr></thead>
          <tbody>{REFERENTIELS.flatMap((r) => r.exigences.map((e) => { const v = evaluer(e.id, failles); return <tr key={e.id}><td>{r.nom}</td><td>{e.titre}</td><td>{TEXTE[v.etat]}</td><td>{v.liees.map((f) => f.id).join(', ') || 'Aucune'}</td></tr> }))}</tbody>
        </table>
        <h2>Failles à traiter</h2>
        {actives.length ? (
          <table>
            <thead><tr><th>Référence</th><th>Faille</th><th>Application</th><th>Gravité</th></tr></thead>
            <tbody>{actives.map((f) => <tr key={f.id}><td>{f.id}</td><td>{f.titre}</td><td>{nomApp(f.app)}</td><td>{GRAVITES[f.gravite]}</td></tr>)}</tbody>
          </table>
        ) : <p>Aucune faille connue à ce jour.</p>}
        <h2>Correctifs déployés</h2>
        <table>
          <thead><tr><th>Référence</th><th>Correctif</th><th>Application</th><th>Déployé le</th></tr></thead>
          <tbody>{faites.map((f) => <tr key={f.id}><td>{f.id}</td><td>{f.propositions[f.version].resume}</td><td>{nomApp(f.app)}</td><td>{jour(f.corrigee!)}</td></tr>)}</tbody>
        </table>
        <p className="fin">Chaque correctif a été validé par un ingénieur avant son déploiement. Le code et les données sont restés au Maroc.</p>
      </article>
    </div>
  )
}
