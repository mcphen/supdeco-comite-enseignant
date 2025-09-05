<template>
  <section class="wrap">
    <Breadcrumb :items="breadcrumbItems" />

    <header class="row">
      <h1>Liste des candidats</h1>
      <div class="filters">
        <input v-model="q" placeholder="Recherche (nom, email, matricule, tel)" @keyup.enter="applyFilters" />
        <select v-model="status" @change="applyFilters">
          <option value="">Tous statuts</option>
          <option value="nouveau">Nouveau</option>
          <option value="soumis">Soumis</option>
          <option value="entretien">Entretien</option>
          <option value="retenu">Retenu</option>
          <option value="rejete">Rejeté</option>
        </select>
        <input v-model="diploma" placeholder="Diplôme" @keyup.enter="applyFilters" />
        <input v-model="domain" placeholder="Domaines (séparés par ,)" @keyup.enter="applyFilters" />
        <button class="btn btn-secondary" @click="toggleAdvanced">Filtres avancés</button>
        <button class="btn btn-primary" @click="applyFilters">Rechercher</button>
        <router-link class="btn" style="margin-left:auto" :to="{ name: 'admin.candidates.create' }">➕ Ajouter un candidat</router-link>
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
            <th scope="col">Email</th>
            <th scope="col">Téléphone</th>
            <th scope="col">Catégorie diplôme</th>
            <th scope="col">Dernier diplôme</th>
            <th scope="col">Fonction actuelle</th>
            <th scope="col">Entreprise / Université</th>
            <th scope="col" style="width:110px">Voir plus</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading">
            <td :colspan="9" class="state">Chargement...</td>
          </tr>
          <tr v-else-if="error">
            <td :colspan="9" class="state error">{{ error }}</td>
          </tr>
          <tr v-else-if="!filtered || filtered.length === 0">
            <td :colspan="9" class="state">Aucun résultat</td>
          </tr>
          <tr v-else v-for="c in (filtered || [])" :key="c.id">
            <td>{{ c.matricule }}</td>
            <td>
              <router-link :to="{ name: 'admin.candidates.detail', params: { id: c.id } }">{{ c.name }}</router-link>
            </td>
            <td>{{ c.email }}</td>
            <td>{{ c.tel || '-' }}</td>
            <td>{{ c.diplome_categorie || '-' }}</td>
            <td>{{ c.diploma || '-' }}</td>
            <td>{{ c.fonction_actuelle || '-' }}</td>
            <td>{{ c.entreprise_universite || '-' }}</td>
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

const breadcrumbItems = [
  { label: 'Dashboard', to: { name: 'admin.dashboard' } },
  { label: 'Candidats' }
]


// Query state
const q = ref('')
const domain = ref('')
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
const error = ref<string | null>(null)

const rawItems = ref<EnseignantCandidatureDTO[]>([])
const candidates = ref<Candidate[]>([])

function deriveStatus(dto: EnseignantCandidatureDTO): Candidate['status'] {
  if (dto.decision_at) return 'deliberation'
  if (dto.interview_at) return 'entretien'
  if (dto.submitted_at) return 'soumis'
  return 'nouveau'
}

function mapDtoToCandidate(dto: EnseignantCandidatureDTO): Candidate {
  const name = `${dto.prenom ?? ''} ${dto.nom ?? ''}`.trim() || dto.matricule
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
    status: deriveStatus(dto)
  }
}

function buildParams(){
  return {
    q: q.value || undefined,
    decision_status: status.value || undefined,
    dernier_diplome: diploma.value || undefined,
    domaines_expertise: domain.value || undefined,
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
.wrap { display: grid; gap: 16px; background: #ffffff; padding: 12px; }
.row { display:flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; }
.filters { display:flex; gap: 8px; flex-wrap: wrap; align-items: center; }
/* Harmonize input/select styles between basic and advanced filters */
.filters input, .filters select, .advanced input, .advanced select { padding: 8px; border: 1px solid #ccc; border-radius: 6px; }
/* Advanced filters panel with white background */
.advanced { border: 1px solid #e5e7eb; padding: 10px; border-radius: 8px; background: #ffffff; }
.check { display:flex; align-items:center; gap:6px; }
.table-wrap { border: 1px solid #eee; border-radius: 8px; overflow: auto; max-width: 100%; background: #ffffff; }
.table { min-width: 900px; width: 100%; border-collapse: collapse; }
th, td { padding: 10px; border-top: 1px solid #f0f0f0; text-align: left; }
/* Keep table header white to align with all-white background */
thead th { position: sticky; top: 0; background: #ffffff; font-weight: 600; z-index: 1; }
.state { padding: 12px; color: #555; }
.state.error { color: #b91c1c }
@media (max-width: 900px){
  .table { min-width: 720px; }
}
</style>
