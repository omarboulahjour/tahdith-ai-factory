export type Gravite = 'critique' | 'elevee' | 'moyenne' | 'faible'
export type Statut = 'ouverte' | 'correctif' | 'tests' | 'validation' | 'deploiement' | 'corrigee'
export type AppId = 'portail' | 'remboursements' | 'dossiers' | 'mobile'
export type Outil = 'Semgrep' | 'Trivy' | 'OWASP ZAP'

export type LigneDiff = { t: ' ' | '+' | '-'; c: string }

export type Proposition = {
  resume: string
  explication: string
  diff: LigneDiff[]
  tests: string[]
}

export type ModeleFaille = {
  titre: string
  app: AppId
  fichier: string
  ligne: number
  tuile: number
  cwe: string
  outil: Outil
  gravite: Gravite
  description: string
  impact: string
  propositions: Proposition[]
  exigences: string[]
}

export type Faille = ModeleFaille & {
  id: string
  statut: Statut
  version: number
  detectee: number
  corrigee?: number
  refus: string[]
  escalade?: boolean
  scenario?: ScenarioId
}

export type ScenarioId = 'sqli' | 'secret' | 'dependance' | 'xss'

export type Scenario = {
  id: ScenarioId
  nom: string
  accroche: string
  commit: string
  base: string[]
  apres: number
  insertion: string[]
  regle: string
  motifs: string[]
  faille: ModeleFaille
}
