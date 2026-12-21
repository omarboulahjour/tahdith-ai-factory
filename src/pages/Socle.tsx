import { Boucle } from '../composants/Boucle'
import { useMagasin, type Phase } from '../magasin/magasin'

const AGENTS: { nom: string; role: string; outil: string; volet: string; phases: Phase[] }[] = [
  { nom: 'Agent analyste', role: 'Traduit le besoin métier et classe les failles par gravité', outil: 'Semgrep, Trivy', volet: 'Transformer et Protéger', phases: ['analyse'] },
  { nom: 'Agent architecte', role: 'Choisit la structure des services et des données', outil: 'Modèle généraliste', volet: 'Transformer', phases: [] },
  { nom: 'Agent développeur', role: 'Écrit le code des nouveaux services', outil: 'Modèle de code', volet: 'Transformer', phases: [] },
  { nom: 'Agent de surveillance', role: 'Réagit à chaque commit et à chaque faille publiée', outil: 'GitHub Actions', volet: 'Protéger', phases: ['surveillance'] },
  { nom: 'Agent correcteur', role: 'Rédige le correctif, lance les tests, explique en français', outil: 'Modèle de code', volet: 'Protéger', phases: ['correctif', 'tests'] },
]

const COUCHES = [
  ['Modèles', 'Modèles de code open-weight, servis en local avec Ollama ou vLLM'],
  ['Orchestration des agents', 'Framework multi-agents (Google ADK)'],
  ['Analyse de sécurité', 'Semgrep pour le code, Trivy pour les dépendances et conteneurs, OWASP ZAP pour l’application en marche'],
  ['Intégration continue', 'GitHub Actions ou GitLab CI'],
  ['Hébergement', 'Serveurs du client ou datacenter au Maroc'],
  ['Suivi', 'Tableau de bord du score de sécurité et rapports de conformité'],
]

export function Socle() {
  const phase = useMagasin((s) => s.execution?.phase)
  return (
    <div className="page">
      <h1>Agents et socle souverain</h1>
      <p className="chapo">Les agents tournent sur des modèles open-weight hébergés au Maroc. Le code et les données ne quittent jamais l’organisation.</p>
      <Boucle actif={phase} />
      <div className="tdb bas">
        <section>
          <h2>Les agents</h2>
          <ul className="agents">
            {AGENTS.map((a) => {
              const actif = !!phase && a.phases.includes(phase)
              return <li key={a.nom} className={actif ? 'actif' : ''}><span><b>{a.nom}</b>{a.role}</span><small>{a.outil}</small><em>{actif ? 'Au travail' : 'En veille'}</em></li>
            })}
          </ul>
          <p className="note">Vous êtes la dernière étape : aucun agent ne peut déployer seul.</p>
        </section>
        <section>
          <h2>Technologies envisagées</h2>
          <dl className="couches">{COUCHES.map(([c, t]) => <div key={c}><dt>{c}</dt><dd>{t}</dd></div>)}</dl>
        </section>
      </div>
    </div>
  )
}
