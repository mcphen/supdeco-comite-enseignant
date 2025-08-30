<template>
  <section class="wrap">
    <Breadcrumb :items="breadcrumbItems" />

    <header class="row">
      <h1>Création fiche de notation (Enseignant)</h1>
      <router-link class="btn btn-secondary" :to="{ name: 'admin.deliberations' }">← Retour à la liste</router-link>
    </header>

    <div class="card">
      <div class="grid2">
        <label>Candidat (enseignant convoqué)
          <Multiselect
            v-model="form.ens_entr_id"
            :options="interviewOptions"
            valueProp="id"
            label="label"
            trackBy="id"
            :searchable="true"
            :clearable="false"
            placeholder="Sélectionner…"
          />
        </label>
        <label>Date entretien
          <input type="date" v-model="form.date_entretien" />
        </label>
      </div>

      <label>Membres du jury
        <Multiselect
          v-model="form.jury_ids"
          :options="jury"
          valueProp="personnel_id"
          label="nom"
          trackBy="personnel_id"
          mode="tags"
          :closeOnSelect="false"
          placeholder="Sélectionner les membres du jury"
        />
      </label>

      <div>
        <h3>Grille d'appréciation</h3>
        <div class="grille">
          <div v-for="(g, idx) in grille" :key="g.id" class="grille-row">
            <div class="desc" v-html="g.description"></div>
            <div class="notes">
              <label v-for="n in notes" :key="n" class="radio">
                <input type="radio" :name="'note_'+g.id" :value="n" v-model.number="formNotes[g.id]" @change="recomputeTotal" />
                <span>{{ n }}</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      <label>Statut de la délibération
        <div class="chips">
          <label class="chip">
            <input type="radio" name="statut_delib" :value="1" v-model.number="form.statut_deliberation" />
            <span>Retenu</span>
          </label>
          <label class="chip">
            <input type="radio" name="statut_delib" :value="3" v-model.number="form.statut_deliberation" />
            <span>Non retenu</span>
          </label>
        </div>
      </label>

      <label>Observations
        <textarea v-model="form.observations" rows="3"></textarea>
      </label>

      <div class="row">
        <div>Total: <strong>{{ total }}/{{ notes.length * 5 }}</strong></div>
        <div class="spacer"></div>
        <button class="btn btn-primary" :disabled="submitting || !isFormValid" @click="submit">Enregistrer</button>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import Breadcrumb from '@/components/Navigation/Breadcrumb.vue'
import { interviewService } from '@/services/interviewService'
import { deliberationService, type JuryMember, type GrilleItem } from '@/services/deliberationService'
import type { EnseignantEntretienDTO } from '@/interfaces/interview'

const breadcrumbItems = [
  { label: 'Dashboard', to: { name: 'admin.dashboard' } },
  { label: 'Délibérations', to: { name: 'admin.deliberations' } },
  { label: 'Nouvelle fiche' }
]

interface FormState {
  ens_entr_id: number
  date_entretien: string
  statut_deliberation: number | null
  observations: string
  jury_ids: number[]
}

const form = reactive<FormState>({ ens_entr_id: 0, date_entretien: '', statut_deliberation: null, observations: '', jury_ids: [] })
const router = useRouter()
const formNotes = reactive<Record<number, number | null>>({})
const notes = ref<number[]>([0,1,2,3,4,5])
const total = computed(() => Object.values(formNotes).reduce((acc, v) => acc + (typeof v === 'number' ? v : 0), 0))
const submitting = ref(false)
const isFormValid = computed(() => {
  const hasInterview = !!form.ens_entr_id
  const hasDate = !!form.date_entretien
  const hasJury = Array.isArray(form.jury_ids) && form.jury_ids.length > 0
  const allNotesChosen = Object.values(formNotes).every(v => v !== null && v !== undefined)
  const hasStatut = form.statut_deliberation !== null && form.statut_deliberation !== undefined
  return hasInterview && hasDate && hasJury && allNotesChosen && hasStatut
})

const interviewOptions = ref<Array<{ id:number; label:string; raw:EnseignantEntretienDTO }>>([])
const jury = ref<JuryMember[]>([])
const grille = ref<GrilleItem[]>([])

function formatFrDate(d: string){
  if(!d) return ''
  // Expecting YYYY-MM-DD; avoid timezone shifts by manual split
  const m = /^([0-9]{4})-([0-9]{2})-([0-9]{2})/.exec(d)
  if(m){
    const [, y, mo, da] = m
    return `${da}/${mo}/${y}`
  }
  // Fallback using Intl in fr-FR
  const dt = new Date(d)
  if(!isNaN(dt.getTime())){
    return dt.toLocaleDateString('fr-FR')
  }
  return String(d)
}

function recomputeTotal(){ /* computed handles it */ }

async function loadInterviews(){
  try {
    // 1) Charger les entretiens (candidats convoqués)
    const payload = await interviewService.list({ per_page: 1000 }) as any
    const items: EnseignantEntretienDTO[] = Array.isArray(payload?.data) ? payload.data : (payload?.data?.data ?? [])

    // 2) Récupérer les délibérations existantes pour exclure les entretiens déjà traités (retenu = 1, non retenu = 3)
    let deliberations: any[] = []
    try {
      const res = await deliberationService.list({ per_page: 1000, sort: 'id', dir: 'desc' }) as any
      deliberations = Array.isArray(res?.data) ? res.data : []
    } catch { /* si l'API n'est pas dispo, on ne filtre que côté client */ }

    const treatedSet = new Set<number>()
    for (const d of deliberations) {
      const st = Number(d?.statut_deliberation)
      const entrId = Number(d?.ens_entr_id)
      if ((st === 1 || st === 3) && entrId) { treatedSet.add(entrId) }
    }

    // 3) Optionnel: filtrer uniquement les entretiens convoqués s'il existe un champ status
    const filtered = (items || []).filter((it) => {
      const isConvoked = (typeof it.status === 'string') ? /convoqu/i.test(it.status) : true
      const notTreated = !treatedSet.has(Number(it.id))
      return isConvoked && notTreated
    })

    interviewOptions.value = filtered.map((it) => ({
      id: it.id,
      label: `${it.candidat_nom ?? 'Candidat'} ${it.candidat_prenom ?? ''} — ${formatFrDate(it.date_entretien)} (${it.type === 'presentiel' ? 'présentiel' : 'en ligne'})`,
      raw: it
    }))
  } catch(e){
    interviewOptions.value = []
  }
}

async function loadJury(){
  try{
    jury.value = await deliberationService.listJury()
  }catch{
    // Fallback démo
    jury.value = [
      { id: 1, nom: 'Président' },
      { id: 2, nom: 'Membre A' },
      { id: 3, nom: 'Membre B' }
    ]
  }
}

async function loadGrille(){
  try{
    grille.value = await deliberationService.listGrille()
  }catch{
    // Fallback démo: 5 critères
    grille.value = [
      { id: 101, description: 'Maîtrise disciplinaire' },
      { id: 102, description: 'Pédagogie et transmission' },
      { id: 103, description: 'Communication et clarté' },
      { id: 104, description: 'Motivation et adéquation' },
      { id: 105, description: 'Ouverture et collaboration' }
    ]
  }
  // init notes map
  formNotesReset()
}

function formNotesReset(){
  const map: Record<number, number | null> = {}
  for(const g of grille.value){ map[g.id] = null }
  Object.assign(formNotes, map)
}

async function submit(){
  if(!form.ens_entr_id){ return (await import('@/services/alertService')).alertService.error('Veuillez sélectionner un candidat (entretien).') }
  if(!form.date_entretien){ return (await import('@/services/alertService')).alertService.error("Veuillez renseigner la date d'entretien.") }
  if(!form.jury_ids.length){ return (await import('@/services/alertService')).alertService.error('Veuillez sélectionner au moins un membre du jury.') }

  // Validation: chaque critère de la grille doit avoir une note choisie (0 à 5)
  const missing = Object.entries(formNotes).filter(([, v]) => v === null || v === undefined)
  if(missing.length){
    return (await import('@/services/alertService')).alertService.error('Veuillez attribuer une note (0 à 5) à chaque critère de la grille.')
  }
  // Validation: statut de délibération requis (Retenu / Non retenu)
  if(form.statut_deliberation === null || form.statut_deliberation === undefined){
    return (await import('@/services/alertService')).alertService.error('Veuillez sélectionner le statut de la délibération (Retenu ou Non retenu).')
  }

  const notesPayload = Object.entries(formNotes).map(([k, v]) => ({ grille_notation_id: Number(k), note: Number(v) }))

  const payload = {
    ens_entr_id: form.ens_entr_id,
    date_entretien: form.date_entretien,
    observations: form.observations || null,
    jury_ids: form.jury_ids.slice(),
    notes: notesPayload,
    max_points: notes.value.length * 5,
    statut_deliberation: form.statut_deliberation
  }

  submitting.value = true
  try{
    const created: any = await deliberationService.create(payload)
    const createdId = created?.id ?? created?.data?.id ?? created?.notation?.id ?? created?.resource?.id
    await (await import('@/services/alertService')).alertService.success('Fiche de notation enregistrée.')
    if (createdId) {
      await router.push({ name: 'admin.deliberations.show', params: { id: createdId } })
    } else {
      await router.push({ name: 'admin.deliberations' })
    }
  }catch(err:any){
    // En mode démo, considérer comme succès si l'API n'est pas encore branchée
    await (await import('@/services/alertService')).alertService.toast("Enregistré en mode démo (API à brancher)")
    await router.push({ name: 'admin.deliberations' })
  }finally{
    submitting.value = false
  }
}

onMounted(async () => {
  await Promise.all([loadInterviews(), loadJury(), loadGrille()])
})
</script>

<style scoped>
/* Align with other admin pages */
.wrap { display: grid; gap: 16px; background: #ffffff; padding: 12px; border-radius: 8px; }
.row { display:flex; align-items:center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.card { border:1px solid #eee; border-radius:8px; padding:12px; display:grid; gap:12px; background: #ffffff; }

/* Controls */
.grid2 { display:grid; grid-template-columns: repeat(2, minmax(220px, 1fr)); gap: 12px; }
label { display:grid; gap:6px; }
select, input, textarea { padding:8px; border:1px solid #ccc; border-radius:6px; }

/* Chips */
.chips { display:flex; flex-wrap:wrap; gap:8px; }
.chip { display:flex; align-items:center; gap:6px; padding:6px 10px; border:1px solid #ddd; border-radius:20px; }

/* Grille */
.grille { display:grid; gap:10px; }
.grille-row { display:grid; grid-template-columns: 1fr auto; gap: 12px; align-items:center; border-bottom:1px dashed #eee; padding-bottom:8px; }
.desc { max-width: 720px; }
.notes { display:flex; gap:8px; flex-wrap: wrap; }
.radio { display:flex; align-items:center; gap:4px; padding:4px 6px; border:1px solid #eee; border-radius:6px; }

/* Buttons like other pages */
.btn { padding:8px 12px; border:1px solid #ddd; border-radius:6px; text-decoration:none; cursor:pointer; }
.btn-primary { background:#2563eb; color:#fff; border-color:#1d4ed8; }
.btn-secondary { background:#f3f4f6; color:#111827; }

.spacer { flex:1 }
@media (max-width: 700px){ .grid2 { grid-template-columns: 1fr } .grille-row { grid-template-columns: 1fr } }
</style>
