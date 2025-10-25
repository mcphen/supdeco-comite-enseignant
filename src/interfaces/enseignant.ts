export interface EnseignantCandidatureDTO {
  id: number
  matricule: string
  nom: string
  prenom: string
  email: string
  // Types from backend model
  date_naissance?: string
  lieu_naissance?: string
  fonction_actuelle?: string
  entreprise_universite?: string
  dernier_diplome?: string
  diplome_categorie?: string
  nb_experience_pedagogie?: number
  nb_annee_experience_pro?: number
  genre?: string
  nationalite?: string
  domaines_expertise?: string[] | null
  autres?: string | null
  accepts_policies?: boolean
  newsletter_opt_in?: boolean
  is_submitted?: boolean
  submitted_at?: string | null
  interview_at?: string | null
  decision_status?: string | null
  decision_at?: string | null
  // Documents KPIs for committee list
  docs_uploaded?: number
  docs_required?: number
  has_started_upload?: boolean
  // tel is optional depending on DB
  tel?: string
  telephone?: string
}

export interface EnseignantDocumentItem {
  id: number
  document_configuration_id: number
  file_url: string
  file_name: string
}

export interface EnseignantDocsStatus {
  has_started_upload: boolean
  count: number
  docs: Record<number, EnseignantDocumentItem>
}
