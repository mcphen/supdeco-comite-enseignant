export interface Candidate {
  id: number
  matricule: string
  name: string
  email: string
  tel?: string
  diplome_categorie?: string
  diploma?: string
  fonction_actuelle?: string
  entreprise_universite?: string
  // Champ pour savoir si le dossier est soumis (basé sur submitted_at côté backend)
  submitted_at?: string | null
  // KPIs documents
  docs_uploaded?: number
  docs_required?: number
  // status interne pour le workflow du comité
  // nouveau: pas encore soumis
  // soumis: dossier soumis
  // entretien: convocation d'entretien envoyée/planifiée
  // deliberation: décision en cours (décision posée -> phase finale)
  // retenu/rejete: statuts finaux éventuels
  status: 'nouveau' | 'soumis' | 'entretien' | 'deliberation' | 'retenu' | 'rejete'
}

export interface InterviewItem {
  id: number
  candidateId: number
  date: string // ISO date
  members: string[]
}

export interface ScoreCriteria {
  pedagogie: number
  expertise: number
  communication: number
  autres?: number
  comments?: string
}
