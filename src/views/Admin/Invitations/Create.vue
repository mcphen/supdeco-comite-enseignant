<template>
  <section class="wrap">
    <Breadcrumb :items="breadcrumbItems" />

    <header class="row">
      <h1>Ajouter des invitations</h1>
      <router-link class="btn btn-secondary" :to="{ name: 'admin.invitations' }">← Retour</router-link>
    </header>

    <div class="hint">
      Renseignez le nom, le prénom et l'email pour chaque personne à inviter. Vous pouvez ajouter plusieurs lignes.
    </div>

    <div class="list card">
      <div v-for="(row, idx) in rows" :key="idx" class="form-row">
        <input v-model="row.nom" placeholder="Nom" />
        <input v-model="row.prenom" placeholder="Prénom" />
        <input v-model="row.email" placeholder="Email" />
        <button class="btn btn-danger" @click="remove(idx)" title="Supprimer" aria-label="Supprimer la ligne">✕</button>
      </div>
    </div>

    <div class="actions">
      <button class="btn btn-secondary" @click="add">➕ Ajouter une ligne</button>
      <button class="btn btn-primary" @click="submit" :disabled="submitting">{{ submitting ? 'Envoi…' : 'Envoyer les invitations' }}</button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { invitationService } from '@/services/invitationService'
import Breadcrumb from '@/components/Navigation/Breadcrumb.vue'

const breadcrumbItems = [
  { label: 'Dashboard', to: { name: 'admin.dashboard' } },
  { label: 'Invitations', to: { name: 'admin.invitations' } },
  { label: 'Ajouter' }
]

interface Row { nom: string; prenom: string; email: string }
const rows = reactive<Row[]>([
  { nom: '', prenom: '', email: '' }
])
const submitting = ref(false)

function add(){ rows.push({ nom: '', prenom: '', email: '' }) }
function remove(i: number){ rows.splice(i, 1) }

async function submit(){
  const toSend = rows.filter(r => r.nom && r.prenom && r.email)
  if(!toSend.length){
    return (await import('@/services/alertService')).alertService.error('Veuillez ajouter au moins une ligne complète (nom, prénom, email).')
  }
  submitting.value = true
  try {
    const res = await invitationService.bulkCreate(toSend)
    const errors = res.errors || []
    if(errors.length){
      await (await import('@/services/alertService')).alertService.warn(`Certaines invitations ont échoué (${errors.length}). Les autres ont été envoyées.`)
    } else {
      await (await import('@/services/alertService')).alertService.success('Invitations envoyées avec succès !')
    }
  } catch (e) {
    await (await import('@/services/alertService')).alertService.error("Erreur lors de l'envoi des invitations.")
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.wrap { display: grid; gap: 16px; background: #ffffff; padding: 12px; }
.row { display:flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; }
.hint { color:#555; }
.card { border: 1px solid #eee; border-radius: 8px; background: #ffffff; padding: 10px; }
.list { display: flex; flex-direction: column; gap: 8px; }
.form-row { display: grid; grid-template-columns: 1fr 1fr 1.5fr auto; gap: 8px; align-items: center; }
.form-row input { padding: 8px; border: 1px solid #ccc; border-radius: 6px; }
.actions { display: flex; gap: 8px; justify-content: flex-end; }
</style>
