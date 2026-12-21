import { ArrowRight, Check, Minus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Boucle } from '../composants/Boucle'
import { Logo } from '../composants/Logo'
import { Zellige, type EtatTuile } from '../composants/Zellige'

const TELQUEL = 'https://telquel.ma/2025/04/15/hack-de-la-cnss-quels-recours-legaux-pour-les-victimes%e2%80%89_1927099'
const MEDIAS24 = 'https://medias24.com/2025/04/10/victime-de-hackers-la-cnss-avait-pourtant-passe-5-marches-de-cybersecurite-depuis-un-an/'

const TEMPS: { etat: EtatTuile; t: string; d: string }[] = [
  { etat: 'sain', t: 'Chaque tuile est un module de votre code', d: 'Les agents les surveillent en continu.' },
  { etat: 'faille', t: 'Une faille apparaît', d: 'Injection SQL détectée dès le commit.' },
  { etat: 'attente', t: 'Un correctif est prêt', d: 'Rédigé par l’agent, testé, expliqué en français.' },
  { etat: 'repare', t: 'Un ingénieur valide', d: 'La tuile est remplacée, le service reste en ligne.' },
]
const PARCOURS = [30, 45, 19, 34, 52, 27]

function Heros() {
  const [temps, setTemps] = useState(0)
  const [tour, setTour] = useState(0)
  const [tuile, setTuile] = useState(PARCOURS[0])
  const [repares, setRepares] = useState<number[]>([])
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches && temps === 0) return
    const m = setTimeout(() => {
      if (temps < 3) return setTemps(temps + 1)
      setRepares((r) => [...r, tuile].slice(-5))
      setTour(tour + 1)
      setTuile(PARCOURS[(tour + 1) % PARCOURS.length])
      setTemps(0)
    }, temps === 0 ? 2200 : 2600)
    return () => clearTimeout(m)
  }, [temps, tour, tuile])

  const etats: Record<number, EtatTuile> = Object.fromEntries(repares.map((r) => [r, 'repare']))
  if (TEMPS[temps].etat !== 'sain') etats[tuile] = TEMPS[temps].etat

  return (
    <section className="heros">
      <div className="mur">
        <Zellige
          colonnes={8}
          rangees={8}
          couvrir
          etats={etats}
          titre="Panneau de zellige représentant le code d’une organisation"
          surTuile={(i) => {
            setRepares((r) => r.filter((x) => x !== i))
            setTuile(i)
            setTemps(1)
          }}
        />
        <div className={`legende-mur ${TEMPS[temps].etat}`} key={temps}>
          <b>{TEMPS[temps].t}</b>
          <span>{TEMPS[temps].d}</span>
        </div>
      </div>
      <div className="propos">
        <h1>Digitalisez sans&nbsp;peur.</h1>
        <p>Tahdith modernise les services des organisations marocaines. En parallèle, ses agents IA surveillent le code, trouvent les failles et proposent les correctifs, validés par un ingénieur.</p>
        <div className="boutons">
          <Link className="btn principal grand" to="/app/demo">Lancer la démo <ArrowRight size={19} /></Link>
          <Link className="btn grand" to="/app">Voir le tableau de bord</Link>
        </div>
        <p className="astuce">Cliquez sur une tuile pour la fêler, et regardez-la se réparer.</p>
      </div>
    </section>
  )
}

const VOLETS = [
  {
    id: 'transformer', nom: 'Transformer', phrase: 'Construire les nouveaux services', lien: '/app/transformer', action: 'Explorer le volet Transformer',
    points: [
      ['Moderniser le système d’information', 'Oracle Forms, VB6, Access et Cobol migrent vers des API, des microservices et un cloud souverain.'],
      ['Dématérialiser les services', 'Une démarche papier devient un service en ligne : formulaire arabe et français, circuit de validation, signature, back-office.'],
      ['Améliorer l’expérience client', 'Portail usager, application mobile et assistant IA pour les questions fréquentes.'],
      ['Intégrer l’IA, l’IoT et la BI', 'Capteurs, entrepôt de données, tableaux de bord et modèles prédictifs.'],
    ],
  },
  {
    id: 'proteger', nom: 'Protéger', phrase: 'Surveiller tout le code livré', lien: '/app/demo', action: 'Voir la boucle Protéger',
    points: [
      ['Auditer chaque livraison', 'Le code de la factory et celui de vos équipes passent le même contrôle automatique.'],
      ['Surveiller en continu', 'À chaque modification et à chaque faille publiée : vulnérabilités, dépendances dangereuses, secrets exposés.'],
      ['Corriger en quasi temps réel', 'L’agent écrit le correctif, lance les tests et l’explique en français. Un ingénieur valide.'],
      ['Garantir la conformité', 'Chaque contrôle est relié aux exigences de la DGSSI et des lois 05-\u206020 et 09-\u206008.'],
    ],
  },
]

const ACTEURS: [string, string, string, string][] = [
  ['ESN classique', 'Oui', 'Non', 'Oui'],
  ['Cabinet d’audit sécurité', 'Non', 'Non, audits ponctuels', 'Oui'],
  ['Assistants de code IA étrangers', 'En partie', 'En partie', 'Rarement'],
  ['Tahdith AI Factory', 'Oui', 'Oui', 'Oui'],
]

const SEGMENTS = [
  ['Administrations et collectivités', 'Dématérialiser les démarches des citoyens', 'Des services en ligne générés rapidement, sécurisés dès leur mise en ligne.'],
  ['Établissements et offices publics', 'Protéger des données personnelles à grande échelle', 'Une surveillance continue du code et la conformité à la loi 09-08.'],
  ['Banques, assurances, mutuelles', 'Moderniser des systèmes anciens sans risque', 'Une migration progressive, chaque module contrôlé avant sa mise en production.'],
  ['PME et ETI', 'Se digitaliser sans équipe sécurité interne', 'Une équipe sécurité virtuelle, disponible 24 h/24, pour un abonnement.'],
]

const RISQUES = [
  ['Et si nous refusons de confier notre code ?', 'Tahdith s’installe chez vous ou dans un datacenter marocain. Le code ne sort jamais.'],
  ['Et si l’IA introduit une erreur ?', 'Les tests automatiques sont obligatoires et un ingénieur valide avant tout déploiement.'],
  ['Les modèles open-weight sont-ils assez bons ?', 'Nous utilisons des modèles plus petits, spécialisés par tâche, combinés à des outils d’analyse éprouvés.'],
  ['Qui paie les serveurs GPU ?', 'Leur coût est mutualisé entre les clients et intégré dans l’abonnement.'],
  ['Et les fausses alertes ?', 'Chaque alerte est classée par gravité et expliquée, pour que l’équipe traite d’abord l’essentiel.'],
  ['Le périmètre n’est-il pas trop large ?', 'Nous lançons d’abord le volet Protéger, puis nous étendons l’offre au volet Transformer.'],
]

const ROUTE = [
  ['MVP', 'Projet innovation S5 : la boucle Protéger sur une application de test.', 'Démo validée par le jury'],
  ['Pilote', 'Surveillance du code d’une organisation partenaire.', 'Correctifs acceptés par le client pilote'],
  ['Offre Protéger', 'Abonnement commercialisé, tableau de bord et rapports de conformité.', 'Premiers abonnés récurrents'],
  ['Offre complète', 'Volet Transformer : modernisation, dématérialisation, IA, IoT et BI.', ''],
]

const aller = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

export function Accueil() {
  return (
    <div className="accueil">
      <header className="entete">
        <Logo />
        <nav aria-label="Sections">
          {[['constat', 'Le constat'], ['solution', 'La solution'], ['clients', 'Pour qui'], ['offre', 'L’offre'], ['route', 'Feuille de route']].map(([id, t]) => (
            <button key={id} onClick={() => aller(id)}>{t}</button>
          ))}
        </nav>
        <Link className="btn principal" to="/app">Ouvrir la plateforme</Link>
      </header>
      <Heros />

      <section className="bande constat" id="constat">
        <div className="gros">
          <p className="chiffre">Près de 2&nbsp;millions</p>
          <p>d’adhérents de la CNSS ont vu leurs données exposées le 8 avril 2025 : noms, numéros de CIN, coordonnées bancaires et salaires. <a href={TELQUEL} target="_blank" rel="noreferrer">TelQuel</a></p>
        </div>
        <div className="faits">
          <h2>La peur des cyberattaques freine la transformation digitale</h2>
          <p>Chaque nouveau service en ligne ouvre une porte aux attaquants. Pourtant, la dématérialisation est une priorité nationale, portée par la stratégie Maroc Digital 2030.</p>
          <p>Les premières analyses évoquent des failles classiques, dont l’injection SQL. La Caisse avait passé cinq marchés de cybersécurité dans l’année précédente. <a href={MEDIAS24} target="_blank" rel="noreferrer">Médias24</a></p>
          <p className="lecon">Des audits ponctuels ne suffisent pas. Il faut une surveillance continue, à chaque modification.</p>
        </div>
      </section>

      <section className="volets" id="solution">
        {VOLETS.map((v) => (
          <div key={v.id} className={v.id}>
            <h2>{v.nom}</h2>
            <p className="phrase">{v.phrase}</p>
            <dl>{v.points.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
            <Link to={v.lien}>{v.action} <ArrowRight size={18} /></Link>
          </div>
        ))}
      </section>

      <section className="bande">
        <h2>Chaque ligne de code livrée reste sous surveillance</h2>
        <p className="chapo">Les agents du volet Transformer écrivent le code. Ceux du volet Protéger le surveillent et le corrigent en boucle, sous le contrôle d’un ingénieur.</p>
        <Boucle />
      </section>

      <section className="bande teinte">
        <h2>Transformation, sécurité continue et IA souveraine dans une même offre</h2>
        <div className="defile">
          <table className="comparatif">
            <thead><tr><th>Acteur</th><th>Transformation digitale</th><th>Sécurité du code en continu</th><th>Code et données au Maroc</th></tr></thead>
            <tbody>
              {ACTEURS.map(([nom, ...c]) => (
                <tr key={nom} className={nom.startsWith('Tahdith') ? 'nous' : ''}>
                  <th scope="row">{nom}</th>
                  {c.map((v, i) => <td key={i}><span className={v === 'Oui' ? 'oui' : 'non'}>{v === 'Oui' ? <Check size={17} /> : <Minus size={17} />}{v}</span></td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bande" id="clients">
        <h2>Pour les organisations qui doivent aller vite avec des données sensibles</h2>
        <div className="segments">
          {SEGMENTS.map(([s, b, a]) => <div key={s}><h3>{s}</h3><p className="besoin">{b}</p><p>{a}</p></div>)}
        </div>
      </section>

      <section className="bande offre" id="offre">
        <div className="abonnement">
          <p className="type">Récurrent, mensuel</p>
          <h2>Abonnement Protéger</h2>
          <p>Surveillance continue de la base de code, correctifs proposés, tableau de bord et rapports de conformité. Le coût des serveurs GPU est inclus.</p>
          <p className="prix">Facturé selon la taille de la base de code et le nombre d’applications. Le tarif sera fixé avec les premiers clients pilotes.</p>
        </div>
        <div className="ponctuel">
          <div><p className="type">Ponctuel</p><h3>Projets de transformation</h3><p>Modernisation d’une application, dématérialisation d’un service, intégration IA, IoT ou BI.</p></div>
          <div><p className="type">Ponctuel</p><h3>Accompagnement</h3><p>Formation des équipes internes à la sécurité du code et à l’usage des agents.</p></div>
        </div>
      </section>

      <section className="bande questions">
        <h2>Les questions qu’on nous pose</h2>
        <div>{RISQUES.map(([q, r], i) => <details key={q} open={i === 0}><summary>{q}</summary><p>{r}</p></details>)}</div>
      </section>

      <section className="bande teinte" id="route">
        <h2>Le volet Protéger ouvre la voie, le volet Transformer suit</h2>
        <ol className="route">
          {ROUTE.map(([t, d, j], i) => (
            <li key={t} className={i === 0 ? 'ici' : ''}>
              <h3>{t}</h3>{i === 0 && <span className="ou">Nous sommes ici</span>}
              <p>{d}</p>{j && <p className="jalon">Jalon : {j.charAt(0).toLowerCase() + j.slice(1)}</p>}
            </li>
          ))}
        </ol>
      </section>

      <footer>
        <div>
          <h2>Trois minutes pour voir une faille disparaître</h2>
          <Link className="btn grand" to="/app/demo">Lancer la démo <ArrowRight size={19} /></Link>
        </div>
        <p><Logo clair /> Projet innovation, semestre 5. Maquette interactive, sans serveur : les analyses et les données sont simulées.</p>
      </footer>
    </div>
  )
}
