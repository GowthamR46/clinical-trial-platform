export type UserRole = 'ADMIN' | 'TRIAL_MANAGER' | 'INVESTIGATOR' | 'PATIENT'

export interface AuthUser {
  id: string
  email: string
  firstName: string
  lastName: string
  role: UserRole
  isActive: boolean
}

export interface AuthState {
  user: AuthUser | null
  accessToken: string | null
  isAuthenticated: boolean
}

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload {
  firstName: string
  lastName: string
  email: string
  password: string
}

export interface ApiSuccess<T> {
  success: true
  data: T
  message?: string
}

export interface ApiError {
  success: false
  message: string
  errors?: Array<{ field?: string; message: string }>
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError
