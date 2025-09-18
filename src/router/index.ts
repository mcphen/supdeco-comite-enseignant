import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import Login from '@/views/Public/Auth/Login.vue'
import AdminLayout from '@/components/AdminLayout.vue'
import AdminDashboard from '@/views/Admin/Dashboard.vue'

// Lazy imports for admin sections
const Candidates = () => import('@/views/Admin/Candidates/Index.vue')
const CandidateDetail = () => import('@/views/Admin/Candidates/Detail.vue')
const InterviewsPlanning = () => import('@/views/Admin/Interviews/Planning.vue')
const InterviewsAssign = () => import('@/views/Admin/Interviews/Assign.vue')
const InterviewsScore = () => import('@/views/Admin/Interviews/Score.vue')
const Deliberations = () => import('@/views/Admin/Deliberations/Index.vue')
const DeliberationsCreate = () => import('@/views/Admin/Deliberations/Create.vue')
const FinalList = () => import('@/views/Admin/FinalList/Index.vue')
const SettingsDomains = () => import('@/views/Admin/Settings/ExpertiseDomains.vue')
const SettingsEmails = () => import('@/views/Admin/Settings/EmailTemplates.vue')
const SettingsMembers = () => import('@/views/Admin/Settings/CommitteeMembers.vue')

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'login',
    component: Login,
    meta: { public: true }
  },
  {
    path: '/admin',
    component: AdminLayout,
    meta: { requiresAuth: true },
    children: [
      { path: '', name: 'admin.dashboard', component: AdminDashboard },

      // Gestion des candidatures
      { path: 'candidatures', name: 'admin.candidates', component: Candidates },
      { path: 'candidatures/create', name: 'admin.candidates.create', component: () => import('@/views/Admin/Candidates/Create.vue') },
      { path: 'candidatures/:id', name: 'admin.candidates.detail', component: CandidateDetail, props: true },

      // Entretiens
      { path: 'entretiens/planning', name: 'admin.interviews.planning', component: InterviewsPlanning },
      { path: 'entretiens/assignation', name: 'admin.interviews.assign', component: InterviewsAssign },
      { path: 'entretiens/notation/:id', name: 'admin.interviews.score', component: InterviewsScore, props: true },

      // Délibérations
      { path: 'deliberations', name: 'admin.deliberations', component: Deliberations },
      { path: 'deliberations/create', name: 'admin.deliberations.create', component: DeliberationsCreate },
      { path: 'deliberations/:id', name: 'admin.deliberations.show', component: () => import('@/views/Admin/Deliberations/Show.vue'), props: true },

      // Liste finale
      { path: 'liste-finale', name: 'admin.final', component: FinalList },

      // Paramètres
      { path: 'parametres/domaines', name: 'admin.settings.domains', component: SettingsDomains },
      { path: 'parametres/mails', name: 'admin.settings.emails', component: SettingsEmails },
      { path: 'parametres/membres', name: 'admin.settings.members', component: SettingsMembers },
      { path: 'parametres/documentations', name: 'admin.settings.documentations', component: () => import('@/views/Admin/Settings/Documentations.vue') },

      // Invitations
      { path: 'invitations', name: 'admin.invitations', component: () => import('@/views/Admin/Invitations/Index.vue') },
      { path: 'invitations/create', name: 'admin.invitations.create', component: () => import('@/views/Admin/Invitations/Create.vue') }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    sessionStorage.setItem('redirectPath', to.fullPath)
    next({ name: 'login' })
  } else if (to.name === 'login' && auth.isAuthenticated) {
    // Redirect to the previous page if available (and not login), otherwise to dashboard
    const prevPath = from && from.name && from.name !== 'login' ? from.fullPath : undefined
    next(prevPath || { name: 'admin.dashboard' })
  } else {
    next()
  }
})

export default router
