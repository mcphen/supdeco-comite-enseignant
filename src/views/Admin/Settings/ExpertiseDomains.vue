<template>
  <section class="wrap">
    <Breadcrumb :items="breadcrumbItems" />

    <header class="row">
      <h1>Domaines d'expertise</h1>
      <div class="filters">
        <input v-model="newDomain" :disabled="adding || loading || importing" placeholder="Ajouter un domaine" @keyup.enter="add" />
        <button class="btn btn-primary" @click="add" :disabled="adding || !newDomain.trim()">{{ adding ? 'Ajout…' : 'Ajouter' }}</button>
        <input ref="fileInput" type="file" accept=".xlsx,.xls,.csv" @change="onFileChange" style="display:none" />
        <button class="btn" @click="triggerFile" :disabled="loading || importing">{{ importing ? 'Import…' : 'Importer un fichier' }}</button>
      </div>
    </header>

    <div class="table-wrap">
      <table class="table" aria-label="Domaines d'expertise">
        <thead>
          <tr>
            <th scope="col">Libellé</th>
            <th scope="col">Créé le</th>
            <th scope="col" style="width:140px">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading">
            <td :colspan="3" class="state">Chargement...</td>
          </tr>
          <tr v-else-if="error">
            <td :colspan="3" class="state error">{{ error }}</td>
          </tr>
          <tr v-else-if="!domains.length">
            <td :colspan="3" class="state">Aucun domaine pour le moment.</td>
          </tr>
          <tr v-else v-for="d in domains" :key="d.id">
            <td>{{ d.libelle }}</td>
            <td>{{ d.created_at ? new Date(d.created_at).toLocaleDateString() : '-' }}</td>
            <td>
              <button class="btn btn-danger" @click="remove(d.id)" :disabled="deleting.has(d.id)">
                {{ deleting.has(d.id) ? 'Suppression…' : 'Supprimer' }}
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="pagination" v-if="lastPage > 1">
      <button class="btn" :disabled="page <= 1 || loading" @click="goPrev">Précédent</button>
      <span class="page-info">Page {{ page }} / {{ lastPage }} • {{ total }} éléments</span>
      <button class="btn" :disabled="page >= lastPage || loading" @click="goNext">Suivant</button>
    </div>

    <p class="hint">(Connecté à l'API)</p>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import Breadcrumb from '@/components/Navigation/Breadcrumb.vue'
import { expertiseDomainsApi, type ExpertiseDomain } from '@/api/expertiseDomains'

const breadcrumbItems = [
  { label: 'Dashboard', to: { name: 'admin.dashboard' } },
  { label: 'Paramètres', to: { name: 'admin.settings.domains' } },
  { label: "Domaines d'expertise" }
]

const newDomain = ref('')
const domains = ref<ExpertiseDomain[]>([])
const loading = ref(false)
const adding = ref(false)
const error = ref<string | null>(null)
const deleting = ref(new Set<number>())
const importing = ref(false)
const fileInput = ref<HTMLInputElement | null>(null)

// Pagination state
const page = ref(1)
const perPage = ref(10)
const lastPage = ref(1)
const total = ref(0)

function triggerFile() {
  fileInput.value?.click()
}

async function onFileChange(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  importing.value = true
  error.value = null
  try {
    await expertiseDomainsApi.import(file)
    await load()
  } catch (e: any) {
    error.value = e?.response?.data?.message || e?.message || "Échec de l'import."
  } finally {
    importing.value = false
    if (fileInput.value) fileInput.value.value = ''
  }
}

async function load() {
  loading.value = true
  error.value = null
  try {
    const resp = await expertiseDomainsApi.listPaginated({ page: page.value, per_page: perPage.value })
    domains.value = resp.data
    page.value = resp.current_page
    lastPage.value = resp.last_page
    perPage.value = resp.per_page
    total.value = resp.total
  } catch (e: any) {
    error.value = e?.response?.data?.message || e?.message || 'Impossible de charger les domaines.'
  } finally {
    loading.value = false
  }
}

async function add() {
  const libelle = newDomain.value.trim()
  if (!libelle) return
  adding.value = true
  error.value = null
  try {
    await expertiseDomainsApi.create(libelle)
    newDomain.value = ''
    // Reload first page to show newest alphabetically (or keep current page)
    await load()
  } catch (e: any) {
    error.value = e?.response?.data?.message || e?.message || "Échec de l'ajout."
  } finally {
    adding.value = false
  }
}

async function remove(id: number) {
  deleting.value.add(id)
  error.value = null
  try {
    await expertiseDomainsApi.remove(id)
    // If we removed the last item on the page and not on the first page, go to previous page
    if (domains.value.length === 1 && page.value > 1) {
      page.value -= 1
    }
    await load()
  } catch (e: any) {
    error.value = e?.response?.data?.message || e?.message || 'Échec de la suppression.'
  } finally {
    deleting.value.delete(id)
  }
}

function goPrev() {
  if (page.value > 1) {
    page.value -= 1
    load()
  }
}

function goNext() {
  if (page.value < lastPage.value) {
    page.value += 1
    load()
  }
}

onMounted(load)
</script>

<style scoped>
.wrap { display: grid; gap: 16px; background: #ffffff; padding: 12px; }
.row { display:flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; }
.filters { display:flex; gap: 8px; flex-wrap: wrap; align-items: center; }
.filters input { padding: 8px; border: 1px solid #ccc; border-radius: 6px; }
.table-wrap { border: 1px solid #eee; border-radius: 8px; overflow: auto; max-width: 100%; background: #ffffff; }
.table { min-width: 600px; width: 100%; border-collapse: collapse; }
th, td { padding: 10px; border-top: 1px solid #f0f0f0; text-align: left; }
thead th { position: sticky; top: 0; background: #ffffff; font-weight: 600; z-index: 1; }
.state { padding: 12px; color: #555; }
.state.error { color: #b91c1c }
.btn { padding: 6px 10px; border-radius: 6px; border: 1px solid #ccc; background: #f9fafb; cursor: pointer; }
.btn-primary { background: #2563eb; color:#fff; border-color: #2563eb; }
.btn-danger { background: #ef4444; color:#fff; border-color: #ef4444; }
.hint { color:#666; font-size:12px }
.pagination { display:flex; align-items:center; gap: 8px; justify-content:flex-end; }
.page-info { color:#555; }
</style>
