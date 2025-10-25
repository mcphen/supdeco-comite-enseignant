<template>
  <section class="wrap">
    <Breadcrumb :items="breadcrumbItems" />

    <header class="row header-bar">
      <div class="title-wrap">
        <h1>Liste des candidats</h1>
        <span v-if="meta" class="count-badge" :title="`Total: ${meta!.total}`">{{ meta!.total }}</span>
      </div>
      <div class="filters">
        <input class="input" v-model="q" placeholder="Recherche (nom, email, matricule, tel)" @keyup.enter="applyFilters" />
        <select class="select" v-model="status" @change="applyFilters">
          <option value="">Tous statuts</option>
          <option value="nouveau">Nouveau</option>
          <option value="soumis">Soumis</option>
          <option value="entretien">Entretien</option>
          <option value="retenu">Retenu</option>
          <option value="rejete">Rejeté</option>
        </select>
        <input class="input" v-model="diploma" placeholder="Diplôme" @keyup.enter="applyFilters" />
        <!-- Domaines d'expertise: multi-sélection avec suggestions -->
        <div class="expertise-filter">
          <div class="chips">
            <span v-for="ex in selectedExpertises" :key="ex.id" class="chip">
              {{ ex.libelle }}
              <button class="chip-x" @click="removeExpertise(ex.id)" title="Retirer">×</button>
            </span>
            <input
              class="chip-input"
              v-model="expertiseQuery"
              placeholder="Ajouter domaine..."
              @input="onExpertiseInput"
              @keydown.enter.prevent="onEnterExpertise"
              @keydown.down.prevent="moveHighlight(1)"
              @keydown.up.prevent="moveHighlight(-1)"
              @blur="hideSuggestionsLater"
            />
          </div>
          <ul v-if="showSuggestions && expertiseSuggestions.length" class="sugg-list">
            <li
              v-for="(s, idx) in expertiseSuggestions"
              :key="s.id"
              :class="['sugg-item', { active: idx === highlightedIndex }]"
              @mousedown.prevent="addExpertise(s)"
            >{{ s.libelle }}</li>
          </ul>
        </div>
        <button class="btn btn-secondary" @click="toggleAdvanced">Filtres avancés</button>
        <button class="btn btn-primary" @click="applyFilters">Rechercher</button>
        <button class="btn" :disabled="loading || exporting" @click="exportExcel">📥 Exporter Excel</button>
        <router-link class="btn btn-new" style="margin-left:auto" :to="{ name: 'admin.candidates.create' }">➕ Ajouter un candidat</router-link>
      </div>
    </header>

    <div v-if="showAdvanced" class="advanced">
      <div class="row wrap">
        <input v-model="diplomeCategorie" placeholder="Catégorie de diplôme" />
        <input v-model="nationalite" placeholder="Nationalité" />
        <input v-model="genre" placeholder="Genre" />
        <label class="check"><input type="checkbox" v-model="isSubmitted" /> Soumis</label>
        <input v-model.number="minExpPedago" type="number" min="0" placeholder="Exp. pédagogie min" />
        <input v-model.number="minExpPro" type="number" min="0" placeholder="Exp. pro min" />
      </div>
    </div>

    <div class="table-wrap">
      <table class="table" aria-label="Liste des candidats">
        <thead>
          <tr>
            <th scope="col">Matricule</th>
            <th scope="col">Nom et prénom</th>
            <th scope="col">Contact</th>
            <th scope="col">Dernier diplôme</th>
            <th scope="col">Domaine d'expertise</th>
            <th scope="col">Poste / Établissement</th>
            <th scope="col" style="width:110px">Voir plus</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading">
            <td :colspan="7" class="state">Chargement...</td>
          </tr>
          <tr v-else-if="error">
            <td :colspan="7" class="state error">{{ error }}</td>
          </tr>
          <tr v-else-if="!filtered || filtered.length === 0">
            <td :colspan="7" class="state">Aucun résultat</td>
          </tr>
          <tr v-else v-for="c in (filtered || [])" :key="c.id">
            <td>
              <div><strong>{{ c.matricule }}</strong></div>
              <div style="margin-top: 6px; display:flex; gap:6px; flex-wrap:wrap;">
                <span :class="c.submitted_at ? 'badge success' : 'badge warning'">
                  {{ c.submitted_at ? 'Soumis' : 'Non soumis' }}
                </span>
                <span :title="c.docs_required ? `${c.docs_uploaded || 0} sur ${c.docs_required}` : ''" :class="['badge', c.docs_uploaded ? 'success' : 'warning']">
                  {{ (c.docs_uploaded ?? 0) }} / {{ (c.docs_required ?? 0) }}
                </span>
              </div>
            </td>
            <td class="name-cell">
              <span class="status-dot" :data-status="c.status" :title="statusLabel(c.status)"></span>
              <router-link class="name-link" :to="{ name: 'admin.candidates.detail', params: { id: c.id } }">{{ c.name }}</router-link>
            </td>
            <td class="contact-cell">
              <div class="contact-line"><span class="icon">✉</span><span class="truncate">{{ c.email }}</span></div>
              <div class="contact-line muted"><span class="icon">☎</span><span class="truncate">{{ c.tel || '-' }}</span></div>
            </td>
            <td>
              <div class="truncate">{{ c.diploma || '-' }}</div>
              <div v-if="c.diplome_categorie" class="badge-line"><span class="badge">{{ c.diplome_categorie }}</span></div>
            </td>
            <td>
              <div class="truncate">{{ (c as any).domaines_expertise_text || '-' }}</div>
            </td>
            <td>
              <div class="truncate">{{ c.fonction_actuelle || '-' }}</div>
              <div v-if="c.entreprise_universite" class="muted truncate">{{ c.entreprise_universite }}</div>
            </td>
            <td>
              <router-link class="btn btn-secondary" :to="{ name: 'admin.candidates.detail', params: { id: c.id } }">Voir plus</router-link>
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

  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import type { Candidate } from '@/interfaces/committee'
import type { EnseignantCandidatureDTO } from '@/interfaces/enseignant'
import type { PaginatedResponse, PaginationMeta } from '@/interfaces/pagination'
import { candidateService } from '@/services/candidateService'
import Pagination from '@/components/Body/Pagination.vue'
import Breadcrumb from '@/components/Navigation/Breadcrumb.vue'
import { expertiseService } from '@/services/expertiseService'
import http from '@/api/http'

const breadcrumbItems = [
  { label: 'Dashboard', to: { name: 'admin.dashboard' } },
  { label: 'Candidats' }
]


// Query state
const q = ref('')
// Ancien champ texte (conservé pour compat interne si besoin)
const domain = ref('')
// Suggestions domaines d'expertise
type Expertise = { id: number; libelle: string; slug?: string }
const expertiseQuery = ref('')
const expertiseSuggestions = ref<Expertise[]>([])
const selectedExpertises = ref<Expertise[]>([])
const showSuggestions = ref(false)
const highlightedIndex = ref(-1)
let suggTimer: any = null
const diploma = ref('')
const status = ref('')

// Advanced filters
const showAdvanced = ref(false)
const diplomeCategorie = ref('')
const nationalite = ref('')
const genre = ref('')
const isSubmitted = ref(false)
const minExpPedago = ref<number | undefined>(undefined)
const minExpPro = ref<number | undefined>(undefined)

// Pagination
const page = ref(1)
const perPage = ref(20)
const meta = ref<PaginationMeta | null>(null)

const loading = ref(false)
const exporting = ref(false)
const error = ref<string | null>(null)

const rawItems = ref<EnseignantCandidatureDTO[]>([])
const candidates = ref<Candidate[]>([])

function deriveStatus(dto: EnseignantCandidatureDTO): Candidate['status'] {
  if (dto.decision_at) return 'deliberation'
  if (dto.interview_at) return 'entretien'
  if (dto.submitted_at) return 'soumis'
  return 'nouveau'
}

function stringifyDomaines(val: any): string | undefined {
  if (val == null) return undefined
  if (Array.isArray(val)) return val.join(', ')
  if (typeof val === 'string') {
    try {
      const parsed = JSON.parse(val)
      if (Array.isArray(parsed)) return parsed.join(', ')
    } catch (_) {
      // keep as is
    }
    return val
  }
  return String(val)
}

function mapDtoToCandidate(dto: EnseignantCandidatureDTO): Candidate {
  const name = `${dto.prenom ?? ''} ${dto.nom ?? ''}`.trim() || dto.matricule
  const domaines_expertise_text = stringifyDomaines((dto as any).domaines_expertise)
  return {
    id: dto.id,
    matricule: dto.matricule,
    name,
    email: dto.email,
    tel: dto.tel,
    diplome_categorie: dto.diplome_categorie,
    diploma: dto.dernier_diplome ?? undefined,
    fonction_actuelle: dto.fonction_actuelle,
    entreprise_universite: dto.entreprise_universite,
    submitted_at: dto.submitted_at ?? null,
    docs_uploaded: dto.docs_uploaded ?? 0,
    docs_required: dto.docs_required ?? 0,
    status: deriveStatus(dto),
    // extra field for UI only
    domaines_expertise_text
  } as any as Candidate
}

function buildParams(){
  const expertiseIds = selectedExpertises.value.map(e => e.id).join(',') || undefined
  return {
    q: q.value || undefined,
    decision_status: status.value || undefined,
    dernier_diplome: diploma.value || undefined,
    domaines_expertise: domain.value || undefined, // compat historique (JSON contains)
    expertise_ids: expertiseIds, // nouveau filtre via pivot
    diplome_categorie: diplomeCategorie.value || undefined,
    nationalite: nationalite.value || undefined,
    genre: genre.value || undefined,
    is_submitted: isSubmitted.value ? 'true' : undefined,
    min_experience_pedagogie: minExpPedago.value || undefined,
    min_experience_pro: minExpPro.value || undefined,
    page: page.value,
    per_page: perPage.value,
    sort: 'submitted_at',
    dir: 'desc' as const
  }
}

async function fetchExpertiseSuggestions(q: string){
  try {
    const items = await expertiseService.suggest(q)
    expertiseSuggestions.value = items
    highlightedIndex.value = expertiseSuggestions.value.length ? 0 : -1
  } catch {}
}

function onExpertiseInput(){
  showSuggestions.value = true
  if (suggTimer) clearTimeout(suggTimer)
  const q = expertiseQuery.value.trim()
  suggTimer = setTimeout(() => {
    if (q.length === 0) {
      expertiseSuggestions.value = []
      highlightedIndex.value = -1
      return
    }
    fetchExpertiseSuggestions(q)
  }, 200)
}

function addExpertise(item: Expertise){
  if (!selectedExpertises.value.some(e => e.id === item.id)) {
    selectedExpertises.value.push(item)
    applyFilters()
  }
  expertiseQuery.value = ''
  expertiseSuggestions.value = []
  highlightedIndex.value = -1
  showSuggestions.value = false
}

function removeExpertise(id: number){
  const idx = selectedExpertises.value.findIndex(e => e.id === id)
  if (idx !== -1) {
    selectedExpertises.value.splice(idx, 1)
    applyFilters()
  }
}

function moveHighlight(delta: number){
  if (!expertiseSuggestions.value.length) return
  let idx = highlightedIndex.value + delta
  if (idx < 0) idx = expertiseSuggestions.value.length - 1
  if (idx >= expertiseSuggestions.value.length) idx = 0
  highlightedIndex.value = idx
}

function onEnterExpertise(){
  if (highlightedIndex.value >= 0 && highlightedIndex.value < expertiseSuggestions.value.length) {
    addExpertise(expertiseSuggestions.value[highlightedIndex.value])
  }
}

function hideSuggestionsLater(){
  setTimeout(() => { showSuggestions.value = false }, 150)
}

async function fetchCandidates() {
  loading.value = true
  error.value = null
  try {
    const res = await candidateService.list(buildParams())
    rawItems.value = res.data
    candidates.value = res.data.map(mapDtoToCandidate)
    meta.value = res.meta
  } catch (e: any) {
    error.value = e?.response?.data?.message || e?.message || 'Erreur lors du chargement'
  } finally {
    loading.value = false
  }
}

async function exportExcel(){
  try {
    exporting.value = true
    error.value = null
    const params: any = { ...buildParams() }
    // remove pagination for export
    delete params.page
    delete params.per_page
    const qs = new URLSearchParams(Object.entries(params).reduce((acc: any, [k, v]) => {
      if (v !== undefined && v !== null) acc[k] = String(v)
      return acc
    }, {} as Record<string,string>)).toString()

    const url = `/comite-enseignants/candidatures/export${qs ? ('?' + qs) : ''}`
    const res: any = await http.get(url, { responseType: 'blob' })

    // Detect JSON error returned as blob
    const contentType = res?.headers?.['content-type'] || res?.headers?.get?.('content-type') || ''
    if (String(contentType).includes('application/json')) {
      const text = await (res.data?.text ? res.data.text() : new Response(res.data).text())
      let msg = 'Export échoué'
      try { const j = JSON.parse(text); msg = j?.message || msg } catch {}
      throw new Error(msg)
    }

    const blob = new Blob([res.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })

    // Extract filename from header if present
    let filename = 'enseignant_candidatures.xlsx'
    const cd = res?.headers?.['content-disposition'] || res?.headers?.get?.('content-disposition')
    if (cd) {
      const match = /filename\*=UTF-8''([^;]+)|filename="?([^";]+)"?/i.exec(String(cd))
      const fname = (match && (match[1] || match[2])) ? decodeURIComponent((match[1] || match[2]).trim()) : null
      if (fname) filename = fname
    }

    const a = document.createElement('a')
    const blobUrl = window.URL.createObjectURL(blob)
    a.href = blobUrl
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(blobUrl), 2000)
  } catch (e: any) {
    console.error(e)
    error.value = e?.response?.data?.message || e?.message || 'Erreur lors de l\'export'
  } finally {
    exporting.value = false
  }
}

function applyFilters(){
  page.value = 1
  fetchCandidates()
}
function toggleAdvanced(){
  showAdvanced.value = !showAdvanced.value
}
function nextPage(){ if (meta.value && page.value < meta.value.last_page) { page.value++; fetchCandidates() } }
function prevPage(){ if (page.value > 1) { page.value--; fetchCandidates() } }
function onPageChanged(newPage: number){
  if (newPage !== page.value) {
    page.value = newPage
    fetchCandidates()
  }
}

onMounted(fetchCandidates)
watch(q, () => {/* no auto fetch; wait for button or enter */})

function statusLabel(s: Candidate['status']): string {
  switch (s) {
    case 'soumis': return 'Dossier soumis'
    case 'entretien': return "Convocation d'entretien"
    case 'deliberation': return 'Délibération finale'
    case 'retenu': return 'Retenu'
    case 'rejete': return 'Rejeté'
    default: return 'Nouveau'
  }
}

const filtered = computed<Candidate[]>(() => candidates.value ?? [])
</script>

<style scoped>
.wrap { display: grid; gap: 16px; background: #ffffff; padding: 16px; }
.row { display:flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; }
.header-bar { border-bottom: 1px solid #f1f5f9; padding-bottom: 8px; }
.title-wrap { display:flex; align-items:center; gap:10px; }
.count-badge { background:#f1f5f9; color:#334155; border:1px solid #e2e8f0; font-size:12px; padding:2px 8px; border-radius:999px; }
.filters { display:flex; gap: 8px; flex-wrap: wrap; align-items: center; }
.input, .select, .advanced input, .advanced select { padding: 8px 10px; border: 1px solid #d1d5db; border-radius: 8px; background:#fff; transition: box-shadow .15s, border-color .15s; height: 36px; }
.input:focus, .select:focus, .advanced input:focus, .advanced select:focus { outline:none; border-color:#6366f1; box-shadow: 0 0 0 3px rgba(99,102,241,.15); }
.btn { height: 36px; border-radius: 8px; padding: 0 12px; border: 1px solid #e5e7eb; background:#f8fafc; color:#0f172a; transition: background .15s, box-shadow .15s, transform .02s; }
.btn:hover { background:#f1f5f9; }
.btn:active { transform: translateY(1px); }
.btn-primary { background:#4f46e5; border-color:#4f46e5; color:#fff; }
.btn-primary:hover { background:#4338ca; }
.btn-secondary { background:#fff; }
.btn-new { background:#16a34a; border-color:#16a34a; color:#fff; }
.btn-new:hover { background:#15803d; }
/* Advanced filters panel */
.advanced { border: 1px solid #e5e7eb; padding: 12px; border-radius: 10px; background: #ffffff; box-shadow: 0 1px 2px rgba(0,0,0,.02); }
.check { display:flex; align-items:center; gap:6px; }
/* Table */
.table-wrap { border: 1px solid #eef2f7; border-radius: 12px; overflow: auto; max-width: 100%; background: #ffffff; box-shadow: 0 1px 3px rgba(0,0,0,.04); }
.table { min-width: 900px; width: 100%; border-collapse: separate; border-spacing: 0; }
th, td { padding: 12px; border-top: 1px solid #f1f5f9; text-align: left; vertical-align: top; }
thead th { position: sticky; top: 0; background: #ffffff; font-weight: 600; z-index: 1; border-bottom: 1px solid #e5e7eb; }
.table tbody tr:nth-child(even) { background:#fcfcfd; }
.table tbody tr:hover { background:#f8fafc; }
.name-cell { display:flex; align-items:center; gap:8px; }
.name-link { color:#1d4ed8; text-decoration:none; font-weight:600; }
.name-link:hover { text-decoration:underline; }
.status-dot { width:10px; height:10px; border-radius:50%; display:inline-block; border:1px solid #e5e7eb; }
.status-dot[data-status="nouveau"] { background:#94a3b8; }
.status-dot[data-status="soumis"] { background:#10b981; }
.status-dot[data-status="entretien"] { background:#f59e0b; }
.status-dot[data-status="deliberation"] { background:#6366f1; }
.status-dot[data-status="retenu"] { background:#16a34a; }
.status-dot[data-status="rejete"] { background:#ef4444; }
.contact-cell .contact-line { display:flex; align-items:center; gap:6px; line-height: 1.2; }
.contact-cell .contact-line + .contact-line { margin-top: 4px; }
.icon { width:16px; display:inline-flex; align-items:center; justify-content:center; color:#64748b; }
.muted { color:#64748b; }
.truncate { max-width: 280px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.badge-line { margin-top:6px; }
/* Badges */
.badge { display:inline-block; padding:3px 8px; border-radius:999px; font-size:12px; font-weight:600; border:1px solid #e5e7eb; background:#f8fafc; color:#334155; }
.badge.success { background:#ecfdf5; color:#065f46; border-color:#a7f3d0; }
.badge.warning { background:#fff7ed; color:#92400e; border-color:#fed7aa; }
/* States */
.state { padding: 16px; color: #555; text-align:center; }
.state.error { color: #b91c1c }
/* Expertise chips and suggestions */
.expertise-filter { position: relative; min-width: 280px; }
.chips { display:flex; align-items:center; flex-wrap: wrap; gap:6px; min-height:36px; padding:4px 6px; border:1px solid #d1d5db; border-radius:8px; background:#fff; }
.chip { display:inline-flex; align-items:center; gap:6px; background:#eef2ff; color:#3730a3; border:1px solid #c7d2fe; padding:3px 8px; border-radius:999px; font-size:12px; font-weight:600; }
.chip-x { border:none; background:transparent; color:#6b7280; cursor:pointer; font-size:14px; line-height:1; padding:0; }
.chip-x:hover { color:#ef4444; }
.chip-input { flex:1; min-width: 140px; border:none; outline:none; height:26px; font-size:14px; }
.sugg-list { position:absolute; top:100%; left:0; right:0; background:#fff; border:1px solid #e5e7eb; border-radius:8px; margin-top:6px; padding:4px 0; max-height:220px; overflow:auto; box-shadow:0 8px 24px rgba(0,0,0,.08); z-index: 3; }
.sugg-item { padding:8px 10px; cursor:pointer; }
.sugg-item:hover, .sugg-item.active { background:#f3f4f6; }
@media (max-width: 900px){
  .table { min-width: 720px; }
}
</style>
