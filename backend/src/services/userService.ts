import bcrypt from 'bcryptjs'
import { prisma } from '../lib/prisma'
import { AppError } from '../utils/AppError'
import type { CreateUserInput, UpdateUserInput, ListUsersQuery } from '../validators/userValidators'

const PUBLIC_USER_SELECT = {
  id: true,
  email: true,
  firstName: true,
  lastName: true,
  role: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
} as const

export async function listUsers(query: ListUsersQuery) {
  const { search, role, isActive, page, pageSize } = query

  const where = {
    ...(role ? { role } : {}),
    ...(isActive !== undefined ? { isActive } : {}),
    ...(search
      ? {
          OR: [
            { firstName: { contains: search, mode: 'insensitive' as const } },
            { lastName: { contains: search, mode: 'insensitive' as const } },
            { email: { contains: search, mode: 'insensitive' as const } },
          ],
        }
      : {}),
  }

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: PUBLIC_USER_SELECT,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.user.count({ where }),
  ])

  return { users, total, page, pageSize, totalPages: Math.ceil(total / pageSize) }
}

export async function getUserById(id: string) {
  const user = await prisma.user.findUnique({ where: { id }, select: PUBLIC_USER_SELECT })
  if (!user) {
    throw AppError.notFound('User not found')
  }
  return user
}

export async function createStaffUser(input: CreateUserInput) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } })
  if (existing) {
    throw AppError.conflict('An account with this email already exists')
  }

  const passwordHash = await bcrypt.hash(input.password, 12)

  const user = await prisma.user.create({
    data: {
      email: input.email,
      passwordHash,
      firstName: input.firstName,
      lastName: input.lastName,
      role: input.role,
    },
    select: PUBLIC_USER_SELECT,
  })

  if (input.role === 'INVESTIGATOR') {
    await prisma.investigator.create({ data: { userId: user.id } })
  }

  return user
}

export async function updateUser(id: string, input: UpdateUserInput) {
  const existing = await prisma.user.findUnique({ where: { id } })
  if (!existing) {
    throw AppError.notFound('User not found')
  }

  const user = await prisma.user.update({
    where: { id },
    data: input,
    select: PUBLIC_USER_SELECT,
  })

  return user
}

export async function setUserActive(id: string, isActive: boolean) {
  const existing = await prisma.user.findUnique({ where: { id } })
  if (!existing) {
    throw AppError.notFound('User not found')
  }

  return prisma.user.update({
    where: { id },
    data: { isActive },
    select: PUBLIC_USER_SELECT,
  })
}
