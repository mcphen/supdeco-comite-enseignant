import http from '@/api/http'

export interface ExpertiseDomain {
  id: number
  libelle: string
  created_at?: string
  updated_at?: string
}

export interface Paginated<T> {
  data: T[]
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export const expertiseDomainsApi = {
  async list(): Promise<ExpertiseDomain[]> {
    const { data } = await http.get<ExpertiseDomain[]>('/comite-enseignants/expertise-domaines')
    return data
  },
  async listPaginated(params: { q?: string; page?: number; per_page?: number } = {}): Promise<Paginated<ExpertiseDomain>> {
    const { q, page, per_page } = params
    const { data } = await http.get<Paginated<ExpertiseDomain>>('/comite-enseignants/expertise-domaines', {
      params: { is_paginate: 1, q, page, per_page }
    })
    return data
  },
  async create(libelle: string): Promise<ExpertiseDomain> {
    const { data } = await http.post<ExpertiseDomain>('/comite-enseignants/expertise-domaines', { libelle })
    return data
  },
  async import(file: File): Promise<{created: number; total: number; items: ExpertiseDomain[]}> {
    const form = new FormData()
    form.append('file', file)
    const { data } = await http.post('/comite-enseignants/expertise-domaines/import', form, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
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
