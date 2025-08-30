<template>
  <section class="wrap">
    <h1>Domaines d'expertise</h1>
    <div class="row">
      <input v-model="newDomain" placeholder="Ajouter un domaine" />
      <button @click="add">Ajouter</button>
    </div>
    <ul class="list">
      <li v-for="(d,i) in domains" :key="i" class="item">
        <span>{{ d }}</span>
        <button class="danger" @click="remove(i)">Supprimer</button>
      </li>
    </ul>
    <p class="hint">(Démo CRUD local. À relier à l'API)</p>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const newDomain = ref('')
const domains = ref<string[]>(['Finance','Informatique','Marketing'])
function add(){ if(newDomain.value.trim()){ domains.value.push(newDomain.value.trim()); newDomain.value='' } }
function remove(i:number){ domains.value.splice(i,1) }
</script>

<style scoped>
.wrap { display:grid; gap: 12px; max-width: 600px; }
.row { display:flex; gap:8px; flex-wrap: wrap; }
input { padding:8px; border:1px solid #ccc; border-radius:6px; }
.list { list-style: none; padding:0; margin:0; display:grid; gap:8px; }
.item { display:flex; justify-content: space-between; align-items:center; border:1px solid #eee; padding:8px; border-radius:8px; }
.danger { color:#b00020 }
.hint { color:#666; font-size:12px }
</style>
