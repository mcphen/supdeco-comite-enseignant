<template>
  <section class="wrap">
    <Breadcrumb :items="breadcrumbItems" />

    <header class="row">
      <div class="title-wrap">
        <h1>Documents d'admission (Professeurs)</h1>
      </div>
      <div class="actions">
        <button class="btn btn-primary" type="button" @click="openCreateModal"><span>+ Ajouter</span></button>
        <button class="btn" type="button" @click="refresh">Actualiser</button>
      </div>
    </header>

    <div class="table-wrap">
      <table class="table" aria-label="Documents d'admission">
        <thead>
          <tr>

            <th scope="col">Intitulé</th>
            <th scope="col" style="width:160px">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading">
            <td :colspan="3" class="state">Chargement...</td>
          </tr>
          <tr v-else-if="error">
            <td :colspan="3" class="state error">{{ error }}</td>
          </tr>
          <tr v-else-if="!items.length">
            <td :colspan="3" class="state">Aucun document configuré.</td>
          </tr>
          <tr v-else v-for="it in items" :key="it.id">

            <td>{{ it.intitule }}</td>
            <td>
              <div class="row-actions">
                <button class="btn" type="button" title="Modifier" @click="openEditModal(it)">Modifier</button>
                <button class="btn btn-danger" type="button" title="Supprimer" @click="confirmDelete(it)">Supprimer</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Modal: Create multiple -->
    <div v-if="showCreate" class="modal-backdrop" @click.self="closeCreate">
      <div class="modal">
        <div class="modal-header">
          <h3>Ajouter des documents</h3>
          <button class="modal-close" type="button" @click="closeCreate" aria-label="Fermer">×</button>
        </div>
        <div class="modal-body">
          <div class="form">
            <div class="muted" style="margin-bottom:8px;">Ajoutez une ou plusieurs lignes d'intitulé. La plateforme sera automatiquement définie à admission_professeur.</div>
            <div v-for="(f, idx) in formItems" :key="idx" class="form-row">
              <input v-model.trim="f.intitule" type="text" placeholder="Intitulé du document" />
              <button class="btn" type="button" title="Supprimer" @click="removeFormItem(idx)">Supprimer</button>
            </div>
            <button class="btn" type="button" @click="addFormItem">+ Ajouter une ligne</button>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn" type="button" @click="closeCreate">Annuler</button>
          <button class="btn btn-primary" type="button" :disabled="submitting || !canSubmitCreate" @click="submitCreate">
            <span v-if="submitting">Enregistrement…</span>
            <span v-else>Enregistrer</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Modal: Edit one -->
    <div v-if="showEdit" class="modal-backdrop" @click.self="closeEdit">
      <div class="modal">
        <div class="modal-header">
          <h3>Modifier</h3>
          <button class="modal-close" type="button" @click="closeEdit" aria-label="Fermer">×</button>
        </div>
        <div class="modal-body">
          <div class="form">
            <div class="form-row">
              <label>Intitulé</label>
              <input v-model.trim="editItem.intitule" type="text" placeholder="Intitulé" />
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn" type="button" @click="closeEdit">Annuler</button>
          <button class="btn btn-primary" type="button" :disabled="submitting || !editItem.intitule" @click="submitEdit">
            <span v-if="submitting">Mise à jour…</span>
            <span v-else>Enregistrer</span>
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import Breadcrumb from '@/components/Navigation/Breadcrumb.vue'
import { documentationsApi } from '@/api/documentations'

const breadcrumbItems = [
  { label: 'Dashboard', to: { name: 'admin.dashboard' } as any },
  { label: 'Paramètres', to: { name: 'admin.settings.domains' } as any },
  { label: "Documents d'admission (Professeurs)" }
]

const loading = ref(false)
const error = ref('')
const items = ref<any[]>([])

async function fetchData(page = 1) {
  try {
    loading.value = true
    error.value = ''
    const res = await documentationsApi.list(page)
    if (Array.isArray(res)) {
      items.value = res
    } else if (res && typeof res === 'object' && 'data' in res) {
      items.value = (res as any).data || []
    } else {
      items.value = []
    }
  } catch (e: any) {
    error.value = e?.response?.data?.message || 'Impossible de charger la liste.'
  } finally {
    loading.value = false
  }
}

function refresh() {
  fetchData(1)
}

// Create modal state
const showCreate = ref(false)
const submitting = ref(false)
const formItems = ref<{ intitule: string }[]>([{ intitule: '' }])

function openCreateModal() { showCreate.value = true }
function closeCreate() { showCreate.value = false; formItems.value = [{ intitule: '' }] }
function addFormItem() { formItems.value.push({ intitule: '' }) }
function removeFormItem(idx: number) { formItems.value.splice(idx, 1) }
const canSubmitCreate = computed(() => formItems.value.some(f => !!f.intitule && f.intitule.trim().length > 0))

async function submitCreate() {
  if (!canSubmitCreate.value) return
  try {
    submitting.value = true
    const noms = formItems.value.filter(f => f.intitule && f.intitule.trim().length > 0).map(f => ({ intitule: f.intitule.trim() }))
    await documentationsApi.createMany(noms)
    closeCreate()
    refresh()
  } catch (e: any) {
    window.alert(e?.response?.data?.message || "Echec de l'enregistrement.")
  } finally {
    submitting.value = false
  }
}

// Edit modal state
const showEdit = ref(false)
const editItem = reactive<{ id: number|null, intitule: string }>({ id: null, intitule: '' })
function openEditModal(it: any) { editItem.id = it.id; editItem.intitule = it.intitule || ''; showEdit.value = true }
function closeEdit() { showEdit.value = false; editItem.id = null; editItem.intitule = '' }

async function submitEdit() {
  if (!editItem.id || !editItem.intitule) return
  try {
    submitting.value = true
    await documentationsApi.update(editItem.id, editItem.intitule.trim())
    closeEdit()
    refresh()
  } catch (e: any) {
    window.alert(e?.response?.data?.message || 'Echec de la mise à jour.')
  } finally {
    submitting.value = false
  }
}

async function confirmDelete(it: any) {
  if (!window.confirm(`Supprimer le document \"${it.intitule}\" ?`)) return
  try {
    await documentationsApi.remove(it.id)
    refresh()
  } catch (e: any) {
    window.alert(e?.response?.data?.message || 'La suppression a échoué.')
  }
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.wrap { display: grid; gap: 16px; background: #ffffff; padding: 12px; }
.row { display:flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; }
.title-wrap { display:flex; flex-direction:column; gap:4px; }
.muted { color:#64748b; font-size: 12px; }
.actions { display:flex; gap: 8px; }
.table-wrap { border: 1px solid #eee; border-radius: 8px; overflow: auto; max-width: 100%; background: #ffffff; }
.table { min-width: 600px; width: 100%; border-collapse: collapse; }
th, td { padding: 10px; border-top: 1px solid #f0f0f0; text-align: left; }
thead th { position: sticky; top: 0; background: #ffffff; font-weight: 600; z-index: 1; }
.state { padding: 12px; color: #555; }
.state.error { color: #b91c1c }
.row-actions { display: flex; gap: 8px; }
.btn { padding: 6px 10px; border-radius: 6px; border: 1px solid #ccc; background: #f9fafb; cursor: pointer; }
.btn-primary { background: #2563eb; color:#fff; border-color: #2563eb; }
.btn-danger { background: #ef4444; color:#fff; border-color: #ef4444; }

/* Modal */
.modal-backdrop{position:fixed; inset:0; background:rgba(0,0,0,0.45); display:flex; align-items:center; justify-content:center; padding:16px; z-index:1000;}
.modal{background:#fff; border-radius:10px; width:min(720px, 96vw); max-height:90vh; display:flex; flex-direction:column; overflow:hidden; box-shadow:0 10px 25px rgba(0,0,0,0.2);} 
.modal-header{display:flex; align-items:center; justify-content:space-between; padding:12px 16px; border-bottom:1px solid #e5e7eb;}
.modal-header h3{margin:0; font-size:16px;}
.modal-close{appearance:none; border:none; background:transparent; cursor:pointer; color:#6b7280; font-size:18px;}
.modal-body{padding:12px 16px; background:#fff;}
.modal-footer{padding:10px 16px; display:flex; justify-content:flex-end; gap:8px;}
.form{display:flex; flex-direction:column; gap:10px;}
.form-row{display:flex; gap:8px; align-items:center;}
.form-row input{flex:1; padding:8px 10px; border:1px solid #e5e7eb; border-radius:6px;}
</style>
