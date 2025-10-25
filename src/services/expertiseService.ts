import http from '@/api/http'

export type ExpertiseSuggestion = { id: number; libelle: string; slug?: string }

export const expertiseService = {
  async suggest(q: string): Promise<ExpertiseSuggestion[]> {
    const { data } = await http.get<ExpertiseSuggestion[]>('/comite-enseignants/expertises', {
      params: { q }
    })
    // Backend may return array or paginator; normalize to array
    if (Array.isArray(data)) return data
    const anyData: any = data as any
    return Array.isArray(anyData?.data) ? anyData.data : []
  }
}
