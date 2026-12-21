export type Exigence = { id: string; titre: string; preuve: string }
export type Referentiel = { id: string; nom: string; objet: string; exigences: Exigence[] }

export const REFERENTIELS: Referentiel[] = [
  {
    id: '09-08',
    nom: 'Loi 09-08',
    objet: 'Protection des données personnelles, sous le contrôle de la CNDP',
    exigences: [
      { id: 'confidentialite', titre: 'Sécurité et confidentialité des traitements', preuve: 'Analyse du code à chaque commit' },
      { id: 'acces', titre: 'Accès réservé aux personnes habilitées', preuve: 'Contrôle des droits sur chaque route' },
      { id: 'minimisation', titre: 'Données limitées à la finalité', preuve: 'Recherche de données personnelles dans les journaux' },
      { id: 'droits', titre: 'Droits d’accès, de rectification et d’opposition', preuve: 'Parcours présent dans le portail usager' },
      { id: 'cndp', titre: 'Traitements déclarés à la CNDP', preuve: 'Registre des traitements tenu à jour' },
    ],
  },
  {
    id: '05-20',
    nom: 'Loi 05-20',
    objet: 'Cybersécurité des systèmes d’information',
    exigences: [
      { id: 'vulnerabilites', titre: 'Détection et traitement des vulnérabilités', preuve: 'Semgrep, Trivy et OWASP ZAP en continu' },
      { id: 'incidents', titre: 'Journalisation et déclaration des incidents', preuve: 'Journal horodaté de la boucle Protéger' },
      { id: 'audit', titre: 'Audit régulier de la sécurité', preuve: 'Rapport de conformité généré à la demande' },
      { id: 'hebergement', titre: 'Données sensibles hébergées au Maroc', preuve: 'Modèles et code sur le serveur du client' },
    ],
  },
  {
    id: 'dgssi',
    nom: 'Directives DGSSI',
    objet: 'Règles nationales de sécurité des systèmes d’information',
    exigences: [
      { id: 'developpement', titre: 'Sécurité dans le développement', preuve: 'Contrôle automatique et validation humaine' },
      { id: 'secrets', titre: 'Protection des mots de passe et des clés', preuve: 'Recherche de secrets dans tout le dépôt' },
      { id: 'tiers', titre: 'Maîtrise des composants tiers', preuve: 'Inventaire des dépendances par Trivy' },
      { id: 'cryptographie', titre: 'Usage de la cryptographie', preuve: 'Algorithmes dépassés signalés' },
    ],
  },
]
