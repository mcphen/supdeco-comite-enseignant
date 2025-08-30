<template>
  <div class="login-page">
    <div class="brand">
      <img src="/logo.png" alt="SUPDECO" class="logo" />
      <h1 class="title">SUPDECO - Comité Professeur</h1>
      <p class="subtitle">Espace d'authentification</p>
    </div>

    <form @submit.prevent="onSubmit" class="card">
      <div class="field">
        <label for="email">Email</label>
        <input id="email" v-model="email" type="email" required placeholder="email@supdeco.edu" />
      </div>

      <div class="field">
        <label for="password">Mot de passe</label>
        <input id="password" v-model="password" type="password" required placeholder="••••••••" />
      </div>

      <button type="submit" :disabled="auth.loading">
        {{ auth.loading ? 'Connexion...' : 'Se connecter' }}
      </button>
      <p v-if="auth.error" class="error">{{ auth.error }}</p>
    </form>

    <footer class="footer">© {{ new Date().getFullYear() }} SUPDECO</footer>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const email = ref('')
const password = ref('')
const auth = useAuthStore()
const router = useRouter()

const onSubmit = async () => {
  const ok = await auth.login({ email: email.value, password: password.value,plateforme:'comite-enseignant' })
  if (ok) {
    const redirectPath = sessionStorage.getItem('redirectPath')
    sessionStorage.removeItem('redirectPath')
    router.push(redirectPath || { name: 'admin.dashboard' })
  }
}
</script>

<style scoped>
.login-page {
  display:flex; flex-direction:column; align-items:center; justify-content:center;
  min-height:100vh; padding:24px; background: radial-gradient(1200px 600px at 10% -10%, #e8efff 0%, transparent 60%),
    radial-gradient(1200px 600px at 110% 110%, #e8efff 0%, transparent 60%), #f5f7fb;
  gap: 16px;
}
.brand { display:flex; flex-direction:column; align-items:center; gap:8px; text-align:center; }
.logo { width:72px; height:72px; object-fit:contain; filter: drop-shadow(0 2px 6px rgba(0,0,0,.08)); }
.title { margin:4px 0 0; font-size:22px; line-height:1.2; color: #1f2937; font-weight:700; }
.subtitle { margin:0; font-size:14px; color: #6b7280; }

.card {
  width:100%; max-width:380px; background: #ffffff; border:1px solid #e6e8ef; border-radius:12px;
  padding:24px; box-shadow: 0 10px 24px rgba(16, 24, 40, 0.06);
  display:flex; flex-direction:column; gap:16px;
}
.field { display:flex; flex-direction:column; gap:6px; }
label { font-size:14px; color: #1f2937; font-weight:600; }
input {
  padding:10px 12px; border:1px solid #cfd5e1; border-radius:8px; outline:none; font-size:14px; color: #1f2937;
  transition: border-color .2s, box-shadow .2s; background:#fff;
}
input:focus { border-color: #0a5bd3; box-shadow: 0 0 0 3px rgba(10, 91, 211, .15); }

button {
  appearance:none; border:0; border-radius:8px; padding:12px 14px; font-weight:600; font-size:14px; color:#fff;
  background: linear-gradient(180deg, #0a5bd3, #0849a7); cursor:pointer; transition: filter .15s, transform .02s;
}
button:hover { filter: brightness(1.05); }
button:active { transform: translateY(1px); }
button:disabled { opacity:.7; cursor:not-allowed; }

.error { color: #b00020; font-size:13px; }
.footer { margin-top:8px; font-size:12px; color: #6b7280; }
</style>
