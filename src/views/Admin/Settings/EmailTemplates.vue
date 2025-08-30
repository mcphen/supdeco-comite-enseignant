<template>
  <section class="wrap">
    <h1>Modèles de mails automatiques</h1>
    <div class="grid">
      <div class="card">
        <h2>Retenu</h2>
        <textarea v-model="retenu" rows="6"></textarea>
      </div>
      <div class="card">
        <h2>Non retenu</h2>
        <textarea v-model="nonRetenu" rows="6"></textarea>
      </div>
    </div>
    <button @click="save">Sauvegarder</button>
    <p class="hint">(Démo: persistance non connectée)</p>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue'
const retenu = ref('Bonjour {{nom}},\nNous sommes heureux de vous informer que votre candidature a été retenue...')
const nonRetenu = ref('Bonjour {{nom}},\nNous vous remercions pour votre candidature. Après étude, elle n\'a pas été retenue...')
async function save(){ await (await import('@/services/alertService')).alertService.success('Modèles sauvegardés (démo).') }
</script>

<style scoped>
.wrap { display:grid; gap: 12px; }
.grid { display:grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.card { border:1px solid #eee; border-radius:8px; padding:8px; display:grid; gap:6px; }
textarea { padding:8px; border:1px solid #ccc; border-radius:6px; min-height: 160px; }
.hint { color:#666; font-size: 12px; }
@media (max-width: 800px){ .grid { grid-template-columns: 1fr } }
</style>
