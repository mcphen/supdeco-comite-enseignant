<template>
  <section class="wrap">
    <header class="row">
      <h1>Notation de l'entretien</h1>
      <router-link :to="{ name: 'admin.interviews.planning' }">← Planning</router-link>
    </header>

    <div class="card">
      <div class="grid">
        <label>Compétence pédagogique
          <input type="number" min="0" max="20" v-model.number="form.pedagogie" />
        </label>
        <label>Expertise
          <input type="number" min="0" max="20" v-model.number="form.expertise" />
        </label>
        <label>Communication
          <input type="number" min="0" max="20" v-model.number="form.communication" />
        </label>
        <label>Autres
          <input type="number" min="0" max="20" v-model.number="form.autres" />
        </label>
      </div>
      <label>Commentaires
        <textarea v-model="form.comments" rows="4"></textarea>
      </label>
      <div class="row">
        <div>Total: <strong>{{ total }}/80</strong></div>
        <button @click="save">Enregistrer</button>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, reactive } from 'vue'
import type { ScoreCriteria } from '@/interfaces/committee'

const form = reactive<ScoreCriteria>({ pedagogie: 0, expertise: 0, communication: 0, autres: 0, comments: '' })
const total = computed(() => (form.pedagogie||0) + (form.expertise||0) + (form.communication||0) + (form.autres||0))

async function save(){
  // TODO: API save
  await (await import('@/services/alertService')).alertService.success('Note enregistrée (démo).')
}
</script>

<style scoped>
.wrap { display:grid; gap: 16px; }
.row { display:flex; align-items:center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
.card { border:1px solid #eee; border-radius:8px; padding:12px; display:grid; gap:12px; max-width: 700px; }
.grid { display:grid; grid-template-columns: repeat(2, minmax(200px,1fr)); gap: 8px; }
label { display:grid; gap:4px; }
input, textarea { padding:8px; border:1px solid #ccc; border-radius:6px; }
@media (max-width: 600px){ .grid { grid-template-columns: 1fr } }
</style>
