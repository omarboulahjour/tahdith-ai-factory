import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { BadgeGravite, BadgeStatut, ilYA } from '../composants/Badges'
import { PanneauCorrectif } from '../composants/PanneauCorrectif'
import { REFERENTIELS } from '../donnees/conformite'
import { POIDS, useMagasin } from '../magasin/magasin'
import { nomApp } from '../magasin/moteur'

export function FicheFaille() {
  const { id } = useParams()
  const f = useMagasin((s) => s.failles.find((x) => x.id === id))
  if (!f)
    return <div className="page"><h1>Faille introuvable</h1><p>Elle a peut-être été retirée par la réinitialisation de la démo.</p><Link className="btn" to="/app/failles">Voir toutes les failles</Link></div>
  const exigences = REFERENTIELS.flatMap((r) => r.exigences.filter((e) => f.exigences.includes(e.id)).map((e) => ({ ...e, ref: r.nom })))
  return (
    <div className="page">
      <Link className="retour" to="/app/failles"><ArrowLeft size={17} />Failles et correctifs</Link>
      <div className="fiche">
        <div className="info">
          <h1>{f.titre}</h1>
          <p className="badges"><BadgeGravite g={f.gravite} /><BadgeStatut f={f} /></p>
          <p>{f.description}</p>
          <h2>Ce que l’attaquant peut faire</h2>
          <p>{f.impact}</p>
          <dl>
            <div><dt>Référence</dt><dd>{f.id}, {f.cwe}</dd></div>
            <div><dt>Application</dt><dd>{nomApp(f.app)}</dd></div>
            <div><dt>Emplacement</dt><dd><code>{f.fichier}</code>, ligne {f.ligne}</dd></div>
            <div><dt>Détectée</dt><dd>{ilYA(f.detectee)} par {f.outil}</dd></div>
            {f.corrigee && <div><dt>Corrigée</dt><dd>{ilYA(f.corrigee)}</dd></div>}
            <div><dt>Effet sur le score</dt><dd>{f.statut === 'corrigee' ? `${POIDS[f.gravite]} points regagnés` : `${POIDS[f.gravite]} points perdus`}</dd></div>
          </dl>
          <h2>Exigences concernées</h2>
          <ul className="exig">{exigences.map((e) => <li key={e.id}><b>{e.ref}</b> {e.titre}</li>)}</ul>
        </div>
        <PanneauCorrectif f={f} />
      </div>
    </div>
  )
}
