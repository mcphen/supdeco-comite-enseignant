<template>
  <section class="wrap">
    <Breadcrumb :items="breadcrumbItems" />
    <div class="row" style="justify-content:space-between; align-items:center;">
          <h1>Tableau de bord</h1>
          <div style="display:flex; flex-direction:column; align-items:flex-end; gap:4px;">
            <button class="btn btn-secondary" @click="exportExcelByExpertise" :disabled="exporting" title="Exporter la liste des professeurs par domaine (Excel)">
              {{ exporting ? 'Export...' : 'Exporter par domaine (Excel)' }}
            </button>
            <button class="btn btn-secondary" @click="exportExcelByDiplomeCategorie" :disabled="exporting" title="Exporter la liste des professeurs par catégorie de diplôme (Excel)">
              {{ exporting ? 'Export...' : 'Exporter par diplôme (Excel)' }}
            </button>
            <small v-if="exportError" class="error">{{ exportError }}</small>
          </div>
        </div>

        <div class="kpis">
      <div class="kpi">
        <div class="label">Candidats inscrits</div>
        <div class="value">{{ loading ? '...' : totalCandidats }}</div>
      </div>
      <div class="kpi">
        <div class="label">Dossiers soumis</div>
        <div class="value">{{ loading ? '...' : dossiersSoumis }}</div>
      </div>
      <div class="kpi">
        <div class="label">Entretiens programmés</div>
        <div class="value">{{ loading ? '...' : entretiensProgrammes }}</div>
      </div>
      <div class="kpi">
        <div class="label">Décisions finales</div>
        <div class="value">{{ loading ? '... / ...' : (retained + ' / ' + rejected) }}</div>
        <div class="hint">Retenus / Rejetés</div>
      </div>
    </div>

    <div class="charts">
      <div class="card">
        <h2>Statuts des dossiers</h2>
        <svg viewBox="0 0 100 60" width="100%" height="160">
          <rect x="10" y="20" width="12" :height="barChartHeight('nouveaux')" fill="#60a5fa" />
          <rect x="30" y="20" width="12" :height="barChartHeight('soumis')" fill="#34d399" />
          <rect x="50" y="20" width="12" :height="barChartHeight('entretiens')" fill="#fbbf24" />
          <rect x="70" y="20" width="12" :height="barChartHeight('rejetes')" fill="#f87171" />
        </svg>
        <div class="legend">
          <span class="dot" style="background:#60a5fa"></span>Nouveaux ({{ barData.nouveaux }})
          <span class="dot" style="background:#34d399"></span>Soumis ({{ barData.soumis }})
          <span class="dot" style="background:#fbbf24"></span>Entretiens ({{ barData.entretiens }})
          <span class="dot" style="background:#f87171"></span>Rejetés ({{ barData.rejetes }})
        </div>
      </div>
      <div class="card">
        <h2>Répartition retenus/rejetés</h2>
        <div class="pie">
          <svg viewBox="0 0 32 32" width="160" height="160">
            <circle r="16" cx="16" cy="16" fill="#e5e7eb" />
            <circle r="16" cx="16" cy="16" fill="transparent" stroke="#34d399" stroke-width="32" :stroke-dasharray="retainedPercent + ' ' + (100 - retainedPercent)" transform="rotate(-90 16 16)" />
          </svg>
          <div class="pie-label">{{ retainedPercent }}% retenus</div>
        </div>
      </div>
    </div>

    <div class="cards">
      <div class="card">
        <h2>Prochains entretiens</h2>
        <div v-if="loadingUpcoming" class="state">Chargement...</div>
        <div v-else-if="upcomingError" class="state error">{{ upcomingError }}</div>
        <ul v-else class="list">
          <li v-if="!upcomingInterviews.length" class="muted">Aucun entretien à venir</li>
          <li v-for="i in upcomingInterviews" :key="i.id" class="item">
            <div class="title">{{ formatName(i) }}</div>
            <div class="meta">{{ formatDateFr(i.date_entretien) }} • {{ i.heure_debut }}-{{ i.heure_fin }} • {{ i.type === 'presentiel' ? 'Présentiel' : 'En ligne' }}</div>
          </li>
        </ul>
        <router-link class="btn btn-secondary" :to="{ name: 'admin.interviews.planning' }">Voir le planning</router-link>
      </div>

      <div class="card">
        <h2>Dernières délibérations</h2>
        <div v-if="loadingDelibs" class="state">Chargement...</div>
        <div v-else-if="delibsError" class="state error">{{ delibsError }}</div>
        <ul v-else class="list">
          <li v-if="!lastDeliberations.length" class="muted">Aucune délibération récente</li>
          <li v-for="d in lastDeliberations" :key="d.id" class="item">
            <div class="title">#{{ d.id }} — {{ d.candidateName || '-' }}</div>
            <div class="meta">{{ formatDateFr(d.date_entretien) }} • {{ d.status_validation === 1 ? 'Validé' : 'Non validé' }} • Statut: {{ d.statut_deliberation ?? '-' }}</div>
          </li>
        </ul>
        <div class="row" style="gap:8px; align-items:center;">
          <router-link class="btn btn-secondary" :to="{ name: 'admin.deliberations' }">Voir toutes</router-link>
          <span class="todo" v-if="todoDelibsCount !== null">À valider: <strong>{{ todoDelibsCount }}</strong></span>
        </div>
      </div>

      <div class="card shortcuts">
        <h2>Raccourcis</h2>
        <div class="shortcuts-grid">
          <router-link class="shortcut" :to="{ name: 'admin.candidates' }">Candidats</router-link>
          <router-link class="shortcut" :to="{ name: 'admin.interviews.planning' }">Entretiens</router-link>
          <router-link class="shortcut" :to="{ name: 'admin.deliberations' }">Délibérations</router-link>
          <router-link class="shortcut" :to="{ name: 'admin.final' }">Liste finale</router-link>
          <router-link class="shortcut" :to="{ name: 'admin.settings.domains' }">Domaines d'expertise</router-link>
        </div>
      </div>
    </div>

    <div v-if="error" class="error">{{ error }}</div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { candidateService } from '@/services/candidateService'
import { interviewService } from '@/services/interviewService'
import { deliberationService } from '@/services/deliberationService'
import type { EnseignantEntretienDTO } from '@/interfaces/interview'
import Breadcrumb from '@/components/Navigation/Breadcrumb.vue'
import http from '@/api/http'

const loading = ref(true)
const error = ref<string | null>(null)

// Export Excel state
const exporting = ref(false)
const exportError = ref<string | null>(null)

const totalCandidats = ref<number>(0)
const dossiersSoumis = ref<number>(0)
const entretiensProgrammes = ref<number>(0)
const retained = ref<number>(0)
const totalDecisions = ref<number>(0)

// New widgets state
const loadingUpcoming = ref(true)
const upcomingError = ref<string | null>(null)
const upcomingInterviews = ref<EnseignantEntretienDTO[]>([])

const loadingDelibs = ref(true)
const delibsError = ref<string | null>(null)
const lastDeliberations = ref<Array<{ id: number; date_entretien: string | null; status_validation?: number | null; statut_deliberation?: number | string | null; candidateName?: string | null }>>([])
const todoDelibsCount = ref<number | null>(null)

const rejected = computed(() => Math.max(totalDecisions.value - retained.value, 0))

const barData = computed(() => {
  const nouveaux = Math.max(totalCandidats.value - dossiersSoumis.value, 0)
  const soumis = dossiersSoumis.value
  const entretiens = entretiensProgrammes.value
  const rejetes = rejected.value
  return { nouveaux, soumis, entretiens, rejetes }
})

function barChartHeight(key: 'nouveaux' | 'soumis' | 'entretiens' | 'rejetes'){
  const values = Object.values(barData.value)
  const max = Math.max(1, ...values)
  const v = (barData.value as any)[key] as number
  const maxBarHeight = 40
  return Math.round((v / max) * maxBarHeight)
}

const retainedPercent = computed(() => {
  const total = totalDecisions.value
  if (!total) return 0
  return Math.round((retained.value / total) * 100)
})

async function fetchKpis(){
  loading.value = true
  error.value = null
  try{
    const { data } = await http.get('/comite-enseignants/kpis')
    totalCandidats.value = data?.total_candidats ?? 0
    dossiersSoumis.value = data?.dossiers_soumis ?? 0
    entretiensProgrammes.value = data?.entretiens_programmes ?? 0
    totalDecisions.value = data?.deliberations_total ?? 0
    retained.value = data?.retenus_total ?? 0
    // Also set todo deliberations if available
    todoDelibsCount.value = data?.deliberations_todo ?? null
  }catch(e: any){
    error.value = e?.response?.data?.message || e?.message || 'Erreur lors du chargement du tableau de bord'
  }finally{
    loading.value = false
  }
}

async function fetchUpcoming(){
  loadingUpcoming.value = true
  upcomingError.value = null
  try{
    const res = await interviewService.list({ per_page: 5, page: 1, sort: 'date_entretien', dir: 'asc' }) as any
    upcomingInterviews.value = res.data || []
  }catch(e:any){
    upcomingError.value = e?.response?.data?.message || e?.message || 'Erreur lors du chargement des entretiens'
  }finally{
    loadingUpcoming.value = false
  }
}

async function fetchDelibs(){
  loadingDelibs.value = true
  delibsError.value = null
  try{
    const res = await deliberationService.list({ per_page: 5, page: 1, sort: 'id', dir: 'desc' }) as any
    lastDeliberations.value = (res.data || []).map((it: any) => ({
      id: it.id,
      date_entretien: it.date_entretien || null,
      status_validation: it.status_validation ?? null,
      statut_deliberation: it.statut_deliberation ?? null,
      candidateName: it.interview?.candidature ? `${it.interview.candidature.prenom ?? ''} ${it.interview.candidature.nom ?? ''}`.trim() : null
    }))

    // Count non validées
    const toValidate = await deliberationService.list({ per_page: 1, page: 1, status_validation: 0 }) as any
    todoDelibsCount.value = toValidate.meta?.total ?? 0
  }catch(e:any){
    delibsError.value = e?.response?.data?.message || e?.message || 'Erreur lors du chargement des délibérations'
  }finally{
    loadingDelibs.value = false
  }
}

function formatDateFr(d: string | null){
  if(!d) return '-'
  const m = /^([0-9]{4})-([0-9]{2})-([0-9]{2})/.exec(d)
  if(m){ const [, y, mo, da] = m; return `${da}/${mo}/${y}` }
  const dt = new Date(d)
  return isNaN(dt.getTime()) ? String(d) : dt.toLocaleDateString('fr-FR')
}

function formatName(i: any){
  const p = (i.candidat_prenom || '').trim()
  const n = (i.candidat_nom || '').trim()
  const name = `${p} ${n}`.trim()
  return name || (i.candidat_matricule || 'Candidat')
}

async function fetchAll(){
  await Promise.all([fetchKpis(), fetchUpcoming(), fetchDelibs()])
}

const breadcrumbItems = [
  { label: 'Dashboard' }
]

onMounted(fetchAll)

async function exportExcelByExpertise(){
  if(exporting.value) return
  exporting.value = true
  exportError.value = null
  try{
    const res = await http.get('/comite-enseignants/export-professeurs-excel', { responseType: 'blob' }) as any
    // Try to detect if it's an error JSON returned as blob
    const contentType = res?.headers?.['content-type'] || res?.headers?.get?.('content-type') || ''
    if(String(contentType).includes('application/json')){
      const text = await (res.data?.text ? res.data.text() : new Response(res.data).text())
      let msg = 'Export échoué'
      try{ const j = JSON.parse(text); msg = j?.message || msg }catch{}
      throw new Error(msg)
    }

    const blob = new Blob([res.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
    // Extract filename from header if present
    let filename = 'professeurs-par-domaine.xlsx'
    const dispo = res?.headers?.['content-disposition'] || res?.headers?.get?.('content-disposition')
    if(dispo){
      const m = /filename\*=UTF-8''([^;]+)|filename="?([^";]+)"?/i.exec(String(dispo))
      const raw = decodeURIComponent(m?.[1] || m?.[2] || '')
      if(raw) filename = raw
    }
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
    window.URL.revokeObjectURL(url)
  }catch(e:any){
    exportError.value = e?.response?.data?.message || e?.message || 'Erreur lors de l\'export Excel'
  }finally{
    exporting.value = false
  }
}

async function exportExcelByDiplomeCategorie(){
  if(exporting.value) return
  exporting.value = true
  exportError.value = null
  try{
    const res = await http.get('/comite-enseignants/export-professeurs-par-diplome', { responseType: 'blob' }) as any
    const contentType = res?.headers?.['content-type'] || res?.headers?.get?.('content-type') || ''
    if(String(contentType).includes('application/json')){
      const text = await (res.data?.text ? res.data.text() : new Response(res.data).text())
      let msg = 'Export échoué'
      try{ const j = JSON.parse(text); msg = j?.message || msg }catch{}
      throw new Error(msg)
    }
    const blob = new Blob([res.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
    let filename = 'professeurs-par-diplome.xlsx'
    const dispo = res?.headers?.['content-disposition'] || res?.headers?.get?.('content-disposition')
    if(dispo){
      const m = /filename\*=UTF-8''([^;]+)|filename="?([^";]+)"?/i.exec(String(dispo))
      const raw = decodeURIComponent(m?.[1] || m?.[2] || '')
      if(raw) filename = raw
    }
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
    window.URL.revokeObjectURL(url)
  }catch(e:any){
    exportError.value = e?.response?.data?.message || e?.message || 'Erreur lors de l\'export Excel'
  }finally{
    exporting.value = false
  }
}
</script>

<style scoped>
.wrap { display:grid; gap: 16px; background: #ffffff; padding: 12px; }
.kpis { display:grid; grid-template-columns: repeat(4, minmax(140px,1fr)); gap: 12px; }
.kpi { border:1px solid #eee; border-radius:8px; padding:12px; display:grid; gap:4px; }
.kpi .label { color:#666; font-size: 12px; }
.kpi .value { font-size: 24px; font-weight: 700; }
.kpi .hint { color:#666; font-size: 12px; }
.charts { display:grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.cards { display:grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
.card { border:1px solid #eee; border-radius:8px; padding:12px; display:grid; gap:8px; }
.legend { display:flex; gap:12px; align-items:center; flex-wrap: wrap; font-size: 12px; color:#444 }
.dot { width:8px; height:8px; border-radius: 999px; display:inline-block; margin-right:4px; }
.pie { position: relative; display:flex; justify-content:center; align-items:center }
.pie-label { position:absolute; font-weight:600 }
.list { list-style:none; padding:0; margin:0; display:grid; gap:8px; }
.item .title { font-weight:600; }
.item .meta { color:#555; font-size:12px; }
.state { color:#444; }
.muted { color:#777; }
.row { display:flex; }
.todo { font-size:12px; color:#7a5; }
.shortcuts-grid { display:grid; grid-template-columns: repeat(2, minmax(120px, 1fr)); gap:8px; }
.shortcut { display:block; padding:10px; border:1px solid #eee; border-radius:6px; text-decoration:none; color:#111827; background:#f8fafc; text-align:center; }
.error { color:#b91c1c; }
@media (max-width: 1100px){ .cards { grid-template-columns: 1fr 1fr } }
@media (max-width: 900px){ .kpis { grid-template-columns: repeat(2, 1fr) } .charts { grid-template-columns: 1fr } .cards { grid-template-columns: 1fr } }
</style>
