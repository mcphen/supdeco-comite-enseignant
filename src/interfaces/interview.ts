export type InterviewType = 'en_ligne' | 'presentiel'

export interface EnseignantEntretienDTO {
  id: number
  candidature_id: number
  // Basic candidate info (optional; depends on backend join)
  candidat_nom?: string | null
  candidat_prenom?: string | null
  candidat_email?: string | null
  candidat_matricule?: string | null
  // Planning fields
  date_entretien: string // YYYY-MM-DD
  heure_debut: string // HH:mm
  heure_fin: string // HH:mm
  type: InterviewType
  campus_id?: number | null
  campus_label?: string | null
  lien_reunion?: string | null
  // Status / metadata
  status?: string | null
  created_at?: string
  updated_at?: string
}

export interface InterviewCalendarEvent {
  id: number | string
  title: string
  start: string // ISO string
  end?: string // ISO string
  extendedProps?: Record<string, any>
}
