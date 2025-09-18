<template>
  <section class="wrap">
    <Breadcrumb :items="breadcrumbItems" />

    <header class="row">
      <h1>Invitations</h1>
      <div class="filters">
        <input v-model="q" placeholder="Rechercher (nom, prénom, email)" @keyup.enter="load" />
        <button class="btn btn-primary" @click="load">Rechercher</button>
        <router-link class="btn btn-secondary" style="margin-left:auto" :to="{ name: 'admin.invitations.create' }">➕ Ajouter</router-link>
      </div>
    </header>

    <div class="table-wrap">
      <table class="table" aria-label="Liste des invitations">
        <thead>
          <tr>
            <th scope="col">Nom</th>
            <th scope="col">Prénom</th>
            <th scope="col">Email</th>
            <th scope="col">Statut</th>
            <th scope="col">Envoyé le</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading">
            <td :colspan="5" class="state">Chargement...</td>
          </tr>
          <tr v-else-if="error">
            <td :colspan="5" class="state error">{{ error }}</td>
          </tr>
          <tr v-else-if="items.length === 0">
            <td :colspan="5" class="state">Aucune invitation</td>
          </tr>
          <tr v-else v-for="it in items" :key="it.id">
            <td>{{ it.nom }}</td>
            <td>{{ it.prenom }}</td>
            <td>{{ it.email }}</td>
            <td>{{ it.status }}</td>
            <td>{{ formatDate(it.email_sent_at) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { invitationService, type InvitationDTO } from '@/services/invitationService'
import Breadcrumb from '@/components/Navigation/Breadcrumb.vue'

const breadcrumbItems = [
  { label: 'Dashboard', to: { name: 'admin.dashboard' } },
  { label: 'Invitations' }
]

const loading = ref(false)
const q = ref('')
const items = ref<InvitationDTO[]>([])
const error = ref<string | null>(null)

async function load(){
  loading.value = true
  error.value = null
  try {
    const res = await invitationService.list({ q: q.value || undefined, per_page: 50 })
    items.value = res.data
  } catch (e: any) {
    error.value = e?.response?.data?.message || e?.message || 'Erreur lors du chargement'
  } finally {
    loading.value = false
  }
}

function formatDate(d?: string | null){
  if(!d) return ''
  try { return new Date(d).toLocaleString() } catch { return d as string }
}

onMounted(load)
</script>

<style scoped>
.wrap { display: grid; gap: 16px; background: #ffffff; padding: 12px; }
.row { display:flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; }
.filters { display:flex; gap: 8px; flex-wrap: wrap; align-items: center; }
.filters input { padding: 8px; border: 1px solid #ccc; border-radius: 6px; }
.table-wrap { border: 1px solid #eee; border-radius: 8px; overflow: auto; max-width: 100%; background: #ffffff; }
.table { min-width: 720px; width: 100%; border-collapse: collapse; }
th, td { padding: 10px; border-top: 1px solid #f0f0f0; text-align: left; }
thead th { position: sticky; top: 0; background: #ffffff; font-weight: 600; z-index: 1; }
.state { padding: 12px; color: #555; }
.state.error { color: #b91c1c }
</style>
