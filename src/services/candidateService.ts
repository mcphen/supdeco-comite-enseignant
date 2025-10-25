import http from '@/api/http'
import type { PaginatedResponse } from '@/interfaces/pagination'
import type { EnseignantCandidatureDTO } from '@/interfaces/enseignant'

export interface CandidateQuery {
  q?: string
  matricule?: string
  nom?: string
  prenom?: string
  email?: string
  tel?: string
  decision_status?: 'nouveau' | 'soumis' | 'entretien' | 'retenu' | 'rejete' | string
  dernier_diplome?: string
  diplome_categorie?: string
  genre?: string
  nationalite?: string
  is_submitted?: boolean | string
  min_experience_pedagogie?: number
  max_experience_pedagogie?: number
  min_experience_pro?: number
  max_experience_pro?: number
  domaines_expertise?: string // comma separated
  expertise_ids?: string // comma separated IDs (pivot filter)
  submitted_from?: string
  submitted_to?: string
  interview_from?: string
  interview_to?: string
  decision_from?: string
  decision_to?: string
  page?: number
  per_page?: number
  sort?: string
  dir?: 'asc' | 'desc'
}

export const candidateService = {
  async list(params: CandidateQuery = {}): Promise<PaginatedResponse<EnseignantCandidatureDTO>> {
    const { data } = await http.get<PaginatedResponse<EnseignantCandidatureDTO>>('/comite-enseignants/candidatures', { params })
    return data
  },
  async createAdmin(payload: {
    nom: string
    prenom: string
    email: string
    telephone?: string
    dernier_diplome?: string
    diplome_categorie?: 'master'|'doctorat'|'certificat'|'licence'|'autre'
  }): Promise<{ id: number; matricule: string; message: string }>{
    const { data } = await http.post('/comite-enseignants/candidatures', payload)
    return data
  },
  async get(id: number): Promise<EnseignantCandidatureDTO> {
    const { data } = await http.get<EnseignantCandidatureDTO>(`/enseignants/candidatures/${id}`)
    return data
  },
  async docsStatus(id: number): Promise<{
    has_started_upload: boolean;
    count: number;
    docs: Record<number, { id: number; document_configuration_id: number; file_url: string; file_name: string }>
  }> {
    const { data } = await http.get(`/enseignants/candidatures/${id}/documents/status`)
    return data
  },
  async listCampuses(): Promise<Array<{ id: number; campus: string; ville?: string }>> {
    const { data } = await http.get('/comite-enseignants/campuses')
    return data
  },
  async createInterview(candidatureId: number, payload: {
    date_entretien: string
    heure_debut: string
    heure_fin: string
    type: 'en_ligne' | 'presentiel'
    campus_id?: number | null
    lien_reunion?: string | null
  }): Promise<any> {
    const { data } = await http.post(`/comite-enseignants/candidatures/${candidatureId}/entretiens`, payload)
    return data
  }
}
