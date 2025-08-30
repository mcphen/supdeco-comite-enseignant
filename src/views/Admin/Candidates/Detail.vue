<template>
  <section class="wrap">
    <Breadcrumb :items="breadcrumbItems" />

    <header class="row">
      <div class="row" style="gap:8px; align-items: baseline;">
        <h1>Détail candidature</h1>
        <span v-if="cand" :class="['badge-status', status ? `s-${status}` : '']">{{ status ? statusLabel(status) : '' }}</span>
      </div>
      <div class="row" style="gap:8px;">
        <button class="btn btn-success" @click="openInterviewModal" v-if="cand && !cand.interview_at">Convoquer en entretien</button>
        <router-link class="btn btn-primary" :to="{ name: 'admin.candidates' }">Retour à la liste</router-link>
      </div>
    </header>

    <div v-if="loading" class="state">Chargement...</div>
    <div v-else-if="error" class="state error">{{ error }}</div>

    <div v-else>
      <!-- Nav Tabs -->
      <ul class="nav-tabs" role="tablist">
        <li role="presentation">
          <button :class="['tab', { active: activeTab === 'infos' }]" role="tab" :aria-selected="activeTab === 'infos'" @click="activeTab = 'infos'">Informations</button>
        </li>
        <li role="presentation">
          <button :class="['tab', { active: activeTab === 'parcours' }]" role="tab" :aria-selected="activeTab === 'parcours'" @click="activeTab = 'parcours'">Parcours</button>
        </li>
        <li role="presentation">
          <button :class="['tab', { active: activeTab === 'statuts' }]" role="tab" :aria-selected="activeTab === 'statuts'" @click="activeTab = 'statuts'">Statuts</button>
        </li>
        <li role="presentation">
          <button :class="['tab', { active: activeTab === 'documents' }]" role="tab" :aria-selected="activeTab === 'documents'" @click="activeTab = 'documents'">Documents</button>
        </li>
      </ul>

      <!-- Tabs Content -->
      <div class="tab-panel" role="tabpanel" v-show="activeTab === 'infos'">
        <div class="card">
          <h2>Informations personnelles</h2>
          <div class="grid">
            <div><label>Matricule</label><div>{{ cand?.matricule }}</div></div>
            <div><label>Nom</label><div>{{ cand?.nom }}</div></div>
            <div><label>Prénom</label><div>{{ cand?.prenom }}</div></div>
            <div><label>Email</label><div>{{ cand?.email }}</div></div>
            <div><label>Téléphone</label><div>{{ cand?.tel || cand?.telephone || '-' }}</div></div>
            <div><label>Date de naissance</label><div>{{ formatDateFr(cand?.date_naissance) }}</div></div>
            <div><label>Lieu de naissance</label><div>{{ cand?.lieu_naissance || '-' }}</div></div>
            <div><label>Genre</label><div>{{ cand?.genre || '-' }}</div></div>
            <div><label>Nationalité</label><div>{{ cand?.nationalite || '-' }}</div></div>
          </div>
        </div>
      </div>

      <div class="tab-panel" role="tabpanel" v-show="activeTab === 'parcours'">
        <div class="card">
          <h2>Parcours et expérience</h2>
          <div class="grid">
            <div><label>Fonction actuelle</label><div>{{ cand?.fonction_actuelle || '-' }}</div></div>
            <div><label>Entreprise / Université</label><div>{{ cand?.entreprise_universite || '-' }}</div></div>
            <div><label>Dernier diplôme</label><div>{{ cand?.dernier_diplome || '-' }}</div></div>
            <div><label>Catégorie de diplôme</label><div>{{ cand?.diplome_categorie || '-' }}</div></div>
            <div><label>Exp. pédagogie (années)</label><div>{{ cand?.nb_experience_pedagogie ?? '-' }}</div></div>
            <div><label>Exp. professionnelle (années)</label><div>{{ cand?.nb_annee_experience_pro ?? '-' }}</div></div>
            <div class="full"><label>Domaines d'expertise</label><div>
              <span v-if="!cand?.domaines_expertise || cand?.domaines_expertise.length === 0">-</span>
              <span v-else class="chips">
                <span class="chip" v-for="d in cand!.domaines_expertise" :key="d">{{ d }}</span>
              </span>
            </div></div>
            <div class="full"><label>Autres</label><div>{{ cand?.autres || '-' }}</div></div>
          </div>
        </div>
      </div>

      <div class="tab-panel" role="tabpanel" v-show="activeTab === 'statuts'">
        <div class="card">
          <h2>Statuts</h2>
          <div class="grid">
            <div><label>Soumis</label><div>{{ cand?.is_submitted ? 'Oui' : 'Non' }}</div></div>
            <div><label>Date soumission</label><div>{{ formatDateFr(cand?.submitted_at) }}</div></div>
            <div><label>Date entretien</label><div>{{ formatDateFr(cand?.interview_at) }}</div></div>
            <div><label>Décision</label><div>{{ cand?.decision_status || '-' }}</div></div>
            <div><label>Date décision</label><div>{{ formatDateFr(cand?.decision_at) }}</div></div>
          </div>
        </div>
      </div>

      <div class="tab-panel" role="tabpanel" v-show="activeTab === 'documents'">
        <div class="card">
          <h2>Documents</h2>
          <div v-if="docsLoading" class="state">Chargement des documents...</div>
          <div v-else-if="docsError" class="state error">{{ docsError }}</div>
          <div v-else>
            <table class="table">
              <thead>
                <tr>
                  <th>Configuration</th>
                  <th>Nom du fichier</th>
                  <th>Téléchargement</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="!docs || Object.keys(docs.docs || {}).length === 0">
                  <td colspan="3" class="state">Aucun document</td>
                </tr>
                <tr v-else v-for="(item, key) in docs.docs" :key="key">
                  <td>#{{ item.document_configuration_id }}</td>
                  <td>{{ item.file_name }}</td>
                  <td><a class="btn btn-secondary" :href="item.file_url" target="_blank" rel="noopener">Ouvrir</a></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Entretien -->
    <div v-if="showInterviewModal" class="modal-backdrop" @click.self="closeInterviewModal">
      <div class="modal">
        <h3>Convoquer en entretien</h3>

        <div v-if="submitError" class="state error" style="margin-bottom:8px;">{{ submitError }}</div>

        <form @submit.prevent="submitInterview">
          <div class="form-grid">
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
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { candidateService } from '@/services/candidateService'
import type { EnseignantCandidatureDTO, EnseignantDocsStatus } from '@/interfaces/enseignant'
import type { Candidate } from '@/interfaces/committee'
import Breadcrumb from '@/components/Navigation/Breadcrumb.vue'

type InterviewType = 'en_ligne' | 'presentiel'

const breadcrumbItems = [
  { label: 'Dashboard', to: { name: 'admin.dashboard' } },
  { label: 'Candidats', to: { name: 'admin.candidates' } },
  { label: 'Détail' }
]

const route = useRoute()
const id = Number(route.params.id)

const loading = ref(false)
const error = ref<string | null>(null)
const cand = ref<EnseignantCandidatureDTO | null>(null)

const docsLoading = ref(false)
const docsError = ref<string | null>(null)
const docs = ref<EnseignantDocsStatus | null>(null)

// Tabs state
const activeTab = ref<'infos' | 'parcours' | 'statuts' | 'documents'>('infos')

// Interview modal state
const showInterviewModal = ref(false)
const campuses = ref<Array<{ id: number; campus: string; ville?: string }>>([])
const submitting = ref(false)
const submitError = ref<string | null>(null)
const form = ref<{ date_entretien: string; heure_debut: string; heure_fin: string; type: InterviewType; campus_id?: number | null; lien_reunion?: string | null }>({
  date_entretien: '',
  heure_debut: '',
  heure_fin: '',
  type: 'presentiel',
  campus_id: undefined,
  lien_reunion: ''
})

function openInterviewModal() {
  submitError.value = null
  // default today and now+1h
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
  // load campuses once
  if (campuses.value.length === 0) {
    candidateService.listCampuses().then(res => campuses.value = res).catch(() => {})
  }
}

function closeInterviewModal() {
  showInterviewModal.value = false
}

function onTypeChange() {
  submitError.value = null
  if (form.value.type === 'presentiel') {
    form.value.lien_reunion = ''
  } else {
    form.value.campus_id = undefined
  }
}

async function submitInterview() {
  if (!cand.value) return
  submitError.value = null
  // simple validation for campus when presentiel
  if (form.value.type === 'presentiel' && !form.value.campus_id) {
    submitError.value = 'Veuillez sélectionner un campus pour un entretien en présentiel.'
    return
  }
  submitting.value = true
  try {
    await candidateService.createInterview(id, {
      date_entretien: form.value.date_entretien,
      heure_debut: form.value.heure_debut,
      heure_fin: form.value.heure_fin,
      type: form.value.type,
      campus_id: form.value.type === 'presentiel' ? (form.value.campus_id ?? null) : null,
      lien_reunion: form.value.type === 'en_ligne' ? (form.value.lien_reunion || null) : null
    })
    // refresh details to reflect interview_at
    await fetchDetail()
    showInterviewModal.value = false
  } catch (e: any) {
    submitError.value = e?.response?.data?.message || e?.message || 'Erreur lors de la création de l\'entretien'
  } finally {
    submitting.value = false
  }
}

async function fetchDetail() {
  loading.value = true
  error.value = null
  try {
    cand.value = await candidateService.get(id)
  } catch (e: any) {
    error.value = e?.response?.data?.message || e?.message || 'Erreur lors du chargement du détail'
  } finally {
    loading.value = false
  }
}

async function fetchDocs() {
  docsLoading.value = true
  docsError.value = null
  try {
    docs.value = await candidateService.docsStatus(id)
  } catch (e: any) {
    docsError.value = e?.response?.data?.message || e?.message || 'Erreur lors du chargement des documents'
  } finally {
    docsLoading.value = false
  }
}

function formatDateFr(value?: string | null) {
  if (!value) return '-'
  const s = String(value)
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (m) return `${m[3]}/${m[2]}/${m[1]}`
  const d = new Date(s)
  if (isNaN(d.getTime())) return s
  const dd = String(d.getDate()).padStart(2, '0')
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const yyyy = d.getFullYear()
  return `${dd}/${mm}/${yyyy}`
}

// Status helpers (align with Index.vue)
function deriveStatus(dto: EnseignantCandidatureDTO): Candidate['status'] {
  if (dto.decision_at) return 'deliberation'
  if (dto.interview_at) return 'entretien'
  if (dto.submitted_at) return 'soumis'
  return 'nouveau'
}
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
const status = computed<Candidate['status'] | null>(() => cand.value ? deriveStatus(cand.value) : null)

onMounted(() => {
  fetchDetail()
  fetchDocs()
})
</script>

<style scoped>
.wrap { display: grid; gap: 16px; background: #ffffff; padding: 12px; }
.row { display:flex; align-items:center; justify-content: space-between; flex-wrap: wrap; gap: 12px; }
.card { border: 1px solid #e5e7eb; border-radius: 8px; padding: 12px; background: #fff; }
.grid { display: grid; grid-template-columns: repeat(2, minmax(240px, 1fr)); gap: 10px 16px; }
.grid .full { grid-column: 1 / -1; }
label { display:block; font-size: 12px; color:#6b7280; margin-bottom: 2px; }
.chips { display:flex; flex-wrap: wrap; gap: 6px; }
.chip { background:#f3f4f6; border:1px solid #e5e7eb; padding: 2px 6px; border-radius: 999px; font-size: 12px; }
.table { width: 100%; border-collapse: collapse; }
th, td { padding: 8px; border-top: 1px solid #f0f0f0; text-align: left; }
.state { padding: 10px; color: #555; }
.state.error { color: #b91c1c; }

/* Nav Tabs */
.nav-tabs { display: flex; gap: 8px; padding: 0; margin: 0 0 4px 0; border-bottom: 1px solid #e5e7eb; list-style: none; overflow-x: auto; }
.tab { appearance: none; background: transparent; border: none; padding: 8px 12px; cursor: pointer; border-bottom: 2px solid transparent; color: #6b7280; font-weight: 500; }
.tab:hover { color: #111827; }
.tab.active { color: #111827; border-bottom-color: #111827; }
.tab-panel { padding-top: 8px; }

/* Simple modal */
.modal-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.4); display: flex; align-items: center; justify-content: center; z-index: 50; }
.modal { background: #fff; width: min(620px, 96vw); border-radius: 8px; padding: 14px; box-shadow: 0 10px 30px rgba(0,0,0,.2); }
.form-grid { display: grid; grid-template-columns: repeat(2, minmax(220px, 1fr)); gap: 10px 16px; margin-top: 8px; }
.form-grid > div { display: flex; flex-direction: column; }
.form-grid label { font-size: 12px; color: #6b7280; margin-bottom: 4px; }
.form-grid input, .form-grid select { padding: 8px; border: 1px solid #e5e7eb; border-radius: 6px; }

/* Buttons (rely on existing classes if present) */
.btn { padding: 8px 12px; border-radius: 6px; border: 1px solid transparent; cursor: pointer; }
.btn-primary { background: #2563eb; color: white; }
.btn-secondary { background: #e5e7eb; color: #111827; }
.btn-success { background: #16a34a; color: white; }

/* Status badge */
.badge-status { display: inline-block; margin-left: 8px; padding: 2px 8px; border-radius: 999px; font-size: 12px; line-height: 1.4; border: 1px solid #e5e7eb; background: #f3f4f6; color: #111827; }
.badge-status.s-nouveau { background: #f3f4f6; color: #111827; }
.badge-status.s-soumis { background: #dbeafe; color: #1e40af; border-color: #bfdbfe; }
.badge-status.s-entretien { background: #ffedd5; color: #9a3412; border-color: #fed7aa; }
.badge-status.s-deliberation { background: #ede9fe; color: #5b21b6; border-color: #ddd6fe; }
.badge-status.s-retenu { background: #dcfce7; color: #166534; border-color: #bbf7d0; }
.badge-status.s-rejete { background: #fee2e2; color: #991b1b; border-color: #fecaca; }
</style>
