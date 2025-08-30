import http from '@/api/http'
import type { AuthResponse, LoginPayload, User } from '@/interfaces/auth'

export const authService = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    // Adapter pour la plateforme "comite-enseignant"
    payload.plateforme = 'comite-enseignant'
    const { data } = await http.post<any>('/login', payload)

    // Le backend renvoie { token, token_type, user: { id, email, lastName, firstName, role }, personnel: { nom, prenom, ... } }
    const mappedUser: User = {
      id: data?.user?.id,
      email: data?.user?.email,
      name: `${data?.personnel?.prenom ?? data?.user?.firstName ?? ''} ${data?.personnel?.nom ?? data?.user?.lastName ?? ''}`.trim(),
      role: data?.user?.role
    }

    const response: AuthResponse = {
      token: data?.token,
      token_type: data?.token_type,
      user: mappedUser
    }

    return response
  },
  async me(): Promise<User> {
    const { data } = await http.get<User>('/auth/me')
    return data
  },
  async logout(): Promise<void> {
    try { await http.post('/auth/logout') } catch {}
  }
}
