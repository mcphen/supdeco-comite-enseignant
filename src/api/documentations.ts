import http from '@/api/http'

export interface DocumentationConfig {
  id: number
  intitule: string
  // plateforme is enforced server-side to admission_professeur
  created_at?: string
  updated_at?: string
}

export interface LaravelPaginator<T> {
  data: T[]
  current_page: number
  per_page: number
  from: number
  to: number
  total: number
  last_page: number
}

export const documentationsApi = {
  async list(page = 1): Promise<LaravelPaginator<DocumentationConfig> | DocumentationConfig[]> {
    const { data } = await http.get('/comite-enseignants/documentations', { params: { page } })
    // Data may be paginator or array depending on backend response
    return data
  },
  async createMany(noms: { intitule: string }[]): Promise<any> {
    // Backend expects { noms: [{ intitule }...] }
    const { data } = await http.post('/comite-enseignants/documentations', { noms })
    return data
  },
  async update(id: number, intitule: string): Promise<any> {
    const { data } = await http.post(`/comite-enseignants/documentations/${id}`, { intitule })
    return data
  },
  async remove(id: number): Promise<void> {
    await http.delete(`/comite-enseignants/documentations/${id}`)
  }
}
