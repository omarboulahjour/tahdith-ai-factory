import type { Phase } from '../magasin/magasin'

/** Schéma d’architecture : deux volets, une boucle de correction. */
type Noeud = { id: string; x: number; y: number; l: number; t: string[] }
const H = 64
const HAUT: Noeud[] = [
  { id: 'besoin', x: 20, y: 40, l: 215, t: ['Besoin métier'] },
  { id: 'analyste', x: 268, y: 40, l: 215, t: ['Agent analyste'] },
  { id: 'architecte', x: 516, y: 40, l: 215, t: ['Agent architecte'] },
  { id: 'developpeur', x: 764, y: 40, l: 216, t: ['Agent développeur'] },
]
const BAS: Noeud[] = [
  { id: 'surveillance', x: 20, y: 330, l: 168, t: ['Surveillance', 'continue'] },
  { id: 'analyse', x: 218, y: 330, l: 168, t: ['Analyse', 'des failles'] },
  { id: 'correctif', x: 416, y: 330, l: 168, t: ['Correctif', 'proposé'] },
  { id: 'tests', x: 614, y: 330, l: 168, t: ['Tests', 'automatiques'] },
  { id: 'validation', x: 812, y: 330, l: 168, t: ['Validation', 'humaine'] },
]

const Bloc = ({ n, actif }: { n: Noeud; actif: boolean }) => (
  <g className={`bloc ${actif ? 'actif' : ''}`}>
    <rect x={n.x} y={n.y} width={n.l} height={H} rx="6" />
    {n.t.map((t, i) => (
      <text key={t} x={n.x + n.l / 2} y={n.y + H / 2 + 6 + (i - (n.t.length - 1) / 2) * 20} textAnchor="middle">{t}</text>
    ))}
  </g>
)

export function Boucle({ actif, clair }: { actif?: Phase; clair?: boolean }) {
  const code = actif === 'deploiement' || actif === 'termine'
  return (
    <div className="defile">
      <svg className={`boucle ${clair ? 'clair' : ''}`} viewBox="0 0 1000 560" role="img" aria-label="Les agents du volet Transformer écrivent le code dans la base de l’organisation. Le volet Protéger surveille, analyse, corrige, teste, puis un ingénieur valide avant le déploiement. Un correctif refusé donne lieu à une nouvelle proposition.">
        <defs>
          <marker id="pointe" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0l8 4-8 4z" className="pointe" /></marker>
        </defs>
        <text className="volet" x="20" y="24">Volet Transformer : les agents construisent les nouveaux services</text>
        <g className="fils">
          {HAUT.slice(1).map((n, i) => <path key={n.id} d={`M${HAUT[i].x + HAUT[i].l} 72H${n.x - 2}`} />)}
          <path d="M872 104V140H500V166" />
          {BAS.slice(1).map((n, i) => <path key={n.id} d={`M${BAS[i].x + BAS[i].l} 362H${n.x - 2}`} />)}
          <path className={actif === 'surveillance' ? 'vif' : ''} d="M290 202H104V328" />
          <path className={actif === 'deploiement' ? 'vif' : ''} d="M896 330V202H712" />
          <path d="M896 394V432H500V396" />
        </g>
        {HAUT.map((n) => <Bloc key={n.id} n={n} actif={false} />)}
        <g className={`bloc coeur ${code ? 'actif' : ''}`}>
          <rect x="290" y="168" width="420" height="68" rx="6" />
          <text x="500" y="208" textAnchor="middle">Base de code de l’organisation</text>
        </g>
        <text x="116" y="262">à chaque commit et</text>
        <text x="116" y="281">nouvelle faille publiée</text>
        <text x="884" y="262" textAnchor="end">approuvé :</text>
        <text x="884" y="281" textAnchor="end">déploiement CI/CD</text>
        <text className="volet" x="500" y="308" textAnchor="middle">Volet Protéger : surveiller et corriger en continu</text>
        {BAS.map((n) => <Bloc key={n.id} n={n} actif={actif === n.id} />)}
        <text x="698" y="453" textAnchor="middle">refusé : nouvelle proposition</text>
        <g className="bloc socle">
          <rect x="20" y="480" width="960" height="70" rx="6" />
          <text x="500" y="510" textAnchor="middle">Socle souverain : modèles open-weight hébergés au Maroc</text>
          <text className="petit" x="500" y="533" textAnchor="middle">Conformité intégrée : DGSSI, loi 05-20 sur la cybersécurité, loi 09-08 (CNDP)</text>
        </g>
      </svg>
    </div>
  )
}
