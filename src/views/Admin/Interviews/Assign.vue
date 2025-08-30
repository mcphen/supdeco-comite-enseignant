<template>
  <section class="wrap">
    <h1>Affectation des membres du comité</h1>
    <div class="card">
      <label>Entretien ID
        <input type="number" v-model.number="interviewId" />
      </label>
      <label>Membres (séparés par des virgules)
        <input v-model="members" placeholder="Président, Membre A, Membre B" />
      </label>
      <button @click="assign">Affecter</button>
      <p class="muted">Résultat: {{ result }}</p>
      <p class="hint">(Démo: remplacer par API pour enregistrer l'affectation)</p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const interviewId = ref<number | null>(101)
const members = ref('Président, Membre A')
const result = ref('')

async function assign(){
  result.value = `Entretien ${interviewId.value}: ${members.value}`
  await (await import('@/services/alertService')).alertService.success('Affectation enregistrée (démo).')
}
</script>

<style scoped>
.wrap { display:grid; gap: 16px; }
.card { border:1px solid #eee; border-radius:8px; padding:12px; display:grid; gap:8px; max-width: 600px; }
label { display:grid; gap:4px; }
input { padding:8px; border:1px solid #ccc; border-radius:6px; }
.muted { color:#555 }
.hint { color:#777; font-size:12px }
</style>
