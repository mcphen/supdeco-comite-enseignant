import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User, AuthResponse, LoginPayload } from '@/interfaces/auth'
import { authService } from '@/services/authService'

function safeLoadStoredUser(): User | null {
  try {
    const raw = localStorage.getItem('sp_user')
    if (!raw) return null
    const trimmed = raw.trim()
    if (trimmed === '' || trimmed === 'null' || trimmed === 'undefined') return null
    const parsed = JSON.parse(trimmed)
    // Ensure minimal shape
    if (parsed && typeof parsed === 'object' && 'id' in parsed && 'email' in parsed) {
      return parsed as User
    }
    return null
  } catch (e) {
    // If invalid JSON was stored, clear it to avoid future errors
    localStorage.removeItem('sp_user')
    return null
  }
}

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(localStorage.getItem('sp_token'))
  const user = ref<User | null>(token.value ? safeLoadStoredUser() : null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  const isAuthenticated = computed(() => !!token.value)

  async function login(payload: LoginPayload) {
    loading.value = true
    error.value = null
    try {
      const res: AuthResponse = await authService.login(payload)
      token.value = res.token
      user.value = res.user
      localStorage.setItem('sp_token', token.value)
      localStorage.setItem('sp_user', JSON.stringify(user.value))
      return true
    } catch (e: any) {
      error.value = e?.response?.data?.message || e?.message || 'Erreur de connexion'
      return false
    } finally {
      loading.value = false
    }
  }

  function logout() {
    token.value = null
    user.value = null
    localStorage.removeItem('sp_token')
    localStorage.removeItem('sp_user')
  }

  async function fetchCurrentUser() {
    if (!token.value) return null
    try {
      user.value = await authService.me()
      localStorage.setItem('sp_user', JSON.stringify(user.value))
      return user.value
    } catch {
      logout()
      return null
    }
  }

  return { token, user, loading, error, isAuthenticated, login, logout, fetchCurrentUser }
})
