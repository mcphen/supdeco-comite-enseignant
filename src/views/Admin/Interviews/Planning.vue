<template>
  <section class="wrap">
    <Breadcrumb :items="breadcrumbItems" />

    <header class="row">
      <h1>Planning des entretiens</h1>
      <div class="row" style="gap:8px;">
        <div class="view-toggle">
          <button :class="['btn', activeView === 'list' ? 'btn-primary' : 'btn-secondary']" @click="activeView = 'list'">Liste</button>
          <button :class="['btn', activeView === 'calendar' ? 'btn-primary' : 'btn-secondary']" @click="activeView = 'calendar'">Calendrier</button>
        </div>
        <button class="btn btn-success" @click="openInterviewModal">Ajouter un entretien</button>
      </div>
    </header>

    <div v-if="activeView === 'list'" class="list-view">
      <div class="filters">
        <input v-model="q" placeholder="Recherche (nom, email, matricule)" @keyup.enter="applyFilters" />
        <select v-model="type" @change="applyFilters">
          <option value="">Tous types</option>
          <option value="presentiel">Présentiel</option>
          <option value="en_ligne">En ligne</option>
        </select>
        <button class="btn btn-primary" @click="applyFilters">Rechercher</button>
      </div>

      <div class="table-wrap">
        <table class="table" aria-label="Liste des entretiens">
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">Candidat</th>
              <th scope="col">Matricule</th>
              <th scope="col">Email</th>
              <th scope="col">Date</th>
              <th scope="col">Heure</th>
              <th scope="col">Type</th>
              <th scope="col">Lieu/Lien</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td :colspan="8" class="state">Chargement...</td>
            </tr>
            <tr v-else-if="error">
              <td :colspan="8" class="state error">{{ error }}</td>
            </tr>
            <tr v-else-if="!items || items.length === 0">
              <td :colspan="8" class="state">Aucun entretien</td>
            </tr>
            <tr v-else v-for="i in items" :key="i.id">
              <td>#{{ i.id }}</td>
              <td>
                <router-link :to="{ name: 'admin.candidates.detail', params: { id: i.candidature_id } }">
                  {{ formatName(i) }}
                </router-link>
              </td>
              <td>{{ i.candidat_matricule || '-' }}</td>
              <td>{{ i.candidat_email || '-' }}</td>
              <td>{{ formatDateFr(i.date_entretien) }}</td>
              <td>{{ i.heure_debut }} - {{ i.heure_fin }}</td>
              <td>{{ i.type === 'presentiel' ? 'Présentiel' : 'En ligne' }}</td>
              <td>
                <span v-if="i.type === 'presentiel'">{{ i.campus_label || ('Campus #' + (i.campus_id ?? '-')) }}</span>
                <a v-else :href="i.lien_reunion || '#'" target="_blank" rel="noopener">Lien</a>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <Pagination
        v-if="meta"
        :current-page="page"
        :total-pages="meta!.last_page"
        :total="meta!.total"
        :per-page="meta!.per_page"
        :from_begin="meta!.from"
        :to_begin="meta!.to"
        :disabled="loading"
        @pagechanged="onPageChanged"
      />
    </div>

    <div v-if="activeView === 'calendar'" class="calendar-view">
      <div v-if="calLoading" class="state">Chargement du calendrier...</div>
      <div v-else-if="calError" class="state error">{{ calError }}</div>
      <div v-else>
        <FullCalendar
          ref="calendarRef"
          :options="calendarOptions"
        />
      </div>
    </div>

    <!-- Modal Entretien: ajout depuis planning -->
    <div v-if="showInterviewModal" class="modal-backdrop" @click.self="closeInterviewModal">
      <div class="modal">
        <h3>Ajouter un entretien</h3>

        <div v-if="submitError" class="state error" style="margin-bottom:8px;">{{ submitError }}</div>

        <form @submit.prevent="submitInterviewFromPlanning">
          <div class="form-grid">
            <div class="full">
              <label>Candidat (non encore convoqué)</label>
              <select v-model.number="selectedCandidatureId" required>
                <option :value="undefined" disabled>-- Sélectionner un candidat --</option>
                <option v-for="c in uninvitedCandidates" :key="c.id" :value="c.id">
                  {{ c.prenom }} {{ c.nom }} — {{ c.matricule }} — {{ c.email }}
                </option>
              </select>
            </div>
            <div>
              <label>Date de l'entretien</label>
              <input type="date" v-model="form.date_entretien" required />
            </div>
            <div>
              <label>Heure de début</label>
              <input type="time" v-model="form.heure_debut" required />
            </div>
            <div>
              <label>Heure de fin</label>
              <input type="time" v-model="form.heure_fin" required />
            </div>
            <div>
              <label>Type</label>
              <select v-model="form.type" required @change="onTypeChange">
                <option value="presentiel">Présentiel</option>
                <option value="en_ligne">En ligne</option>
              </select>
            </div>

            <div v-if="form.type === 'presentiel'">
              <label>Campus (obligatoire)</label>
              <select v-model.number="form.campus_id">
                <option :value="undefined" disabled>-- Sélectionner --</option>
                <option v-for="c in campuses" :key="c.id" :value="c.id">
                  {{ c.campus }}<span v-if="c.ville"> - {{ c.ville }}</span>
                </option>
              </select>
            </div>

            <div v-if="form.type === 'en_ligne'">
              <label>Lien de réunion (Teams/Google Meet/Zoom)</label>
              <input type="url" v-model="form.lien_reunion" placeholder="https://..." />
            </div>
          </div>

          <div class="row" style="justify-content: flex-end; gap:8px; margin-top: 12px;">
            <button type="button" class="btn btn-secondary" @click="closeInterviewModal">Annuler</button>
            <button type="submit" class="btn btn-success" :disabled="submitting">
              {{ submitting ? 'En cours...' : 'Enregistrer' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref, watchEffect, watch, nextTick, computed } from 'vue'
import type { PaginatedResponse, PaginationMeta } from '@/interfaces/pagination'
import type { EnseignantEntretienDTO, InterviewCalendarEvent } from '@/interfaces/interview'
import type { EnseignantCandidatureDTO } from '@/interfaces/enseignant'
import { interviewService } from '@/services/interviewService'
import { candidateService } from '@/services/candidateService'
import Pagination from '@/components/Body/Pagination.vue'
import Breadcrumb from '@/components/Navigation/Breadcrumb.vue'

// FullCalendar
import FullCalendar from '@fullcalendar/vue3'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'

// FullCalendar styles (CSS imports omitted to avoid build export issues); ensure global styles are included via app-level if needed

const calendarPlugins = [dayGridPlugin, timeGridPlugin, interactionPlugin]

// Interview modal state (planning)
const showInterviewModal = ref(false)
const campuses = ref<Array<{ id: number; campus: string; ville?: string }>>([])
const uninvitedCandidates = ref<EnseignantCandidatureDTO[]>([])
const selectedCandidatureId = ref<number | undefined>(undefined)
const submitting = ref(false)
const submitError = ref<string | null>(null)

const form = ref<{ date_entretien: string; heure_debut: string; heure_fin: string; type: 'en_ligne' | 'presentiel'; campus_id?: number | null; lien_reunion?: string | null }>({
  date_entretien: '',
  heure_debut: '',
  heure_fin: '',
  type: 'presentiel',
  campus_id: undefined,
  lien_reunion: ''
})

function openInterviewModal(){
  submitError.value = null
  selectedCandidatureId.value = undefined
  // defaults
  const today = new Date()
  const yyyy = today.getFullYear()
  const mm = String(today.getMonth() + 1).padStart(2, '0')
  const dd = String(today.getDate()).padStart(2, '0')
  const hh = String(today.getHours()).padStart(2, '0')
  const hhEnd = String((today.getHours() + 1) % 24).padStart(2, '0')
  const mi = '00'
  form.value.date_entretien = `${yyyy}-${mm}-${dd}`
  form.value.heure_debut = `${hh}:${mi}`
  form.value.heure_fin = `${hhEnd}:${mi}`
  form.value.type = 'presentiel'
  form.value.campus_id = undefined
  form.value.lien_reunion = ''
  showInterviewModal.value = true
  // load campuses & candidates if empty
  if (campuses.value.length === 0) {
    candidateService.listCampuses().then(res => campuses.value = res).catch(() => {})
  }
  // load uninvited candidates
  fetchUninvitedCandidates()
}
function closeInterviewModal(){ showInterviewModal.value = false }
function onTypeChange(){
  submitError.value = null
  if (form.value.type === 'presentiel') { form.value.lien_reunion = '' }
  else { form.value.campus_id = undefined }
}

async function fetchUninvitedCandidates(){
  try {
    // Fetch latest submitted candidates, filter by interview_at null
    const res = await candidateService.list({ is_submitted: true, per_page: 100, sort: 'submitted_at', dir: 'desc' })
    uninvitedCandidates.value = (res.data || []).filter((c: any) => !c.interview_at)
  } catch (e) {
    // fallback: try without status filter
    try {
      const res2 = await candidateService.list({ per_page: 100, sort: 'submitted_at', dir: 'desc' })
      uninvitedCandidates.value = (res2.data || []).filter((c: any) => !c.interview_at)
    } catch {}
  }
}

async function submitInterviewFromPlanning(){
  if (!selectedCandidatureId.value) { submitError.value = 'Veuillez sélectionner un candidat.'; return }
  // validation for campus when presentiel
  if (form.value.type === 'presentiel' && !form.value.campus_id) {
    submitError.value = 'Veuillez sélectionner un campus pour un entretien en présentiel.'
    return
  }
  submitting.value = true
  submitError.value = null
  try {
    await candidateService.createInterview(selectedCandidatureId.value, {
      date_entretien: form.value.date_entretien,
      heure_debut: form.value.heure_debut,
      heure_fin: form.value.heure_fin,
      type: form.value.type,
      campus_id: form.value.type === 'presentiel' ? (form.value.campus_id ?? null) : null,
      lien_reunion: form.value.type === 'en_ligne' ? (form.value.lien_reunion || null) : null
    })
    // Refresh list and calendar after creation
    await fetchList()
    if (activeView.value === 'calendar') { await fetchCalendar() }
    showInterviewModal.value = false
  } catch (e: any) {
    submitError.value = e?.response?.data?.message || e?.message || "Erreur lors de la création de l'entretien"
  } finally {
    submitting.value = false
  }
}

const calendarOptions = computed(() => ({
  plugins: calendarPlugins,
  // Align with assiduite Schedule: weekly time grid by default
  initialView: 'timeGridWeek',
  height: 'auto',
  locale: 'fr',
  headerToolbar: {
    left: 'today prev,next',
    center: 'title',
    right: 'timeGridWeek,timeGridDay,dayGridMonth'
  },
  // Time grid configuration similar to Schedule.vue
  slotMinTime: '07:00:00',
  slotMaxTime: '23:00:00',
  allDaySlot: false,
  nowIndicator: true,
  weekends: true,
  slotDuration: '00:30:00',
  slotLabelInterval: '01:00:00',
  events: calendarEvents.value,
  eventTimeFormat: { hour: '2-digit', minute: '2-digit', hour12: false },
  eventContent: renderEventContent,
  eventClick: onEventClick
}))

const breadcrumbItems = [
  { label: 'Dashboard', to: { name: 'admin.dashboard' } },
  { label: 'Entretiens' },
  { label: 'Planning' }
]

// Toggle view
const activeView = ref<'list' | 'calendar'>('list')

// Filters & pagination for list
const q = ref('')
const type = ref('')
const page = ref(1)
const perPage = ref(20)
const meta = ref<PaginationMeta | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)
const items = ref<EnseignantEntretienDTO[]>([])

async function fetchList(){
  loading.value = true
  error.value = null
  try {
    const res: PaginatedResponse<EnseignantEntretienDTO> = await interviewService.list({
      q: q.value || undefined,
      type: (type.value as any) || undefined,
      page: page.value,
      per_page: perPage.value,
      sort: 'date_entretien',
      dir: 'desc'
    })
    items.value = res.data
    meta.value = res.meta
  } catch (e: any) {
    error.value = e?.response?.data?.message || e?.message || 'Erreur lors du chargement'
  } finally {
    loading.value = false
  }
}

function applyFilters(){ page.value = 1; fetchList() }
function onPageChanged(newPage: number){ if (newPage !== page.value) { page.value = newPage; fetchList() } }

function formatName(i: EnseignantEntretienDTO){
  const name = `${i.candidat_prenom ?? ''} ${i.candidat_nom ?? ''}`.trim()
  return name || (i.candidat_matricule || `#${i.candidature_id}`)
}

function formatDateFr(input: string | Date | number | null | undefined): string {
  if (!input) return '-'
  try {
    if (typeof input === 'string') {
      const s = input.trim()
      // Match patterns like YYYY-MM-DD or YYYY-MM-DDTHH:mm:ss
      const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/)
      if (m) {
        const yyyy = m[1], mm = m[2], dd = m[3]
        return `${dd}/${mm}/${yyyy}`
      }
      const d = new Date(s)
      if (!isNaN(d.getTime())) {
        const dd = String(d.getDate()).padStart(2, '0')
        const mm = String(d.getMonth() + 1).padStart(2, '0')
        const yyyy = d.getFullYear()
        return `${dd}/${mm}/${yyyy}`
      }
      return s
    }
    if (input instanceof Date) {
      const d = input
      const dd = String(d.getDate()).padStart(2, '0')
      const mm = String(d.getMonth() + 1).padStart(2, '0')
      const yyyy = d.getFullYear()
      return `${dd}/${mm}/${yyyy}`
    }
    if (typeof input === 'number') {
      const d = new Date(input)
      if (!isNaN(d.getTime())) {
        const dd = String(d.getDate()).padStart(2, '0')
        const mm = String(d.getMonth() + 1).padStart(2, '0')
        const yyyy = d.getFullYear()
        return `${dd}/${mm}/${yyyy}`
      }
    }
  } catch (e) {
    // noop, fallthrough
  }
  return String(input)
}

// Calendar
const calLoading = ref(false)
const calError = ref<string | null>(null)
const calendarEvents = ref<InterviewCalendarEvent[]>([])
const calendarRef = ref<any>(null)

// Render a clearer event content similar to assiduite Schedule
function renderEventContent(arg: any) {
  const title = arg.event?.title || 'Entretien';
  const type = (arg.event?.extendedProps?.type || '').toString();
  const typeLabel = type === 'presentiel' ? 'Présentiel' : (type === 'en_ligne' ? 'En ligne' : '');
  const badge = typeLabel ? `<span class="badge badge-type">${typeLabel}</span>` : '';
  // Keep it simple and safe: return HTML string (FullCalendar v6 supports html in eventContent)
  return { html: `<div class="fc-event-main"><div class="fc-event-title">${title}</div>${badge}</div>` };
}

// Conversion des entretiens en événements FullCalendar (comme coursesToCalendarEvents)
function interviewsToCalendarEvents(raw: any[]): InterviewCalendarEvent[] {
  return raw.map((r: any) => {
    if (r && (r.start || r.end)) {
      const inlineName = `${(r.candidat_prenom ?? '')} ${(r.candidat_nom ?? '')}`.trim()
      const fallbackTitle = inlineName || `Entretien #${r.id ?? r.candidature_id ?? ''}`
      return {
        id: r.id ?? r.candidature_id ?? cryptoRandomId(),
        title: (r.title ?? fallbackTitle),
        start: r.start,
        end: r.end,
        extendedProps: { ...(r.extendedProps || {}), candidature_id: r.candidature_id ?? r.id, type: r?.type, campus_id: r?.campus_id, campus_label: r?.campus_label, lien_reunion: r?.lien_reunion }
      }
    } else {
      const date = r?.date_entretien
      const startTime = r?.heure_debut
      const endTime = r?.heure_fin
      const startIso = date && startTime ? `${date}T${startTime}` : (date ? `${date}T00:00:00` : undefined)
      const endIso = date && endTime ? `${date}T${endTime}` : undefined
      const titleName = `${r?.candidat_prenom ?? ''} ${r?.candidat_nom ?? ''}`.trim()
      const title = titleName || (r?.candidat_matricule || `Entretien #${r?.id ?? r?.candidature_id ?? ''}`)
      return {
        id: r?.id ?? r?.candidature_id ?? cryptoRandomId(),
        title,
        start: startIso as string,
        end: endIso as string | undefined,
        extendedProps: {
          candidature_id: r?.candidature_id ?? r?.id,
          type: r?.type,
          campus_id: r?.campus_id,
          campus_label: r?.campus_label,
          lien_reunion: r?.lien_reunion
        }
      }
    }
  }).filter((e: InterviewCalendarEvent) => !!e.start)
}

async function fetchCalendar(){
  calLoading.value = true
  calError.value = null
  try {
    // The API might return either a plain array of events or a paginated-like object { data: [...] }
    const payload: any = await interviewService.calendar()
    const raw: any[] = Array.isArray(payload) ? payload : (payload?.data ?? [])

    // Map like coursesToCalendarEvents in assiduite
    const mapped: InterviewCalendarEvent[] = interviewsToCalendarEvents(raw)

    // Keep reactive reference updated
    calendarEvents.value = mapped

    // Also push into FullCalendar instance like in Schedule.vue
    const api = calendarRef.value?.getApi?.()
    if (api) {
      const currentViewType = api.view?.type
      api.removeAllEvents()
      api.addEventSource(mapped)
      // Force a refresh by toggling view (helps when initially hidden)
      if (currentViewType) {
        api.changeView('dayGridMonth')
        api.changeView(currentViewType)
      }
    }

  } catch (e: any) {
    calError.value = e?.response?.data?.message || e?.message || 'Erreur lors du chargement du calendrier'
  } finally {
    calLoading.value = false
  }
}

// Simple random id fallback when backend doesn't provide one
function cryptoRandomId(){
  try {
    // Use Web Crypto if available
    const bytes = window.crypto?.getRandomValues?.(new Uint32Array(2))
    if (bytes) return `tmp_${bytes[0].toString(16)}${bytes[1].toString(16)}`
  } catch {}
  return `tmp_${Math.random().toString(16).slice(2)}`
}

function onEventClick(info: any){
  const id = info?.event?.extendedProps?.candidature_id || info?.event?.id
  if (id) {
    // navigate to candidate detail if possible
    info.jsEvent?.preventDefault?.()
    // using router-link programmatically requires useRouter; to keep minimal deps, open in same tab:
    window.location.href = `/admin/candidatures/${id}`
  }
}

onMounted(() => {
  fetchList()
  // prefetch calendar events when tab is switched the first time
})


// Explicitly react to tab switch: fetch if needed and force calendar to update size
watch(() => activeView.value, async (val) => {
  if (val === 'calendar') {
    if (calendarEvents.value.length === 0 && !calLoading.value) {
      await fetchCalendar()
    }
    await nextTick()
    try {
      const api = calendarRef.value?.getApi?.()
      api?.updateSize?.()
    } catch (e) {
      // no-op
    }
  }
})
</script>

<style scoped>
.wrap { display: grid; gap: 16px; background: #ffffff; padding: 12px; max-width: 100%; overflow-x: hidden; }
.row { display:flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; }
.view-toggle { display:flex; gap: 8px; }
.filters { display:flex; gap: 8px; flex-wrap: wrap; align-items: center; }
/* Harmonize input/select styles between basic and advanced filters */
.filters input, .filters select, .advanced input, .advanced select { padding: 8px; border: 1px solid #ccc; border-radius: 6px; }
/* Advanced filters panel with white background (kept for consistency even if not used here) */
.advanced { border: 1px solid #e5e7eb; padding: 10px; border-radius: 8px; background: #ffffff; }
.table-wrap { border: 1px solid #eee; border-radius: 8px; overflow: auto; max-width: 100%; background: #ffffff; }
.table { min-width: 900px; width: 100%; border-collapse: collapse; }
th, td { padding: 10px; border-top: 1px solid #f0f0f0; text-align: left; }
/* Keep table header white to align with all-white background */
thead th { position: sticky; top: 0; background: #ffffff; font-weight: 600; z-index: 1; }
.state { padding: 12px; color: #555; }
.state.error { color: #b91c1c }
.calendar-view { border: 1px solid #eee; border-radius: 8px; padding: 8px; background: #fff; position: relative; z-index: 1; }
.btn { padding: 8px 12px; border-radius: 6px; border: 1px solid transparent; cursor: pointer; }
.btn-primary { background: #2563eb; color: white; }
.btn-secondary { background: #e5e7eb; color: #111827; }
.btn-success { background: #16a34a; color: white; }
/* Minimal badge styling similar to assiduite */
.badge-type { display: inline-block; margin-top: 4px; padding: 2px 6px; border-radius: 10px; font-size: 11px; background: #e5e7eb; color: #111827; }
/* Simple modal styles (reused from Candidate Detail) */
.modal-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.4); display: flex; align-items: center; justify-content: center; z-index: 50; }
.modal { background: #fff; width: min(680px, 96vw); border-radius: 8px; padding: 14px; box-shadow: 0 10px 30px rgba(0,0,0,.2); }
.form-grid { display: grid; grid-template-columns: repeat(2, minmax(220px, 1fr)); gap: 10px 16px; margin-top: 8px; }
.form-grid .full { grid-column: 1 / -1; }
.form-grid > div { display: flex; flex-direction: column; }
.form-grid label { font-size: 12px; color: #6b7280; margin-bottom: 4px; }
.form-grid input, .form-grid select { padding: 8px; border: 1px solid #e5e7eb; border-radius: 6px; }
@media (max-width: 900px){
  .table { min-width: 720px; }
}
</style>


