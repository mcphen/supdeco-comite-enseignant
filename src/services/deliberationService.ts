import http from '@/api/http'

export interface JuryMember { id: number; nom: string; personnel_id?: number; personnel?: any; plateforme?: string; statut?: boolean }
export interface GrilleItem { id: number; description: string }

export interface CreateDeliberationPayload {
  ens_entr_id: number
  date_entretien: string
  observations?: string | null
  jury_ids: number[]
  notes: Array<{ grille_notation_id: number; note: number }>
  max_points?: number
  statut_deliberation?: number | null
}

export const deliberationService = {
  async list(params: { q?: string; status_validation?: number | string; statut_deliberation?: number | string; page?: number; per_page?: number; sort?: string; dir?: 'asc' | 'desc' } = {}): Promise<import('@/interfaces/pagination').PaginatedResponse<any>> {
    const { data } = await http.get('/comite-enseignants/deliberations', { params })
    return data
  },

  async get(id: number): Promise<any> {
    const { data } = await http.get(`/comite-enseignants/deliberations/${id}`)
    return data
  },

  async resendEmail(id: number): Promise<{ message: string }> {
    const { data } = await http.post(`/comite-enseignants/deliberations/${id}/resend`)
    return data
  },

  async listJury(): Promise<JuryMember[]> {
    const { data } = await http.get<JuryMember[]>('/comite-enseignants/jury')
    return data
  },

  async listGrille(): Promise<GrilleItem[]> {
    const { data } = await http.get<GrilleItem[]>('/comite-enseignants/grille-notation')
    return data
  },

  async create(payload: CreateDeliberationPayload): Promise<any> {
    const { data } = await http.post('/comite-enseignants/deliberations', payload)
    return data
  }
}
