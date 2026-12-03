import { api } from '@/lib/api'
import type { ApiResponse } from '@/types/auth'
import type { ManagedUser, ListUsersResult, CreateStaffUserPayload } from '@/types/user'

export async function listUsers(): Promise<ListUsersResult> {
  const { data } = await api.get<ApiResponse<ListUsersResult>>('/users')
  if (!data.success) throw new Error(data.message)
  return data.data
}

export async function createStaffUser(payload: CreateStaffUserPayload): Promise<ManagedUser> {
  const { data } = await api.post<ApiResponse<{ user: ManagedUser }>>('/users', payload)
  if (!data.success) throw new Error(data.message)
  return data.data.user
}

export async function setUserActive(id: string, isActive: boolean): Promise<ManagedUser> {
  const { data } = await api.post<ApiResponse<{ user: ManagedUser }>>(
    `/users/${id}/${isActive ? 'activate' : 'deactivate'}`
  )
  if (!data.success) throw new Error(data.message)
  return data.data.user
}
