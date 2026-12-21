import type { LigneDiff, Scenario } from './types'

/** Transforme un bloc de texte préfixé (« + », « - », espace) en lignes de diff. */
export const diff = (texte: string): LigneDiff[] =>
  texte
    .replace(/^\n|\n$/g, '')
    .split('\n')
    .map((l) => ({ t: (l[0] ?? ' ') as LigneDiff['t'], c: l.slice(1) }))

export const SCENARIOS: Scenario[] = [
  {
    id: 'sqli',
    nom: 'Injection SQL',
    accroche: 'La faille citée dans l’attaque contre la CNSS',
    commit: 'Ajoute la recherche d’adhérent par CIN',
    base: [
      "import { Router } from 'express'",
      "import { bd } from '../bd'",
      "import { authentifier } from '../middlewares/session'",
      '',
      'export const adherents = Router()',
      '',
      '// Recherche d’un adhérent par son numéro de CIN',
      "adherents.get('/recherche', authentifier, async (req, res) => {",
      '  const { cin } = req.query',
      '})',
    ],
    apres: 9,
    insertion: [
      "  const requete = `SELECT * FROM adherents WHERE cin = '${cin}'`",
      '  const resultat = await bd.query(requete)',
      '  res.json(resultat.rows)',
    ],
    regle: 'javascript.express.injection-sql',
    motifs: ['Valider aussi le format du CIN', 'Ne renvoyer que les colonnes utiles'],
    faille: {
      titre: 'Injection SQL dans la recherche d’adhérent',
      app: 'portail',
      fichier: 'src/routes/adherents.ts',
      ligne: 10,
      tuile: 11,
      cwe: 'CWE-89',
      outil: 'Semgrep',
      gravite: 'critique',
      description:
        'Le numéro de CIN saisi par l’usager est collé directement dans la requête SQL. Un attaquant peut y glisser son propre code SQL.',
      impact:
        'Lecture de toute la table des adhérents : noms, numéros de CIN, coordonnées bancaires.',
      exigences: ['confidentialite', 'vulnerabilites', 'developpement'],
      propositions: [
        {
          resume: 'Passer par une requête paramétrée',
          explication:
            'La valeur saisie n’est plus collée dans le texte de la requête : elle est transmise à part, dans un paramètre. La base la traite toujours comme une donnée, jamais comme du code. La recherche fonctionne exactement comme avant pour les agents.',
          diff: diff(`
   const { cin } = req.query
-  const requete = \`SELECT * FROM adherents WHERE cin = '\${cin}'\`
-  const resultat = await bd.query(requete)
+  const resultat = await bd.query(
+    'SELECT * FROM adherents WHERE cin = $1',
+    [cin],
+  )
   res.json(resultat.rows)`),
          tests: [
            'La recherche par CIN renvoie le bon adhérent',
            'Une saisie malveillante ne renvoie aucune ligne',
            'Un utilisateur non connecté reçoit une erreur 401',
            'Semgrep ne signale plus la règle',
          ],
        },
        {
          resume: 'Requête paramétrée, format du CIN vérifié, colonnes limitées',
          explication:
            'Suite à votre retour, le correctif ajoute deux protections. Le format du CIN est contrôlé avant d’interroger la base, et la requête ne renvoie plus que les trois colonnes affichées à l’écran. Même en cas d’erreur future, les coordonnées bancaires ne sortent pas.',
          diff: diff(`
   const { cin } = req.query
-  const requete = \`SELECT * FROM adherents WHERE cin = '\${cin}'\`
-  const resultat = await bd.query(requete)
+  if (!/^[A-Z]{1,2}\\d{1,6}$/.test(String(cin))) {
+    return res.status(400).json({ erreur: 'CIN invalide' })
+  }
+  const resultat = await bd.query(
+    'SELECT numero, nom, prenom FROM adherents WHERE cin = $1',
+    [cin],
+  )
   res.json(resultat.rows)`),
          tests: [
            'La recherche par CIN renvoie le bon adhérent',
            'Une saisie malveillante est refusée avec une erreur 400',
            'Les coordonnées bancaires ne figurent pas dans la réponse',
            'Un utilisateur non connecté reçoit une erreur 401',
            'Semgrep ne signale plus la règle',
          ],
        },
      ],
    },
  },
  {
    id: 'secret',
    nom: 'Secret exposé',
    accroche: 'Une clé d’API oubliée dans le code',
    commit: 'Branche le service de paiement',
    base: [
      "import { creerClient } from '../lib/paiement'",
      '',
      'export const paiement = creerClient({',
      "  adresse: 'https://paiement.interne.test',",
      '  delai: 5000,',
      '})',
    ],
    apres: 5,
    insertion: ["  cle: 'CLE-DE-DEMONSTRATION-0000',"],
    regle: 'generic.secrets.cle-api-en-clair',
    motifs: ['Refuser le démarrage si la clé est absente', 'Prévoir la rotation de la clé'],
    faille: {
      titre: 'Clé d’API de paiement écrite en clair',
      app: 'portail',
      fichier: 'src/config/paiement.ts',
      ligne: 6,
      tuile: 26,
      cwe: 'CWE-798',
      outil: 'Semgrep',
      gravite: 'elevee',
      description:
        'La clé du service de paiement est écrite dans le code source. Toute personne ayant accès au dépôt peut la lire et l’utiliser.',
      impact: 'Appels au service de paiement au nom de l’organisation, sans trace nominative.',
      exigences: ['secrets', 'developpement', 'acces'],
      propositions: [
        {
          resume: 'Lire la clé depuis l’environnement',
          explication:
            'La clé sort du code : elle est lue au démarrage depuis le coffre de secrets du serveur. Attention, la clé déjà publiée dans l’historique doit être considérée comme compromise et remplacée.',
          diff: diff(`
   delai: 5000,
-  cle: 'CLE-DE-DEMONSTRATION-0000',
+  cle: process.env.PAIEMENT_CLE,
 })`),
          tests: [
            'Le client de paiement démarre avec la clé d’environnement',
            'Aucun secret détecté dans le dépôt',
            'Le paiement de test aboutit',
          ],
        },
        {
          resume: 'Lire la clé depuis l’environnement et bloquer le démarrage si elle manque',
          explication:
            'Suite à votre retour, l’application refuse de démarrer si la clé est absente, avec un message clair pour l’exploitation. La rotation de la clé exposée est ajoutée à la liste des actions avant déploiement.',
          diff: diff(`
 import { creerClient } from '../lib/paiement'
+
+const cle = process.env.PAIEMENT_CLE
+if (!cle) throw new Error('PAIEMENT_CLE manquante')
 
 export const paiement = creerClient({
   adresse: 'https://paiement.interne.test',
   delai: 5000,
-  cle: 'CLE-DE-DEMONSTRATION-0000',
+  cle,
 })`),
          tests: [
            'Le client de paiement démarre avec la clé d’environnement',
            'Le démarrage échoue si la clé est absente',
            'Aucun secret détecté dans le dépôt',
            'Le paiement de test aboutit',
          ],
        },
      ],
    },
  },
  {
    id: 'dependance',
    nom: 'Dépendance dangereuse',
    accroche: 'Une bibliothèque avec une faille publiée',
    commit: 'Ajoute lodash pour le tri des dossiers',
    base: [
      '{',
      '  "name": "portail-adherents",',
      '  "dependencies": {',
      '    "express": "4.21.2",',
      '    "pg": "8.13.1"',
      '  }',
      '}',
    ],
    apres: 4,
    insertion: ['    "lodash": "4.17.15",'],
    regle: 'CVE-2021-23337',
    motifs: ['Retirer la bibliothèque si elle est peu utilisée', 'Bloquer les versions vulnérables en CI'],
    faille: {
      titre: 'Version vulnérable de lodash',
      app: 'portail',
      fichier: 'package.json',
      ligne: 5,
      tuile: 32,
      cwe: 'CVE-2021-23337',
      outil: 'Trivy',
      gravite: 'elevee',
      description:
        'La version 4.17.15 de lodash contient une injection de commande connue et publiée, corrigée depuis la version 4.17.21.',
      impact: 'Exécution de code sur le serveur si une saisie atteint la fonction de gabarit.',
      exigences: ['tiers', 'vulnerabilites'],
      propositions: [
        {
          resume: 'Passer à la version corrigée 4.17.21',
          explication:
            'La version 4.17.21 corrige la faille sans changer le comportement des fonctions utilisées par le portail. Aucune autre ligne de code n’est à modifier.',
          diff: diff(`
     "express": "4.21.2",
-    "lodash": "4.17.15",
+    "lodash": "4.17.21",
     "pg": "8.13.1"`),
          tests: [
            'Installation propre des dépendances',
            'Le tri des dossiers donne le même résultat',
            'Trivy ne signale plus de faille connue',
          ],
        },
        {
          resume: 'Retirer lodash, remplacé par le tri natif',
          explication:
            'Suite à votre retour, l’agent a vérifié l’usage réel : une seule fonction de tri était appelée. Elle est remplacée par le tri natif de JavaScript, et la dépendance disparaît. C’est une porte d’entrée en moins à surveiller.',
          diff: diff(`
     "express": "4.21.2",
-    "lodash": "4.17.15",
     "pg": "8.13.1"
   }
 }`),
          tests: [
            'Installation propre des dépendances',
            'Le tri natif donne le même résultat',
            'Aucun import de lodash restant',
            'Trivy ne signale plus de faille connue',
          ],
        },
      ],
    },
  },
  {
    id: 'xss',
    nom: 'Script injecté (XSS)',
    accroche: 'Un message d’usager qui exécute du code',
    commit: 'Affiche les messages des adhérents',
    base: [
      "import type { Message } from '../types'",
      '',
      'export function afficherMessage(zone: HTMLElement, message: Message) {',
      "  const bloc = document.createElement('p')",
      '  zone.append(bloc)',
      '}',
    ],
    apres: 4,
    insertion: ['  bloc.innerHTML = message.contenu'],
    regle: 'javascript.browser.innerhtml-non-filtre',
    motifs: ['Limiter aussi la longueur affichée', 'Conserver les retours à la ligne'],
    faille: {
      titre: 'Script injecté dans la messagerie',
      app: 'portail',
      fichier: 'src/vues/messages.ts',
      ligne: 5,
      tuile: 21,
      cwe: 'CWE-79',
      outil: 'Semgrep',
      gravite: 'elevee',
      description:
        'Le contenu des messages est inséré comme du HTML. Un message piégé peut exécuter un script dans le navigateur de l’agent qui le lit.',
      impact: 'Vol de la session d’un agent, puis accès au back-office à sa place.',
      exigences: ['confidentialite', 'developpement'],
      propositions: [
        {
          resume: 'Afficher le message comme du texte',
          explication:
            'Le message est maintenant affiché comme du texte brut. S’il contient une balise, elle apparaît à l’écran au lieu d’être exécutée par le navigateur.',
          diff: diff(`
   const bloc = document.createElement('p')
-  bloc.innerHTML = message.contenu
+  bloc.textContent = message.contenu
   zone.append(bloc)`),
          tests: [
            'Un message normal s’affiche correctement',
            'Une balise script est affichée, pas exécutée',
            'Semgrep ne signale plus la règle',
          ],
        },
        {
          resume: 'Afficher comme du texte, avec retours à la ligne et longueur limitée',
          explication:
            'Suite à votre retour, le texte reste brut, les retours à la ligne sont conservés par le style et l’affichage est limité à 2 000 caractères.',
          diff: diff(`
   const bloc = document.createElement('p')
-  bloc.innerHTML = message.contenu
+  bloc.textContent = message.contenu.slice(0, 2000)
+  bloc.style.whiteSpace = 'pre-line'
   zone.append(bloc)`),
          tests: [
            'Un message normal s’affiche correctement',
            'Une balise script est affichée, pas exécutée',
            'Les retours à la ligne sont conservés',
            'Semgrep ne signale plus la règle',
          ],
        },
      ],
    },
  },
]

export const scenario = (id: string) => SCENARIOS.find((s) => s.id === id)!
