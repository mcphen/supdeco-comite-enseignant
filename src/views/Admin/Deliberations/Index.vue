<template>
  <section class="wrap">
    <Breadcrumb :items="breadcrumbItems" />

    <header class="row">
      <h1>Espace de délibération</h1>
      <div class="filters">
        <input v-model="q" placeholder="Recherche (observations, motif, ID entretien)" @keyup.enter="applyFilters" />
        <select v-model="statusValidation" @change="applyFilters">
          <option value="">Validation (tous)</option>
          <option :value="1">Validé</option>
          <option :value="0">Non validé</option>
        </select>
        <button class="btn btn-secondary" @click="applyFilters">Rechercher</button>
        <router-link class="btn btn-primary" :to="{ name: 'admin.deliberations.create' }">+ Nouvelle fiche de notation</router-link>
      </div>
    </header>

    <div class="table-wrap">
      <table class="table" aria-label="Fiches de notation (enseignants)">
        <thead>
          <tr>
            <th scope="col">#</th>
            <th scope="col">Entretien ID</th>
            <th scope="col">Nom et prénom</th>
            <th scope="col">Date entretien</th>
            <th scope="col">Total notes</th>
            <th scope="col">Validation</th>
            <th scope="col">Statut délibération</th>
            <th scope="col">Observations</th>
            <th scope="col" style="width:110px">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading">
            <td :colspan="9" class="state">Chargement...</td>
          </tr>
          <tr v-else-if="error">
            <td :colspan="9" class="state error">{{ error }}</td>
          </tr>
          <tr v-else-if="!items || items.length === 0">
            <td :colspan="9" class="state">Aucun résultat</td>
          </tr>
          <tr v-else v-for="it in items" :key="it.id">
            <td>{{ it.id }}</td>
            <td>{{ it.ens_entr_id }}</td>
            <td>{{ fullName(it) }}</td>
            <td>{{ formatDate(it.date_entretien) }}</td>
            <td>{{ it.notes ?? 0 }}</td>
            <td>
              <span v-if="it.status_validation === 1" class="tag success">Validé</span>
              <span v-else class="tag">Non validé</span>
            </td>
            <td>{{ it.statut_deliberation ?? '-' }}</td>
            <td class="obs">{{ it.observations || '-' }}</td>
            <td>
              <router-link class="btn btn-secondary" :to="{ name: 'admin.deliberations.show', params: { id: it.id } }">Voir</router-link>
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
import { ref, onMounted } from 'vue'
import Pagination from '@/components/Body/Pagination.vue'
import Breadcrumb from '@/components/Navigation/Breadcrumb.vue'
import type { PaginationMeta } from '@/interfaces/pagination'
import { deliberationService } from '@/services/deliberationService'

const breadcrumbItems = [
  { label: 'Dashboard', to: { name: 'admin.dashboard' } },
  { label: 'Délibérations' }
]

interface NotationDTO {
  id: number
  ens_entr_id: number
  date_entretien: string | null
  observations?: string | null
  notes?: number | null
  status_validation?: number | null
  date_deliberation?: string | null
  motifs?: string | null
  statut_deliberation?: number | string | null
  interview?: { candidature?: { nom?: string | null; prenom?: string | null } | null } | null
}

const q = ref('')
const statusValidation = ref<string | number | ''>('')
const page = ref(1)
const perPage = ref(20)
const meta = ref<PaginationMeta | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)
const items = ref<NotationDTO[]>([])

function buildParams(){
  return {
    q: q.value || undefined,
    status_validation: statusValidation.value === '' ? undefined : statusValidation.value,
    page: page.value,
    per_page: perPage.value,
    sort: 'id',
    dir: 'desc' as const
  }
}

async function fetchItems(){
  loading.value = true
  error.value = null
  try{
    const res = await deliberationService.list(buildParams()) as any
    items.value = res.data
    meta.value = res.meta
  }catch(e:any){
    error.value = e?.response?.data?.message || e?.message || 'Erreur lors du chargement'
  }finally{
    loading.value = false
  }
}

function applyFilters(){
  page.value = 1
  fetchItems()
}

function onPageChanged(newPage: number){
  if(newPage !== page.value){ page.value = newPage; fetchItems() }
}

function formatDate(d: string | null){
  if(!d) return '-'
  const m = /^([0-9]{4})-([0-9]{2})-([0-9]{2})/.exec(d)
  if(m){
    const [, y, mo, da] = m
    return `${da}/${mo}/${y}`
  }
  const dt = new Date(d)
  return isNaN(dt.getTime()) ? String(d) : dt.toLocaleDateString('fr-FR')
}

function fullName(it: NotationDTO){
  const prenom = it.interview?.candidature?.prenom?.trim() || ''
  const nom = it.interview?.candidature?.nom?.trim() || ''
  const name = `${prenom} ${nom}`.trim()
  return name || '-'
}

onMounted(fetchItems)
</script>
<style scoped>
.wrap { display: grid; gap: 16px; background: #ffffff; padding: 12px; }
.row { display:flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; }
.filters { display:flex; gap: 8px; flex-wrap: wrap; align-items: center; }
.filters input, .filters select { padding: 8px; border: 1px solid #ccc; border-radius: 6px; }
.table-wrap { border: 1px solid #eee; border-radius: 8px; overflow: auto; max-width: 100%; background: #ffffff; }
.table { min-width: 900px; width: 100%; border-collapse: collapse; }
th, td { padding: 10px; border-top: 1px solid #f0f0f0; text-align: left; }
thead th { position: sticky; top: 0; background: #ffffff; font-weight: 600; z-index: 1; }
.state { padding: 12px; color: #555; }
.state.error { color: #b91c1c }
.tag { display:inline-block; padding:2px 8px; border-radius:999px; border:1px solid #ddd; font-size:12px; }
.tag.success { border-color:#16a34a; color:#166534 }
.obs { max-width: 420px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.btn { padding:8px 12px; border:1px solid #ddd; border-radius:6px; text-decoration:none; }
.btn-primary { background:#2563eb; color:#fff; border-color:#1d4ed8; }
.btn-secondary { background:#f3f4f6; color:#111827; }
@media (max-width: 900px){ .table { min-width: 720px; } }
</style>
