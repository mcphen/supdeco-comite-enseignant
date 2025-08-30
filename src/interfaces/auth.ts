export interface User {
  id: number
  name: string
  email: string
  role?: string
}

export interface LoginPayload {
  email: string
  password: string
    plateforme?: string
}

export interface AuthResponse {
  token: string
  token_type?: string
  user: User
}
