<template>
  <section class="wrap">
    <Breadcrumb :items="breadcrumbItems" />

    <header class="row">
      <h1>Liste finale des candidats retenus</h1>
      <div class="filters">
        <input v-model="q" placeholder="Recherche (nom, email, matricule, tel)" @keyup.enter="applyFilters" />
        <button class="btn btn-primary" @click="applyFilters">Rechercher</button>
      </div>
    </header>

    <div class="table-wrap">
      <table class="table" aria-label="Liste des candidats retenus">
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
          <tr v-else-if="!items || items.length === 0">
            <td :colspan="9" class="state">Aucun résultat</td>
          </tr>
          <tr v-else v-for="c in items" :key="c.id">
            <td>{{ c.matricule }}</td>
            <td>
              <router-link :to="{ name: 'admin.candidates.detail', params: { id: c.id } }">{{ c.name || (c.prenom + ' ' + c.nom) }}</router-link>
            </td>
            <td>{{ c.email }}</td>
            <td>{{ c.tel || '-' }}</td>
            <td>{{ c.diplome_categorie || '-' }}</td>
            <td>{{ c.dernier_diplome || '-' }}</td>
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
import { onMounted, ref } from 'vue'
import type { PaginationMeta, PaginatedResponse } from '@/interfaces/pagination'
import Pagination from '@/components/Body/Pagination.vue'
import Breadcrumb from '@/components/Navigation/Breadcrumb.vue'
import http from '@/api/http'

const breadcrumbItems = [
  { label: 'Dashboard', to: { name: 'admin.dashboard' } },
  { label: 'Liste finale' }
]

const q = ref('')
const page = ref(1)
const perPage = ref(20)
const meta = ref<PaginationMeta | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)

interface RetainedItem {
  id: number
  matricule: string
  nom?: string
  prenom?: string
  name?: string
  email?: string
  tel?: string | null
  diplome_categorie?: string | null
  dernier_diplome?: string | null
  fonction_actuelle?: string | null
  entreprise_universite?: string | null
}

const items = ref<RetainedItem[]>([])

function buildParams(){
  return {
    q: q.value || undefined,
    page: page.value,
    per_page: perPage.value,
  }
}

async function fetchRetained(){
  loading.value = true
  error.value = null
  try {
    const { data } = await http.get<PaginatedResponse<RetainedItem>>('/comite-enseignants/retenus', { params: buildParams() })
    items.value = (data.data || []).map((it: any) => ({
      ...it,
      name: it.name || `${it.prenom ?? ''} ${it.nom ?? ''}`.trim()
    }))
    meta.value = data.meta
  } catch (e: any) {
    error.value = e?.response?.data?.message || e?.message || 'Erreur lors du chargement'
  } finally {
    loading.value = false
  }
}

function applyFilters(){
  page.value = 1
  fetchRetained()
}

function onPageChanged(newPage: number){
  if (newPage !== page.value) {
    page.value = newPage
    fetchRetained()
  }
}

onMounted(fetchRetained)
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
@media (max-width: 900px){
  .table { min-width: 720px; }
}
</style>
