<template>
  <section class="wrap">
    <Breadcrumb :items="breadcrumbItems" />

    <header class="row">
      <h1>Ajouter un candidat</h1>
      <router-link class="btn" :to="{ name: 'admin.candidates' }">← Retour à la liste</router-link>
    </header>

    <form class="card" @submit.prevent="onSubmit" novalidate>
      <h2 class="title">Informations personnelles</h2>
      <div class="grid">
        <label>
          <span class="required">Nom</span>
          <input v-model.trim="form.nom" required placeholder="Ex: DIOP" />
        </label>
        <label>
          <span class="required">Prénom</span>
          <input v-model.trim="form.prenom" required placeholder="Ex: Awa" />
        </label>
        <label>
          <span class="required">Email</span>
          <input v-model.trim="form.email" type="email" required placeholder="nom@exemple.com" />
        </label>
        <label>
          <span class="required">Téléphone</span>
          <input v-model.trim="form.telephone" placeholder="Ex: +221 77 123 45 67" />
        </label>
        <label>
          <span class="required">Date de naissance</span>
          <input v-model="form.date_naissance" type="date" required />
        </label>
        <label>
          <span class="required">Lieu de naissance</span>
          <input v-model.trim="form.lieu_naissance" required placeholder="Ville, Pays" />
        </label>
        <label>
          <span class="required">Genre</span>
          <select v-model="form.genre" required>
            <option value="H">Homme</option>
            <option value="F">Femme</option>
          </select>
        </label>
        <label>
          <span class="required">Nationalité</span>
          <select v-model="form.nationalite" required>
            <option value="" disabled>Choisir un pays</option>
            <option v-for="p in countries" :key="p" :value="p">{{ p }}</option>
          </select>
        </label>
      </div>

      <h2 class="title section-gap">Parcours & expérience</h2>
      <div class="grid">
        <label>
          <span class="required">Fonction actuelle</span>
          <input v-model.trim="form.fonction_actuelle" required placeholder="Ex: Maître de conférences" />
        </label>
        <label>
          <span class="required">Entreprise / Université</span>
          <input v-model.trim="form.entreprise_universite" required placeholder="Ex: Université Cheikh Anta Diop" />
        </label>
        <label>
          <span class="required">Catégorie du diplôme</span>
          <select v-model="form.diplome_categorie" required>
            <option value="" disabled>Choisir une catégorie</option>
            <option value="licence">Licence</option>
            <option value="master">Master</option>
            <option value="doctorat">Doctorat</option>
            <option value="certificat">Certificat</option>
            <option value="autre">Autre</option>
          </select>
        </label>
        <label>
          <span class="required">Dernier diplôme</span>
          <input v-model.trim="form.dernier_diplome" required placeholder="Ex: Doctorat en Informatique" />
        </label>
        <label>
          <span class="required">Expérience en pédagogie (années)</span>
          <input v-model.number="form.nb_experience_pedagogie" type="number" min="0" required placeholder="0" />
        </label>
        <label>
          <span class="required">Expérience professionnelle (années)</span>
          <input v-model.number="form.nb_annee_experience_pro" type="number" min="0" required placeholder="0" />
        </label>
      </div>

      <h2 class="title section-gap">Expertise</h2>
      <div class="row-col">
        <label class="required">Domaines d'expertise</label>
        <div>
          <template v-if="!domainsLoading && !domainsError">
            <Multiselect
              v-model="form.domaines_expertise"
              :options="domainLabels"
              :multiple="true"
              :close-on-select="false"
              :clear-on-select="false"
              :preserve-search="true"
              placeholder="Sélectionner les domaines..."
              select-label="Appuyer Entrée pour sélectionner"
              selected-label="Sélectionné"
              deselect-label="Appuyer Entrée pour retirer"
              :searchable="true"
            />
          </template>
          <span v-else-if="domainsLoading">Chargement des domaines…</span>
          <span v-else class="state error">{{ domainsError }}</span>
        </div>
      </div>
      <div class="grid">
        <label>
          <span>Autres (précisez)</span>
          <input v-model.trim="form.autres" placeholder="Autres domaines, précisions..." />
        </label>
      </div>

<!--      <h2 class="title section-gap">Confidentialité & communications</h2>-->
<!--      <div class="row-col">-->
<!--        <label class="checkbox">-->
<!--          <input type="checkbox" v-model="form.accepts_policies" />-->
<!--          <span>J'ai lu et j'accepte la Politique de confidentialité et les Conditions d'utilisation.</span>-->
<!--        </label>-->
<!--        <label class="checkbox">-->
<!--          <input type="checkbox" v-model="form.newsletter_opt_in" />-->
<!--          <span>Je souhaite recevoir la newsletter et d'autres informations du groupe.</span>-->
<!--        </label>-->
<!--      </div>-->

      <div class="row" style="justify-content:flex-end; gap:8px; margin-top:12px;">
        <router-link class="btn" :to="{ name: 'admin.candidates' }">Annuler</router-link>
        <button type="submit" class="btn btn-primary" :disabled="submitting">
          {{ submitting ? 'Ajout...' : 'Ajouter' }}
        </button>
      </div>

      <p v-if="error" class="state error" role="alert">{{ error }}</p>
      <p v-if="success" class="state" role="status">{{ success }}</p>
    </form>
  </section>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import Breadcrumb from '@/components/Navigation/Breadcrumb.vue'
import { candidateService } from '@/services/candidateService'
import { expertiseDomainsApi, type ExpertiseDomain } from '@/api/expertiseDomains'
import Multiselect from 'vue-multiselect'
import 'vue-multiselect/dist/vue-multiselect.css'

const router = useRouter()

const breadcrumbItems = [
  { label: 'Dashboard', to: { name: 'admin.dashboard' } },
  { label: 'Candidats', to: { name: 'admin.candidates' } },
  { label: 'Créer' }
]

const submitting = ref(false)
const error = ref<string|null>(null)
const success = ref<string|null>(null)

const domains = ref<ExpertiseDomain[]>([])
const domainsLoading = ref(false)
const domainsError = ref<string | null>(null)

const domainLabels = computed(() => domains.value.map(d => d.libelle))

async function loadDomains(){
  domainsLoading.value = true
  domainsError.value = null
  try {
    domains.value = await expertiseDomainsApi.list()
  } catch (e: any) {
    domainsError.value = e?.response?.data?.message || e?.message || "Impossible de charger les domaines d'expertise."
  } finally {
    domainsLoading.value = false
  }
}

onMounted(loadDomains)

const countries = [
  'Sénégal','Côte d\'Ivoire','Mali','Guinée','Burkina Faso','Niger','Togo','Bénin','Cameroun','Gabon','France','Maroc','Algérie','Tunisie','Mauritanie','Nigeria','Ghana','États-Unis','Royaume-Uni','Canada'
]

const form = ref({
  nom: '',
  prenom: '',
  email: '',
  telephone: '',
  date_naissance: '',
  lieu_naissance: '',
  fonction_actuelle: '',
  entreprise_universite: '',
  dernier_diplome: '',
  nb_experience_pedagogie: 0,
  nb_annee_experience_pro: 0,
  genre: 'H',
  nationalite: '',
  domaines_expertise: [] as string[],
  autres: '',
  accepts_policies: true,
  newsletter_opt_in: false,
  diplome_categorie: ''
})

async function onSubmit(){
  error.value = null
  success.value = null
  submitting.value = true
  try {
    const payload: any = { ...form.value }
    // Clean up empties to avoid backend validation noise
    if (!payload.diplome_categorie) delete payload.diplome_categorie
    if (!payload.telephone) delete payload.telephone
    if (!payload.dernier_diplome) delete payload.dernier_diplome
    if (!payload.lieu_naissance) delete payload.lieu_naissance
    if (!payload.date_naissance) delete payload.date_naissance
    if (!payload.fonction_actuelle) delete payload.fonction_actuelle
    if (!payload.entreprise_universite) delete payload.entreprise_universite
    if (!payload.nationalite) delete payload.nationalite
    if (!payload.domaines_expertise?.length) delete payload.domaines_expertise
    if (!payload.autres) delete payload.autres
    if (payload.nb_experience_pedagogie === 0) delete payload.nb_experience_pedagogie
    if (payload.nb_annee_experience_pro === 0) delete payload.nb_annee_experience_pro

    const res = await candidateService.createAdmin(payload)
    success.value = `Candidat créé (matricule: ${res.matricule}).`
    setTimeout(() => router.push({ name: 'admin.candidates' }), 800)
  } catch (e: any) {
    error.value = e?.response?.data?.message || 'Erreur lors de la création.'
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.wrap { display: grid; gap: 16px; background: #ffffff; padding: 12px; }
.row { display:flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; }
.card { border: 1px solid #eee; border-radius: 10px; background: #fff; padding: 16px; }
.title { margin: 0 0 8px 0; font-size: 1rem; color: #374151; }
.section-gap { margin-top: 8px; padding-top: 8px; border-top: 1px dashed #e5e7eb; }
.grid{ display:grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap:10px; }
.row-col { display: grid; gap: 8px; }
label{ display:flex; flex-direction:column; gap:6px; font-size:13px; }
.required::after { content: ' *'; color: #ef4444; }
input, select{ padding:8px; border:1px solid #d1d5db; border-radius:6px; }
.checkboxes { display:flex; flex-wrap: wrap; gap: 8px; }
.checkbox { display:inline-flex; align-items:center; gap:6px; background:#f8fafc; padding:6px 8px; border:1px solid #e5e7eb; border-radius:999px; }
@media (max-width: 640px){ .grid{ grid-template-columns: 1fr; } }
.state { padding: 12px; color: #555; }
.state.error { color: #b91c1c }
</style>
