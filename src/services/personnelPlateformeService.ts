import http from '@/api/http'
import type { PaginatedResponse } from '@/interfaces/pagination'

export type PlateformeType = 'comite-enseignant' | 'academique'

export interface Personnel {
  id: number
  nom?: string
  prenom?: string
  fonction?: string
  equipe?: { id: number; libelle?: string } | null
  campus?: { id: number; campus?: string; ville?: string } | null
  user?: { id: number; email?: string } | null
}

export interface PersonnelPlateformeDTO {
  id: number
  personnel_id: number
  plateforme: PlateformeType
  statut: boolean
  created_at?: string
  updated_at?: string
  personnel?: Personnel | null
}

export interface PersonnelPlateformeQuery {
  plateforme?: PlateformeType | string
  statut?: boolean | string
  personnel_id?: number
  page?: number
  per_page?: number
}

export const personnelPlateformeService = {
  async list(params: PersonnelPlateformeQuery = {}): Promise<PaginatedResponse<PersonnelPlateformeDTO>> {
    const { data } = await http.get<PaginatedResponse<PersonnelPlateformeDTO>>('/comite-enseignants/personnel-plateformes', { params })
    return data
  },
  async create(payload: { personnel_id: number; plateforme: PlateformeType; statut?: boolean }): Promise<PersonnelPlateformeDTO> {
    const { data } = await http.post<PersonnelPlateformeDTO>('/comite-enseignants/personnel-plateformes', payload)
    return data
  },
  async update(id: number, payload: Partial<{ personnel_id: number; plateforme: PlateformeType; statut: boolean }>): Promise<PersonnelPlateformeDTO> {
    const { data } = await http.patch<PersonnelPlateformeDTO>(`/comite-enseignants/personnel-plateformes/${id}`, payload)
    return data
  },
  async deactivate(id: number): Promise<{ message: string }> {
    const { data } = await http.delete(`/comite-enseignants/personnel-plateformes/${id}`)
    return data
  },
  async activate(id: number): Promise<{ message: string; data: PersonnelPlateformeDTO }> {
    const { data } = await http.post(`/comite-enseignants/personnel-plateformes/${id}/activate`)
    return data
  }
}
