import http from '@/api/http'

export interface ExpertiseDomain {
  id: number
  libelle: string
  created_at?: string
  updated_at?: string
}

export const expertiseDomainsApi = {
  async list(): Promise<ExpertiseDomain[]> {
    const { data } = await http.get<ExpertiseDomain[]>('/comite-enseignants/expertise-domaines')
    return data
  },
  async create(libelle: string): Promise<ExpertiseDomain> {
    const { data } = await http.post<ExpertiseDomain>('/comite-enseignants/expertise-domaines', { libelle })
    return data
  },
  async update(id: number, libelle: string): Promise<ExpertiseDomain> {
    const { data } = await http.put<ExpertiseDomain>(`/comite-enseignants/expertise-domaines/${id}`, { libelle })
    return data
  },
  async remove(id: number): Promise<void> {
    await http.delete(`/comite-enseignants/expertise-domaines/${id}`)
  }
}
