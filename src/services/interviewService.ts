import http from '@/api/http'
import type { PaginatedResponse } from '@/interfaces/pagination'
import type { EnseignantEntretienDTO, InterviewCalendarEvent } from '@/interfaces/interview'

export interface InterviewQuery {
  q?: string
  date_from?: string
  date_to?: string
  type?: 'en_ligne' | 'presentiel'
  page?: number
  per_page?: number
  sort?: string
  dir?: 'asc' | 'desc'
}

export const interviewService = {
  async list(params: InterviewQuery = {}): Promise<PaginatedResponse<EnseignantEntretienDTO>> {
    const { data } = await http.get<PaginatedResponse<EnseignantEntretienDTO>>('/comite-enseignants/entretiens', { params })
    return data
  },

  async calendar(params: { from?: string; to?: string } = {}): Promise<InterviewCalendarEvent[]> {
    const { data } = await http.get<InterviewCalendarEvent[]>('/comite-enseignants/entretiens/calendar', { params })
    return data
  }
}
