<template>
  <section class="wrap">
    <Breadcrumb :items="breadcrumbItems" />

    <header class="row">
      <h1>Membres du comité</h1>
      <div class="filters">
        <input v-model="q" placeholder="Recherche (nom, email)" @keyup.enter="applyFilters" />
        <select v-model="plateforme" @change="applyFilters">
          <option value="">Toutes plateformes</option>
          <option value="comite-enseignant">Comité enseignant</option>
          <option value="academique">Académique</option>
        </select>
        <select v-model="statut" @change="applyFilters">
          <option value="">Tous statuts</option>
          <option value="true">Actif</option>
          <option value="false">Désactivé</option>
        </select>
        <button class="btn btn-primary" @click="applyFilters">Rechercher</button>
        <button class="btn btn-success" @click="openModalForCreate">Ajouter un membre</button>
      </div>
    </header>

    <div class="table-wrap">
      <table class="table" aria-label="Membres du comité">
        <thead>
          <tr>
            <th scope="col">Personnel</th>
            <th scope="col">Email</th>
            <th scope="col">Fonction</th>
            <th scope="col">Équipe</th>
            <th scope="col">Campus</th>
            <th scope="col">Plateforme</th>
            <th scope="col">Statut</th>
            <th scope="col" style="width:180px">Actions</th>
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
            <td :colspan="8" class="state">Aucun résultat</td>
          </tr>
          <tr v-else v-for="item in filtered" :key="item.id">
            <td>{{ fullName(item) }}</td>
            <td>{{ item.personnel?.user?.email || '-' }}</td>
            <td>{{ item.personnel?.fonction || '-' }}</td>
            <td>{{ item.personnel?.equipe?.libelle || '-' }}</td>
            <td>{{ campusLabel(item) }}</td>
            <td>{{ item.plateforme }}</td>
            <td>
              <span :class="item.statut ? 'badge badge-success' : 'badge badge-secondary'">{{ item.statut ? 'Actif' : 'Désactivé' }}</span>
            </td>
            <td class="actions">
              <button class="btn btn-secondary" @click="openModalForEdit(item)">Éditer</button>
              <button v-if="item.statut" class="btn btn-danger" @click="deactivate(item)" :disabled="busyId === item.id">Désactiver</button>
              <button v-else class="btn btn-success" @click="activate(item)" :disabled="busyId === item.id">Activer</button>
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

    <!-- Modal: create/edit member -->
    <div v-if="showModal" class="modal-backdrop" @click.self="closeModal">
      <div class="modal">
        <h3>{{ editing ? 'Modifier le membre' : 'Ajouter un membre' }}</h3>
        <form @submit.prevent="save">
          <div class="form-grid">
            <label>
              Personnel
              <Multiselect
                :key="multiselectKey"
                v-model="form.personnel_id"
                :options="personnelOptions"
                valueProp="personnel_id"
                label="label"
                trackBy="personnel_id"
                :searchable="true"
                :clearable="false"
                placeholder="Sélectionner un personnel"
                :disabled="editing"
              />
              <small>Sélectionnez un personnel</small>
            </label>
            <label>
              Plateforme
              <select v-model="form.plateforme" required>
                <option value="">-- choisir --</option>
                <option value="comite-enseignant">Comité enseignant</option>
                <option value="academique">Académique</option>
              </select>
            </label>
            <label class="check">
              <input type="checkbox" v-model="form.statut" /> Actif
            </label>
          </div>
          <div class="row" style="justify-content: flex-end; gap: 8px; margin-top: 12px;">
            <button type="button" class="btn btn-secondary" @click="closeModal">Annuler</button>
            <button type="submit" class="btn btn-primary" :disabled="saving">{{ saving ? 'Enregistrement...' : 'Enregistrer' }}</button>
          </div>
        </form>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import Breadcrumb from '@/components/Navigation/Breadcrumb.vue'
import Pagination from '@/components/Body/Pagination.vue'
import type { PaginationMeta } from '@/interfaces/pagination'
import { personnelPlateformeService, type PersonnelPlateformeDTO, type PlateformeType } from '@/services/personnelPlateformeService'
import { deliberationService, type JuryMember } from '@/services/deliberationService'

const breadcrumbItems = [
  { label: 'Dashboard', to: { name: 'admin.dashboard' } },
  { label: 'Paramètres' },
  { label: 'Membres du comité' }
]

// Filters and query state
const q = ref('')
const plateforme = ref('')
const statut = ref('')
const page = ref(1)
const perPage = ref(20)

// Data state
const loading = ref(false)
const error = ref<string | null>(null)
const meta = ref<PaginationMeta | null>(null)
const items = ref<PersonnelPlateformeDTO[]>([])

// Modal state
const showModal = ref(false)
const editing = ref(false)
const saving = ref(false)
const busyId = ref<number | null>(null)
const currentId = ref<number | null>(null)
const form = ref<{ personnel_id: number | null; plateforme: '' | PlateformeType; statut: boolean }>({ personnel_id: null, plateforme: '', statut: true })

// Options for personnel selector
const personnelOptions = ref<Array<JuryMember & { label: string }>>([])
const multiselectKey = ref(0)

function campusLabel(it: PersonnelPlateformeDTO){
  const campus = it.personnel?.campus
  if (!campus) return '-'
  return campus.ville ? `${campus.campus ?? ''} (${campus.ville})` : (campus.campus ?? '-')
}
function fullName(it: PersonnelPlateformeDTO){
  const p = it.personnel
  if (!p) return `#${it.personnel_id}`
  const name = `${p.prenom ?? ''} ${p.nom ?? ''}`.trim()
  return name || `#${it.personnel_id}`
}

function buildParams(){
  return {
    plateforme: plateforme.value || undefined,
    statut: statut.value || undefined,
    page: page.value,
    per_page: perPage.value
  }
}

async function fetchItems(){
  loading.value = true
  error.value = null
  try {
    const res = await personnelPlateformeService.list(buildParams())
    items.value = res.data
    meta.value = res.meta
  } catch (e: any) {
    error.value = e?.response?.data?.message || e?.message || 'Erreur lors du chargement'
  } finally {
    loading.value = false
  }
}

function applyFilters(){
  page.value = 1
  fetchItems()
}

function onPageChanged(newPage: number){
  if (newPage !== page.value){
    page.value = newPage
    fetchItems()
  }
}

const filtered = computed(() => {
  const qv = (q.value || '').toLowerCase().trim()
  if (!qv) return items.value
  return (items.value || []).filter(it => {
    const name = fullName(it).toLowerCase()
    const email = (it.personnel?.user?.email || '').toLowerCase()
    return name.includes(qv) || email.includes(qv)
  })
})

function openModalForCreate(){
  editing.value = false
  currentId.value = null
  form.value = { personnel_id: null, plateforme: '', statut: true }
  showModal.value = true
  // Ensure a fresh search index when opening
  multiselectKey.value++
}
function openModalForEdit(it: PersonnelPlateformeDTO){
  editing.value = true
  currentId.value = it.id
  form.value = { personnel_id: it.personnel_id, plateforme: it.plateforme, statut: it.statut }
  showModal.value = true
}
function closeModal(){
  showModal.value = false
}

async function loadPersonnelOptions(){
  try {
    const res = await deliberationService.listJury()
    personnelOptions.value = res.map(m => ({ ...m, label: m.nom }))
  } catch (e) {
    personnelOptions.value = []
  } finally {
    // Force refresh of the component to rebuild internal search index after async load
    multiselectKey.value++
  }
}

async function save(){
  if (!form.value.personnel_id || !form.value.plateforme) return
  saving.value = true
  try {
    if (editing.value && currentId.value){
      await personnelPlateformeService.update(currentId.value, { plateforme: form.value.plateforme, statut: form.value.statut })
    } else {
      await personnelPlateformeService.create({ personnel_id: form.value.personnel_id, plateforme: form.value.plateforme, statut: form.value.statut })
    }
    showModal.value = false
    fetchItems()
  } catch (e: any) {
    alert(e?.response?.data?.message || e?.message || 'Erreur lors de l\'enregistrement')
  } finally {
    saving.value = false
  }
}

async function deactivate(it: PersonnelPlateformeDTO){
  busyId.value = it.id
  try {
    await personnelPlateformeService.deactivate(it.id)
    fetchItems()
  } catch (e: any) {
    alert(e?.response?.data?.message || e?.message || 'Erreur lors de la désactivation')
  } finally {
    busyId.value = null
  }
}
async function activate(it: PersonnelPlateformeDTO){
  busyId.value = it.id
  try {
    await personnelPlateformeService.activate(it.id)
    fetchItems()
  } catch (e: any) {
    alert(e?.response?.data?.message || e?.message || 'Erreur lors de l\'activation')
  } finally {
    busyId.value = null
  }
}

onMounted(async () => {
  await Promise.all([
    fetchItems(),
    loadPersonnelOptions()
  ])
})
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
.badge { display:inline-block; padding: 2px 8px; border-radius: 999px; font-size: 12px; }
.badge-success { background: #16a34a; color: #fff; }
.badge-secondary { background: #9ca3af; color: #fff; }
.actions { display:flex; gap: 6px; flex-wrap: wrap; }

/* Simple modal (reused pattern) */
.modal-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.4); display: flex; align-items: center; justify-content: center; z-index: 50; }
.modal { background: #fff; width: min(600px, 96vw); border-radius: 8px; padding: 14px; box-shadow: 0 10px 30px rgba(0,0,0,0.25); }
.form-grid { display:grid; gap: 10px; grid-template-columns: repeat(2, minmax(0, 1fr)); }
.form-grid label { display:flex; flex-direction: column; gap: 6px; }
.form-grid input, .form-grid select { padding: 8px; border: 1px solid #ccc; border-radius: 6px; }
.check { display:flex; align-items:center; gap: 8px; }
@media (max-width: 720px){ .form-grid { grid-template-columns: 1fr; } }
</style>
