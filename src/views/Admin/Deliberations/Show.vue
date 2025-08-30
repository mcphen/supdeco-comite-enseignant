<template>
  <section class="wrap">
    <Breadcrumb :items="breadcrumbItems" />

    <header class="row">
      <h1>Détails de la délibération</h1>
      <div class="header-actions">
        <button class="btn btn-primary" :disabled="sending" @click="onResend">
          {{ sending ? 'Envoi...' : 'Envoyer le mail' }}
        </button>
        <router-link class="btn" :to="{ name: 'admin.deliberations' }">Retour</router-link>
      </div>
    </header>

    <p v-if="flash" class="flash" :class="{ ok: flashType==='ok', err: flashType==='err' }">{{ flash }}</p>

    <div v-if="loading" class="state">Chargement...</div>
    <div v-else-if="error" class="state error">{{ error }}</div>

    <div v-else>
      <!-- Nav tabs -->
      <nav class="nav-tabs" role="tablist" aria-label="Détails délibération">
        <button :class="['tab', { active: activeTab==='infos' }]" role="tab" :aria-selected="activeTab==='infos'" @click="activeTab='infos'">Informations</button>
        <button :class="['tab', { active: activeTab==='decision' }]" role="tab" :aria-selected="activeTab==='decision'" @click="activeTab='decision'">Délibération</button>
        <button :class="['tab', { active: activeTab==='notes' }]" role="tab" :aria-selected="activeTab==='notes'" @click="activeTab='notes'">Notes</button>
        <button :class="['tab', { active: activeTab==='jury' }]" role="tab" :aria-selected="activeTab==='jury'" @click="activeTab='jury'">Jury</button>
      </nav>

      <!-- Tab panes -->
      <div class="tab-panel" v-show="activeTab==='infos'">
        <div class="card">
          <h2>Informations entretien</h2>
          <ul class="info">
            <li><strong>ID délibération:</strong> {{ item.id }}</li>
            <li><strong>ID entretien:</strong> {{ item.ens_entr_id }}</li>
            <li><strong>Date entretien:</strong> {{ formatDate(item.date_entretien) }}</li>
            <li><strong>Candidat:</strong> {{ fullName(item) }}</li>
            <li><strong>Email:</strong> {{ item.candidature?.email || '-' }}</li>
            <li><strong>Téléphone:</strong> {{ item.candidature?.telephone || '-' }}</li>
          </ul>
        </div>
      </div>

      <div class="tab-panel" v-show="activeTab==='decision'">
        <div class="card">
          <h2>Décision et résumé</h2>
          <ul class="info">
            <li><strong>Total points:</strong> {{ item.notes_total ?? 0 }} / {{ item.max_points ?? '-' }}</li>
            <li><strong>Note /20:</strong> {{ item.note_on_20 ?? '-' }}</li>
            <li><strong>Validation:</strong>
              <span v-if="item.status_validation === 1" class="tag success">Validé</span>
              <span v-else class="tag">Non validé</span>
            </li>
            <li><strong>Statut délibération:</strong> {{ item.statut_label || item.statut_deliberation || '-' }}</li>
            <li><strong>Observations:</strong> {{ item.observations || '-' }}</li>
            <li><strong>Motifs:</strong> {{ item.motifs || '-' }}</li>
          </ul>
        </div>
      </div>

      <div class="tab-panel" v-show="activeTab==='notes'">
        <div class="card">
          <h2>Détail des notes</h2>
          <table class="table">
            <thead>
              <tr>
                <th>Critère</th>
                <th style="width:120px">Note (/5)</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!item.grilles || item.grilles.length === 0"><td colspan="2" class="state">Aucun critère enregistré</td></tr>
              <tr v-for="g in item.grilles" :key="g.id">
                <td>{{ g.description || 'Critère #' + g.grille_notation_id }}</td>
                <td>{{ g.note }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="tab-panel" v-show="activeTab==='jury'">
        <div class="card">
          <h2>Membres du jury</h2>
          <ul class="info">
            <li v-if="!item.jury || item.jury.length === 0">Non renseigné</li>
            <li v-for="j in item.jury" :key="j.id">{{ j.nom }}</li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import Breadcrumb from '@/components/Navigation/Breadcrumb.vue'
import { useRoute } from 'vue-router'
import { deliberationService } from '@/services/deliberationService'

const route = useRoute()
const id = Number(route.params.id)

const breadcrumbItems = [
  { label: 'Dashboard', to: { name: 'admin.dashboard' } },
  { label: 'Délibérations', to: { name: 'admin.deliberations' } },
  { label: 'Détails' }
]

const loading = ref(false)
const error = ref<string | null>(null)
const item = ref<any>({})
const sending = ref(false)
const flash = ref<string | null>(null)
const flashType = ref<'ok'|'err'>('ok')
const activeTab = ref<'infos'|'decision'|'notes'|'jury'>('infos')

function formatDate(d?: string | null){
  if(!d) return '-'
  const m = /^([0-9]{4})-([0-9]{2})-([0-9]{2})/.exec(d as string)
  if(m){ const [,y,mo,da] = m; return `${da}/${mo}/${y}` }
  const dt = new Date(d as any)
  return isNaN(dt.getTime()) ? String(d) : dt.toLocaleDateString('fr-FR')
}

function fullName(it: any){
  const prenom = it?.candidature?.prenom?.trim() || ''
  const nom = it?.candidature?.nom?.trim() || ''
  return `${prenom} ${nom}`.trim() || '-'
}

async function fetchDetail(){
  loading.value = true
  error.value = null
  try{
    const data = await deliberationService.get(id)
    item.value = data
  }catch(e:any){
    error.value = e?.response?.data?.message || e?.message || 'Erreur lors du chargement'
  }finally{
    loading.value = false
  }
}

async function onResend(){
  sending.value = true
  flash.value = null
  try{
    const res = await deliberationService.resendEmail(id)
    flash.value = res?.message || 'Email renvoyé'
    flashType.value = 'ok'
  }catch(e:any){
    flash.value = e?.response?.data?.message || e?.message || "Echec d'envoi"
    flashType.value = 'err'
  }finally{
    sending.value = false
  }
}

onMounted(fetchDetail)
</script>

<style scoped>
.wrap { display: grid; gap: 16px; background: #ffffff; padding: 12px; }
.row { display:flex; align-items:center; justify-content: space-between; gap: 8px; }
.header-actions { display:flex; gap:8px; align-items:center; }

/* Tabs */
.nav-tabs { display:flex; gap:4px; border-bottom:1px solid #eee; margin-bottom:12px; flex-wrap: wrap; }
.tab { background: transparent; border:1px solid transparent; border-radius:6px 6px 0 0; padding:8px 12px; cursor:pointer; color:#374151; }
.tab.active { background:#fff; border-color:#e5e7eb; border-bottom-color:#fff; font-weight:600; }
.tab:hover { background:#f9fafb; }
.tab-panel { padding: 0; }

.card { border:1px solid #eee; border-radius:8px; padding:12px; background:#fff; }
.info { list-style:none; padding:0; margin:0; display:grid; gap:6px; }
.table { width:100%; border-collapse: collapse; }
th, td { padding: 8px; border-top: 1px solid #f0f0f0; text-align:left; }
.state { padding: 12px; color: #555; }
.state.error { color:#b91c1c }
.tag { display:inline-block; padding:2px 8px; border-radius:999px; border:1px solid #ddd; font-size:12px; }
.tag.success { border-color:#16a34a; color:#166534 }
.btn { padding:8px 12px; border:1px solid #ddd; border-radius:6px; background:#f3f4f6; color:#111827; cursor:pointer; text-decoration: none; }
.btn-primary { background:#2563eb; color:#fff; border-color:#1d4ed8; }
.flash { font-size: 13px; margin: 0; }
.flash.ok { color:#166534 }
.flash.err { color:#b91c1c }
</style>
