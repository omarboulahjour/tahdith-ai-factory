import { diff } from './scenarios'
import type { AppId, Faille } from './types'

export const ORGANISATION = 'Mutuelle Atlas'

const croiser = (dossiers: string[], noms: string[], ext: string) =>
  dossiers.flatMap((d) => noms.map((n) => `${d}/${n}.${ext}`))

export type Application = {
  id: AppId
  nom: string
  description: string
  technologie: string
  modules: string[]
  historique: number[]
}

export const APPLICATIONS: Application[] = [
  {
    id: 'portail',
    nom: 'Portail adhérents',
    description: 'Services en ligne pour les assurés',
    technologie: 'TypeScript',
    modules: [
      'src/serveur.ts', 'src/bd.ts', 'src/session.ts', 'src/journal.ts', 'src/erreurs.ts', 'src/sante.ts', 'src/types.ts', 'src/cache.ts',
      'src/routes/connexion.ts', 'src/routes/profil.ts', 'src/routes/dossiers.ts', 'src/routes/adherents.ts', 'src/routes/pieces.ts', 'src/routes/paiements.ts', 'src/routes/messages.ts', 'src/routes/attestations.ts',
      'src/vues/accueil.ts', 'src/vues/dossiers.ts', 'src/vues/profil.ts', 'src/vues/formulaire.ts', 'src/vues/suivi.ts', 'src/vues/messages.ts', 'src/vues/signature.ts', 'src/vues/aide.ts',
      'src/config/bd.ts', 'src/config/entetes.ts', 'src/config/paiement.ts', 'src/config/langues.ts', 'src/config/cookies.ts', 'src/config/limites.ts', 'src/i18n/fr.ts', 'src/i18n/ar.ts',
      'package.json', 'Dockerfile', 'ci/controle.yml', 'ci/deploiement.yml', 'tests/routes.test.ts', 'tests/vues.test.ts', 'tests/session.test.ts', 'tests/paiement.test.ts',
    ],
    historique: [41, 41, 57, 63, 63, 69, 53, 69, 75, 75, 81, 86, 86, 92],
  },
  {
    id: 'remboursements',
    nom: 'API remboursements',
    description: 'Calcul et versement des remboursements',
    technologie: 'Java',
    modules: croiser(['api', 'calcul', 'versement', 'commun', 'tests'], ['Dossier', 'Bareme', 'Virement', 'Controle', 'Journal', 'Client', 'Erreur', 'Export'], 'java'),
    historique: [58, 58, 64, 72, 72, 78, 78, 84, 88, 88, 94],
  },
  {
    id: 'dossiers',
    nom: 'Gestion des dossiers',
    description: 'Application métier issue d’Oracle Forms',
    technologie: 'TypeScript',
    modules: croiser(['src/instruction', 'src/archivage', 'src/adherents', 'src/etats', 'src/commun'], ['liste', 'fiche', 'recherche', 'droits', 'export', 'historique', 'modeles', 'service'], 'ts'),
    historique: [32, 38, 38, 54, 54, 62, 68, 68, 78, 84, 84],
  },
  {
    id: 'mobile',
    nom: 'Application mobile',
    description: 'Suivi des dossiers sur téléphone',
    technologie: 'React Native',
    modules: croiser(['ecrans', 'reseau', 'stockage', 'composants', 'config'], ['Accueil', 'Dossier', 'Scanner', 'Profil', 'Alerte', 'Carte', 'Aide', 'Session'], 'tsx'),
    historique: [70, 70, 76, 76, 82, 88, 88, 94],
  },
]

export const application = (id: AppId) => APPLICATIONS.find((a) => a.id === id)!

const JOUR = 86_400_000

/** Failles présentes au lancement de la démonstration. */
export const faillesInitiales = (maintenant: number): Faille[] => [
  {
    id: 'TAH-207',
    titre: 'Dossier consultable en changeant son numéro',
    app: 'dossiers',
    fichier: 'src/instruction/fiche.ts',
    ligne: 24,
    tuile: 1,
    cwe: 'CWE-639',
    outil: 'Semgrep',
    gravite: 'elevee',
    statut: 'validation',
    version: 0,
    refus: [],
    detectee: maintenant - 0.3 * JOUR,
    description:
      'La fiche d’un dossier s’ouvre à partir du seul numéro présent dans l’adresse, sans vérifier que l’agent a le droit de le consulter.',
    impact: 'Un agent peut lire les dossiers d’une autre agence en modifiant l’adresse.',
    exigences: ['acces', 'confidentialite'],
    propositions: [
      {
        resume: 'Vérifier l’agence de l’agent avant d’ouvrir le dossier',
        explication:
          'La recherche du dossier tient maintenant compte de l’agence de l’agent connecté. Si le dossier appartient à une autre agence, la réponse est la même que s’il n’existait pas, pour ne donner aucun indice.',
        diff: diff(`
 export async function ouvrirFiche(req, res) {
-  const dossier = await dossiers.trouver(req.params.id)
+  const dossier = await dossiers.trouver({
+    id: req.params.id,
+    agence: req.session.agence,
+  })
   if (!dossier) return res.sendStatus(404)
   res.json(dossier)`),
        tests: ['Un agent ouvre un dossier de son agence', 'Un dossier d’une autre agence renvoie 404', 'Semgrep ne signale plus la règle'],
      },
      {
        resume: 'Vérifier l’agence et tracer les accès refusés',
        explication:
          'Suite à votre retour, chaque tentative d’accès à un dossier d’une autre agence est aussi inscrite au journal de sécurité, avec l’identifiant de l’agent et l’heure.',
        diff: diff(`
 export async function ouvrirFiche(req, res) {
-  const dossier = await dossiers.trouver(req.params.id)
-  if (!dossier) return res.sendStatus(404)
+  const dossier = await dossiers.trouver({
+    id: req.params.id,
+    agence: req.session.agence,
+  })
+  if (!dossier) {
+    journal.accesRefuse(req.session.agent, req.params.id)
+    return res.sendStatus(404)
+  }
   res.json(dossier)`),
        tests: ['Un agent ouvre un dossier de son agence', 'Un dossier d’une autre agence renvoie 404', 'L’accès refusé figure au journal', 'Semgrep ne signale plus la règle'],
      },
    ],
  },
  {
    id: 'TAH-205',
    titre: 'Numéro de CIN écrit dans les journaux',
    app: 'remboursements',
    fichier: 'versement/Journal.java',
    ligne: 41,
    tuile: 20,
    cwe: 'CWE-532',
    outil: 'Semgrep',
    gravite: 'moyenne',
    statut: 'validation',
    version: 0,
    refus: [],
    detectee: maintenant - 1.2 * JOUR,
    description: 'À chaque virement, le numéro de CIN de l’adhérent est écrit en clair dans les journaux techniques.',
    impact: 'Des données personnelles sont lisibles par toute personne ayant accès aux journaux.',
    exigences: ['minimisation', 'confidentialite'],
    propositions: [
      {
        resume: 'Remplacer le CIN par la référence du dossier',
        explication:
          'Le journal garde la référence du dossier, suffisante pour retrouver un virement en cas de problème. Le CIN n’y apparaît plus.',
        diff: diff(`
 public void tracer(Virement v) {
-  log.info("Virement {} vers {}", v.montant(), v.adherent().cin());
+  log.info("Virement {} dossier {}", v.montant(), v.dossier().reference());
 }`),
        tests: ['Le virement est tracé avec sa référence', 'Aucun CIN dans les journaux de test', 'Semgrep ne signale plus la règle'],
      },
    ],
  },
  {
    id: 'TAH-203',
    titre: 'Bibliothèque réseau à mettre à jour',
    app: 'mobile',
    fichier: 'reseau/Session.tsx',
    ligne: 3,
    tuile: 15,
    cwe: 'CVE-2023-45857',
    outil: 'Trivy',
    gravite: 'moyenne',
    statut: 'ouverte',
    version: 0,
    refus: [],
    detectee: maintenant - 2.1 * JOUR,
    description: 'La version d’axios utilisée peut transmettre un jeton de session à un site tiers. Le problème est corrigé depuis la version 1.6.0.',
    impact: 'Fuite possible d’un jeton anti-falsification vers un domaine externe.',
    exigences: ['tiers', 'vulnerabilites'],
    propositions: [
      {
        resume: 'Mettre axios à jour',
        explication: 'La mise à jour corrige la fuite du jeton. Les appels réseau de l’application ont été rejoués et se comportent comme avant.',
        diff: diff(`
   "dependencies": {
-    "axios": "1.5.1",
+    "axios": "1.7.9",
     "react-native": "0.76.5"`),
        tests: ['Installation propre des dépendances', 'Connexion et déconnexion', 'Trivy ne signale plus de faille connue'],
      },
    ],
  },
  {
    id: 'TAH-201',
    titre: 'Message d’erreur trop bavard',
    app: 'portail',
    fichier: 'src/erreurs.ts',
    ligne: 12,
    tuile: 4,
    cwe: 'CWE-209',
    outil: 'OWASP ZAP',
    gravite: 'moyenne',
    statut: 'ouverte',
    version: 0,
    refus: [],
    detectee: maintenant - 3.4 * JOUR,
    description: 'En cas d’erreur, la page affiche le détail technique : chemins de fichiers et versions des composants.',
    impact: 'Un attaquant obtient gratuitement des informations utiles pour préparer son attaque.',
    exigences: ['developpement'],
    propositions: [
      {
        resume: 'Afficher un message simple et garder le détail au journal',
        explication: 'L’usager voit un message clair avec un numéro d’incident. Le détail technique reste dans le journal interne, retrouvable grâce à ce numéro.',
        diff: diff(`
 export function gererErreur(err, req, res, next) {
-  res.status(500).send(err.stack)
+  const incident = journal.erreur(err)
+  res.status(500).json({ message: 'Une erreur est survenue', incident })
 }`),
        tests: ['La réponse ne contient aucun chemin de fichier', 'Le numéro d’incident figure au journal'],
      },
    ],
  },
  {
    id: 'TAH-198',
    titre: 'En-tête de sécurité du contenu absent',
    app: 'portail',
    fichier: 'src/config/entetes.ts',
    ligne: 8,
    tuile: 25,
    cwe: 'CWE-693',
    outil: 'OWASP ZAP',
    gravite: 'faible',
    statut: 'ouverte',
    version: 0,
    refus: [],
    detectee: maintenant - 6 * JOUR,
    description: 'Le portail n’indique pas au navigateur quelles sources de scripts sont autorisées.',
    impact: 'Une protection supplémentaire contre les scripts injectés n’est pas active.',
    exigences: ['developpement'],
    propositions: [
      {
        resume: 'Ajouter une politique de sécurité du contenu',
        explication: 'Le navigateur n’exécutera plus que les scripts servis par le portail lui-même.',
        diff: diff(`
 app.use(helmet({
-  contentSecurityPolicy: false,
+  contentSecurityPolicy: {
+    directives: { defaultSrc: ["'self'"] },
+  },
 }))`),
        tests: ['L’en-tête est présent sur toutes les pages', 'Les pages du portail s’affichent sans blocage'],
      },
    ],
  },
  {
    id: 'TAH-192',
    titre: 'Tentatives de connexion illimitées',
    app: 'portail',
    fichier: 'src/config/limites.ts',
    ligne: 5,
    tuile: 29,
    cwe: 'CWE-307',
    outil: 'OWASP ZAP',
    gravite: 'elevee',
    statut: 'corrigee',
    version: 0,
    refus: [],
    detectee: maintenant - 9 * JOUR,
    corrigee: maintenant - 8.9 * JOUR,
    description: 'La page de connexion acceptait un nombre illimité d’essais de mot de passe.',
    impact: 'Un attaquant pouvait essayer des milliers de mots de passe sur un compte.',
    exigences: ['acces'],
    propositions: [
      {
        resume: 'Limiter à cinq essais par quart d’heure',
        explication: 'Après cinq échecs, le compte est mis en pause quinze minutes. L’usager reçoit un message qui lui explique quoi faire.',
        diff: diff(`
 export const limites = {
+  connexion: { essais: 5, fenetre: '15m' },
   televersement: { tailleMax: '10mo' },
 }`),
        tests: ['Le sixième essai est refusé', 'La connexion reprend après la pause'],
      },
    ],
  },
  {
    id: 'TAH-188',
    titre: 'Mots de passe protégés avec un algorithme dépassé',
    app: 'dossiers',
    fichier: 'src/commun/droits.ts',
    ligne: 17,
    tuile: 35,
    cwe: 'CWE-328',
    outil: 'Semgrep',
    gravite: 'elevee',
    statut: 'corrigee',
    version: 0,
    refus: [],
    detectee: maintenant - 13 * JOUR,
    corrigee: maintenant - 12.8 * JOUR,
    description: 'Les mots de passe repris de l’ancienne application étaient hachés en MD5.',
    impact: 'En cas de vol de la base, les mots de passe pouvaient être retrouvés rapidement.',
    exigences: ['cryptographie'],
    propositions: [
      {
        resume: 'Passer à Argon2',
        explication: 'Les mots de passe sont hachés avec Argon2. La conversion se fait à la prochaine connexion de chaque agent, sans action de sa part.',
        diff: diff(`
-  return md5(motDePasse)
+  return argon2.hash(motDePasse)`),
        tests: ['Un ancien compte se connecte et est converti', 'Un nouveau compte utilise Argon2'],
      },
    ],
  },
]
