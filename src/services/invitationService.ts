import http from '@/api/http'
import type { PaginatedResponse } from '@/interfaces/pagination'

export interface InvitationDTO {
  id: number
  nom: string
  prenom: string
  email: string
  status: 'pending' | 'sent' | 'error' | string
  email_sent_at?: string | null
  created_at?: string
}

export const invitationService = {
  async list(params: Record<string, any> = {}): Promise<PaginatedResponse<InvitationDTO>> {
    const { data } = await http.get<PaginatedResponse<InvitationDTO>>('/comite-enseignants/invitations', { params })
    return data
  },
  async bulkCreate(invitations: Array<{ nom: string; prenom: string; email: string }>): Promise<{ created_ids: number[]; errors: any[]; message: string }>{
    const { data } = await http.post('/comite-enseignants/invitations', { invitations })
    return data
  }
}
