export type Champ = {
  id: string
  fr: string
  ar: string
  type: 'text' | 'number' | 'date' | 'email' | 'select'
  options?: { fr: string; ar: string }[]
}

export type Demarche = {
  id: string
  nom: string
  ar: string
  prefixe: string
  besoin: string
  mots: string[]
  champs: Champ[]
  circuit: { acteur: string; action: string }[]
  tables: string[]
  routes: string[]
}

export const DEMARCHES: Demarche[] = [
  {
    id: 'soins',
    nom: 'Remboursement de soins',
    ar: 'طلب استرداد مصاريف العلاج',
    prefixe: 'RS',
    besoin:
      'L’adhérent remplit une feuille de soins papier, joint ses factures et la dépose à l’agence. Un agent vérifie le dossier, puis le médecin-conseil donne son accord avant le virement.',
    mots: ['soin', 'rembours', 'médic', 'facture', 'santé'],
    champs: [
      { id: 'numero', fr: 'Numéro d’adhérent', ar: 'رقم الانخراط', type: 'text' },
      { id: 'nom', fr: 'Nom complet', ar: 'الاسم الكامل', type: 'text' },
      {
        id: 'nature', fr: 'Type de soin', ar: 'نوع العلاج', type: 'select',
        options: [{ fr: 'Consultation', ar: 'استشارة طبية' }, { fr: 'Pharmacie', ar: 'أدوية' }, { fr: 'Analyses', ar: 'تحاليل طبية' }],
      },
      { id: 'montant', fr: 'Montant payé (MAD)', ar: 'المبلغ المؤدى (درهم)', type: 'number' },
      { id: 'date', fr: 'Date des soins', ar: 'تاريخ العلاج', type: 'date' },
    ],
    circuit: [
      { acteur: 'Adhérent', action: 'Dépose la demande signée' },
      { acteur: 'Agent', action: 'Vérifie les pièces' },
      { acteur: 'Médecin-conseil', action: 'Donne son accord' },
      { acteur: 'Comptabilité', action: 'Lance le virement' },
    ],
    tables: ['demande_soins', 'piece_jointe', 'decision', 'virement'],
    routes: ['POST /demandes', 'GET /demandes/:id', 'POST /demandes/:id/decision'],
  },
  {
    id: 'attestation',
    nom: 'Attestation d’affiliation',
    ar: 'طلب شهادة الانخراط',
    prefixe: 'AT',
    besoin:
      'L’adhérent se déplace à l’agence pour demander une attestation. L’agent cherche sa fiche, imprime le document et le fait signer par le responsable.',
    mots: ['attestation', 'certificat', 'affili'],
    champs: [
      { id: 'numero', fr: 'Numéro d’adhérent', ar: 'رقم الانخراط', type: 'text' },
      { id: 'nom', fr: 'Nom complet', ar: 'الاسم الكامل', type: 'text' },
      {
        id: 'nature', fr: 'Motif de la demande', ar: 'سبب الطلب', type: 'select',
        options: [{ fr: 'Dossier administratif', ar: 'ملف إداري' }, { fr: 'Employeur', ar: 'المشغل' }, { fr: 'Autre motif', ar: 'سبب آخر' }],
      },
      { id: 'mail', fr: 'Adresse e-mail', ar: 'البريد الإلكتروني', type: 'email' },
    ],
    circuit: [
      { acteur: 'Adhérent', action: 'Dépose la demande signée' },
      { acteur: 'Agent', action: 'Contrôle l’affiliation' },
      { acteur: 'Responsable', action: 'Signe l’attestation' },
    ],
    tables: ['demande_attestation', 'affiliation', 'document_signe'],
    routes: ['POST /attestations', 'GET /attestations/:id', 'POST /attestations/:id/signature'],
  },
  {
    id: 'domaine',
    nom: 'Occupation du domaine public',
    ar: 'رخصة الاحتلال المؤقت للملك العمومي',
    prefixe: 'DP',
    besoin:
      'Un commerçant dépose à la commune une demande pour installer une terrasse. Le service technique visite les lieux, puis le président de la commune signe l’autorisation.',
    mots: ['commune', 'terrasse', 'autorisation', 'domaine', 'commerce', 'occupation'],
    champs: [
      { id: 'nom', fr: 'Nom du demandeur', ar: 'اسم صاحب الطلب', type: 'text' },
      { id: 'numero', fr: 'Numéro de CIN', ar: 'رقم البطاقة الوطنية', type: 'text' },
      {
        id: 'nature', fr: 'Type d’occupation', ar: 'نوع الاحتلال', type: 'select',
        options: [{ fr: 'Terrasse de café', ar: 'واجهة مقهى' }, { fr: 'Chantier', ar: 'ورش' }, { fr: 'Étal', ar: 'بسطة' }],
      },
      { id: 'adresse', fr: 'Emplacement', ar: 'الموقع', type: 'text' },
      { id: 'montant', fr: 'Superficie (m²)', ar: 'المساحة (متر مربع)', type: 'number' },
    ],
    circuit: [
      { acteur: 'Demandeur', action: 'Dépose la demande signée' },
      { acteur: 'Service technique', action: 'Visite les lieux' },
      { acteur: 'Président', action: 'Signe l’autorisation' },
    ],
    tables: ['demande_occupation', 'visite', 'autorisation'],
    routes: ['POST /occupations', 'GET /occupations/:id', 'POST /occupations/:id/visite'],
  },
]

export const demarche = (id: string) => DEMARCHES.find((d) => d.id === id)!

export type Module = { id: string; nom: string; origine: string; cible: string; ecrans: number; depart: number }

export const ETAPES_MIGRATION = ['À migrer', 'Analysé', 'Converti', 'Contrôlé', 'En production']

export const MODULES: Module[] = [
  { id: 'adherents', nom: 'Fiches adhérents', origine: 'Oracle Forms', cible: 'API et interface web', ecrans: 14, depart: 4 },
  { id: 'instruction', nom: 'Instruction des dossiers', origine: 'Oracle Forms', cible: 'API et interface web', ecrans: 22, depart: 4 },
  { id: 'cotisations', nom: 'Calcul des cotisations', origine: 'Cobol', cible: 'Microservice Java', ecrans: 6, depart: 1 },
  { id: 'courrier', nom: 'Suivi du courrier', origine: 'Access', cible: 'Microservice et base PostgreSQL', ecrans: 9, depart: 0 },
  { id: 'caisse', nom: 'Caisse des agences', origine: 'VB6', cible: 'Interface web', ecrans: 11, depart: 0 },
]

export const FAQ: { mots: string[]; question: string; reponse: string }[] = [
  {
    mots: ['délai', 'delai', 'temps', 'quand', 'combien'],
    question: 'Quel est le délai de remboursement ?',
    reponse: 'Un dossier complet passe par trois contrôles : agent, médecin-conseil, puis comptabilité. Vous suivez chaque étape dans « Mes demandes ».',
  },
  {
    mots: ['pièce', 'piece', 'document', 'fournir', 'facture'],
    question: 'Quelles pièces dois-je fournir ?',
    reponse: 'Pour des soins, il faut la facture et l’ordonnance. Une photo lisible prise avec votre téléphone suffit.',
  },
  {
    mots: ['attestation', 'certificat'],
    question: 'Comment obtenir une attestation ?',
    reponse: 'Ouvrez « Nouvelle demande », choisissez « Attestation d’affiliation » et signez à l’écran. Le document signé arrive dans votre espace.',
  },
  {
    mots: ['donnée', 'donnee', 'sécur', 'secur', 'vie privée', 'confiden'],
    question: 'Mes données sont-elles protégées ?',
    reponse: 'Vos données restent au Maroc, sur les serveurs de la mutuelle. Vous pouvez demander leur consultation ou leur rectification, comme le prévoit la loi 09-08.',
  },
]
