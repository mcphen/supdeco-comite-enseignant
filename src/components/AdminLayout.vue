<template>
  <div class="layout" :class="{ mobile: isMobile, open: menuOpen }">
    <!-- Mobile topbar with burger visible even when sidebar is closed -->
    <header class="topbar" v-if="isMobile">
      <button class="menu-btn" @click="toggleMenu" aria-label="Ouvrir le menu">☰</button>
      <div class="topbar-title">Comité Professeur</div>
      <div class="spacer"></div>
    </header>

    <aside class="sidebar">
      <div class="brand">
        <img class="logo" src="/logo.png" alt="Logo SUPDECO" />
        <h2>Comité Professeur</h2>
      </div>

      <nav class="nav">
        <!-- Dashboard (single link) -->
        <router-link class="nav-item" :to="{ name: 'admin.dashboard' }" @click="onNavigate">
          <span>Tableau de bord</span>
        </router-link>

        <!-- Accordion sections -->
        <div v-for="section in sections" :key="section.id" class="section">
          <button class="section-header" :class="{ active: openSection === section.id }" @click="toggleSection(section.id)">
            <span>{{ section.title }}</span>
            <span class="chevron" :class="{ open: openSection === section.id }">▾</span>
          </button>
          <transition name="collapse">
            <ul v-show="openSection === section.id" class="submenu">
              <li v-for="link in section.links" :key="link.name">
                <router-link class="submenu-link" :to="{ name: link.name }" @click="onNavigate">
                  {{ link.label }}
                </router-link>
              </li>
            </ul>
          </transition>
        </div>
      </nav>

      <div class="user-panel">
        <div class="avatar" aria-hidden="true">{{ initials }}</div>
        <div class="user-info">
          <span class="name">{{ auth.user?.name || 'Utilisateur' }}</span>
          <span class="email" v-if="auth.user?.email">{{ auth.user?.email }}</span>
        </div>
      </div>

      <button class="logout" @click="onLogout">Se déconnecter</button>
    </aside>

    <main class="content">
      <router-view />
    </main>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

// Mobile sidebar open/close
const menuOpen = ref(false)
const isMobile = ref(false)

// Accordion open section (closed by default)
const openSection = ref<string | null>(null)

// Inactivity auto-logout (60 minutes)
const INACTIVITY_LIMIT_MS = 60 * 60 * 1000 // 1 hour
let inactivityTimeout: number | null = null
const LAST_ACTIVITY_KEY = 'sp_last_activity'

function scheduleAutoLogout() {
  clearInactivityTimeout()
  // Use window.setTimeout to get number in browser TS context
  inactivityTimeout = window.setTimeout(() => {
    void autoLogout()
  }, INACTIVITY_LIMIT_MS)
}

function clearInactivityTimeout() {
  if (inactivityTimeout !== null) {
    clearTimeout(inactivityTimeout)
    inactivityTimeout = null
  }
}

function recordActivity(external = false) {
  // When called from localStorage "storage" event, avoid writing again to prevent echo loops
  if (!external) {
    try { localStorage.setItem(LAST_ACTIVITY_KEY, Date.now().toString()) } catch {}
  }
  scheduleAutoLogout()
}

async function autoLogout() {
  try {
    // Best-effort backend logout
    try { (await import('@/services/authService')).authService.logout() } catch {}
    auth.logout()
    const { alertService } = await import('@/services/alertService')
    await alertService.info('Votre session a expiré après une heure d\'inactivité.', 'Déconnexion automatique')
  } finally {
    router.push({ name: 'login' })
  }
}

function attachActivityListeners() {
  const events = ['mousemove', 'keydown', 'click', 'touchstart', 'scroll'] as const
  events.forEach(evt => window.addEventListener(evt, onUserActivity, { passive: true }))
  window.addEventListener('storage', onStorageActivity)
}

function detachActivityListeners() {
  const events = ['mousemove', 'keydown', 'click', 'touchstart', 'scroll'] as const
  events.forEach(evt => window.removeEventListener(evt, onUserActivity))
  window.removeEventListener('storage', onStorageActivity)
}

function onUserActivity() { recordActivity(false) }
function onStorageActivity(e: StorageEvent) {
  if (e.key === LAST_ACTIVITY_KEY) {
    // Activity from another tab
    recordActivity(true)
  }
}

// Menu sections
const sections = [
  {
    id: 'candidatures',
    title: 'Gestion des candidatures',
    links: [
      { name: 'admin.candidates', label: 'Liste des candidats' },
      { name: 'admin.invitations', label: 'Invitations' }
    ]
  },
  {
    id: 'entretiens',
    title: 'Entretiens',
    links: [
      { name: 'admin.interviews.planning', label: 'Planning' },
     // { name: 'admin.interviews.assign', label: 'Affectation' }
    ]
  },
  {
    id: 'deliberations',
    title: 'Délibérations',
    links: [
      { name: 'admin.deliberations', label: 'Espace de délibération' }
    ]
  },
  {
    id: 'finale',
    title: 'Liste finale',
    links: [
      { name: 'admin.final', label: 'Liste finale' }
    ]
  },
  {
    id: 'parametres',
    title: 'Paramètres',
    links: [
      { name: 'admin.settings.domains', label: "Domaines d'expertise" },
     // { name: 'admin.settings.emails', label: 'Modèles de mails' },
      { name: 'admin.settings.members', label: 'Membres du comité' },
      { name: 'admin.settings.documentations', label: "Documents d'admission (Professeurs)" }
    ]
  }
]

const initials = computed(() => {
  const n = auth.user?.name || ''
  if (!n) return 'U'
  const parts = n.trim().split(/\s+/)
  const i1 = parts[0]?.charAt(0) || ''
  const i2 = parts[1]?.charAt(0) || ''
  return (i1 + i2 || i1 || 'U').toUpperCase()
})

const onLogout = async () => {
  const { alertService } = await import('@/services/alertService')
  const ok = await alertService.confirm('Voulez-vous vous déconnecter ?', 'Déconnexion')
  if (!ok) return
  auth.logout()
  await alertService.toast('Déconnecté', 'info')
  router.push({ name: 'login' })
}

const handleResize = () => {
  isMobile.value = window.innerWidth < 900
  if (!isMobile.value) menuOpen.value = false
}
const toggleMenu = () => {
  if (isMobile.value) menuOpen.value = !menuOpen.value
}

const onNavigate = () => {
  if (isMobile.value) menuOpen.value = false
}

const toggleSection = (id: string) => {
  openSection.value = openSection.value === id ? null : id
}

// Auto-open the section that contains the current route
const syncOpenSectionWithRoute = () => {
  const current = route.name?.toString()
  if (!current) return
  const found = sections.find(sec => sec.links.some(l => l.name === current))
  openSection.value = found?.id ?? null
}

watch(() => route.name, () => syncOpenSectionWithRoute(), { immediate: true })

onMounted(() => {
  handleResize()
  window.addEventListener('resize', handleResize)
  // Start inactivity tracking when layout mounts for authenticated area
  attachActivityListeners()
  // If last activity exists and is older than the limit, logout immediately
  try {
    const last = localStorage.getItem(LAST_ACTIVITY_KEY)
    if (last) {
      const age = Date.now() - parseInt(last, 10)
      if (!Number.isNaN(age) && age > INACTIVITY_LIMIT_MS) {
        void autoLogout()
        return
      }
    }
  } catch {}
  // Initialize last activity and schedule auto-logout
  recordActivity(false)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  detachActivityListeners()
  clearInactivityTimeout()
})
</script>

<style>
:root { --primary: #313f96; --secondary: #f6d027; --bg: #f7f8fc; }
</style>
<style>
:root { --primary: #313f96; --secondary: #f6d027; --bg: #f7f8fc; }
</style>
<style>
html { --primary: #313f96; --secondary: #f6d027; --bg: #f7f8fc; }
</style>
<style scoped>
/* Theme */

.layout { display: block; min-height: 100vh; background: var(--bg); }

/* Mobile topbar */
.topbar { position: sticky; top: 0; z-index: 12; display: flex; align-items: center; gap: 12px; height: 56px; padding: 0 12px; background: var(--primary); color: #fff; box-shadow: 0 2px 8px rgba(0,0,0,.1); }
.topbar .topbar-title { font-weight: 600; }
.topbar .spacer { flex: 1; }

/* Sidebar */
.sidebar { position: fixed; top: 0; left: 0; bottom: 0; width: 280px; z-index: 10; padding: 16px; border-right: 1px solid rgba(255,255,255,.08); display:flex; flex-direction: column; gap: 12px; background: var(--primary); color: #fff; overflow-y: auto; }
.brand { display:flex; align-items:center; gap:10px; padding-bottom: 6px; border-bottom: 1px solid rgba(255,255,255,.12); }
.logo { width: 36px; height: 36px; object-fit: contain; border-radius: 8px; background: #fff; }
.menu-btn { appearance: none; border: none; background: var(--secondary); color: #1a1a1a; padding: 8px 10px; border-radius: 8px; font-size: 18px; line-height: 1; cursor: pointer; box-shadow: 0 2px 6px rgba(0,0,0,.15); }
.menu-btn:hover { filter: brightness(0.95); }

.nav { display: flex; flex-direction: column; gap: 8px; flex: 1 1 auto; overflow: auto; }
.nav-item { color: #fff; text-decoration: none; padding: 10px 12px; border-radius: 10px; background: rgba(255,255,255,.06); transition: background .2s ease, transform .05s; }
.nav-item.router-link-active { background: var(--secondary); color: #1a1a1a; font-weight: 600; }
.nav-item:hover { background: rgba(255,255,255,.12); }

.section { border-radius: 10px; overflow: hidden; background: rgba(255,255,255,.04); }
.section-header { width: 100%; display:flex; align-items:center; justify-content: space-between; gap: 8px; padding: 10px 12px; background: transparent; border: none; color: #fff; text-align: left; cursor: pointer; font-weight: 600; }
.section-header.active { background: rgba(255,255,255,.10); }
.chevron { transition: transform .2s ease; }
.chevron.open { transform: rotate(180deg); }

.submenu {
  list-style: none;
  margin: 0;
  padding: 6px;
  display: grid;
  gap: 6px;
  /* Use most of the viewport height while leaving room for brand/user panel */
  max-height: calc(100vh - 220px);
  overflow-y: auto;
  padding-right: 6px; /* avoid content under scrollbar */
  overscroll-behavior: contain;
  -webkit-overflow-scrolling: touch;
}
.submenu-link { display: block; text-decoration: none; color: #fff; padding: 8px 10px; border-radius: 8px; background: rgba(255,255,255,.06); }
.submenu-link.router-link-active { background: var(--secondary); color: #1a1a1a; font-weight: 600; }
.submenu-link:hover { background: rgba(255,255,255,.12); }

/* User panel and logout */
.user-panel { display:flex; align-items:center; gap: 10px; border: 1px solid rgba(255,255,255,.18); border-radius: 12px; padding: 10px; background: rgba(255,255,255,.06); margin-top: auto; }
.avatar { width: 36px; height: 36px; border-radius: 999px; display:inline-flex; align-items:center; justify-content:center; font-weight: 800; color: #1a1a1a; background: var(--secondary); }
.user-info { display:grid; line-height: 1.1; }
.name { font-size: .95rem; font-weight: 700; }
.email { font-size: .78rem; opacity: .85; }
.logout { margin-top: 4px; appearance: none; border: none; padding: 10px 12px; border-radius: 10px; background: var(--secondary); color: #1a1a1a; font-weight: 700; cursor: pointer; box-shadow: 0 2px 6px rgba(0,0,0,.2); }
.logout:hover { filter: brightness(0.95); }

/* Content */
.content { padding: 20px; min-width: 0; margin-left: 280px; height: 100vh; overflow-y: auto; }

/* Animations */
.collapse-enter-from, .collapse-leave-to { max-height: 0; opacity: 0; }
.collapse-enter-to, .collapse-leave-from { max-height: 500px; opacity: 1; }
.collapse-enter-active, .collapse-leave-active { transition: max-height .22s ease, opacity .22s ease; overflow: hidden; }

/* Responsive */
.layout.mobile { grid-template-columns: 1fr; }
.layout.mobile .sidebar { position: fixed; z-index: 11; top: 0; left: 0; bottom: 0; width: 82%; max-width: 320px; transform: translateX(-100%); transition: transform .25s ease; box-shadow: 2px 0 12px rgba(0,0,0,.25); }
.layout.mobile.open .sidebar { transform: translateX(0); }
.layout.mobile .content { padding-top: 8px; margin-left: 0; height: auto; overflow: visible; }

/* Prevent horizontal scroll */
html, body { max-width: 100%; overflow-x: hidden; }
</style>
