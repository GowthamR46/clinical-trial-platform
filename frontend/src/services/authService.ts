import { api } from '@/lib/api'
import type { AuthUser, LoginPayload, RegisterPayload, ApiResponse } from '@/types/auth'

interface LoginResponseData {
  user: AuthUser
  accessToken: string
}

export async function login(payload: LoginPayload) {
  const { data } = await api.post<ApiResponse<LoginResponseData>>('/auth/login', payload)
  if (!data.success) {
    throw new Error(data.message)
  }
  return data.data
}

export async function register(payload: RegisterPayload) {
  const { data } = await api.post<ApiResponse<LoginResponseData>>('/auth/register', payload)
  if (!data.success) {
    throw new Error(data.message)
  }
  return data.data
}

export async function fetchMe() {
  const { data } = await api.get<ApiResponse<{ user: AuthUser }>>('/auth/me')
  if (!data.success) {
    throw new Error(data.message)
  }
  return data.data.user
}

export async function updateProfile(payload: { firstName: string; lastName: string }) {
  const { data } = await api.patch<ApiResponse<{ user: AuthUser }>>('/auth/me', payload)
  if (!data.success) {
    throw new Error(data.message)
  }
  return data.data.user
}

export async function changePassword(payload: { currentPassword: string; newPassword: string }) {
  const { data } = await api.post<ApiResponse<null>>('/auth/change-password', payload)
  if (!data.success) {
    throw new Error(data.message)
  }
}

export async function logout() {
  try {
    await api.post('/auth/logout')
  } catch {
    // Best-effort — client-side session clears regardless via the store.
  }
}

/** Extracts a readable message from an axios error's API error envelope. */
export function getApiErrorMessage(error: unknown, fallback = 'Something went wrong'): string {
  if (error && typeof error === 'object' && 'response' in error) {
    const response = (error as { response?: { data?: ApiResponse<unknown> } }).response
    if (response?.data && response.data.success === false) {
      const firstFieldError = response.data.errors?.[0]?.message
      return firstFieldError ?? response.data.message ?? fallback
    }
  }
  if (error instanceof Error) return error.message
  return fallback
}
