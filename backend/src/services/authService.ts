import bcrypt from 'bcryptjs'
import { prisma } from '../lib/prisma'
import { AppError } from '../utils/AppError'
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/tokens'
import type { RegisterInput, LoginInput } from '../validators/authValidators'

const PUBLIC_USER_SELECT = {
  id: true,
  email: true,
  firstName: true,
  lastName: true,
  role: true,
  isActive: true,
} as const

async function generateParticipantId(): Promise<string> {
  const count = await prisma.patient.count()
  return `P-${1001 + count}`
}

export async function registerPatient(input: RegisterInput) {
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
      role: 'PATIENT',
      patientProfile: {
        create: { participantId: await generateParticipantId() },
      },
    },
    select: PUBLIC_USER_SELECT,
  })

  return issueSessionFor(user)
}

export async function login(input: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } })

  if (!user || !user.isActive) {
    throw AppError.unauthorized('Invalid email or password')
  }

  const passwordMatches = await bcrypt.compare(input.password, user.passwordHash)
  if (!passwordMatches) {
    throw AppError.unauthorized('Invalid email or password')
  }

  const { passwordHash: _omit, ...publicUser } = user
  return issueSessionFor(publicUser)
}

export async function refreshSession(refreshToken: string) {
  let payload
  try {
    payload = verifyRefreshToken(refreshToken)
  } catch {
    throw AppError.unauthorized('Invalid or expired refresh token')
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: PUBLIC_USER_SELECT,
  })

  if (!user || !user.isActive) {
    throw AppError.unauthorized('Account no longer active')
  }

  return issueSessionFor(user)
}

export async function getCurrentUser(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: PUBLIC_USER_SELECT,
  })
  if (!user) {
    throw AppError.notFound('User not found')
  }
  return user
}

export async function updateOwnProfile(
  userId: string,
  input: { firstName?: string; lastName?: string }
) {
  const user = await prisma.user.update({
    where: { id: userId },
    data: input,
    select: PUBLIC_USER_SELECT,
  })
  return user
}

export async function changeOwnPassword(
  userId: string,
  input: { currentPassword: string; newPassword: string }
) {
  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user) {
    throw AppError.notFound('User not found')
  }

  const matches = await bcrypt.compare(input.currentPassword, user.passwordHash)
  if (!matches) {
    throw AppError.badRequest('Current password is incorrect')
  }

  const passwordHash = await bcrypt.hash(input.newPassword, 12)
  await prisma.user.update({ where: { id: userId }, data: { passwordHash } })
}

function issueSessionFor(user: {
  id: string
  email: string
  firstName: string
  lastName: string
  role: 'ADMIN' | 'TRIAL_MANAGER' | 'INVESTIGATOR' | 'PATIENT'
  isActive: boolean
}) {
  const accessToken = signAccessToken({ sub: user.id, role: user.role })
  const refreshToken = signRefreshToken({ sub: user.id, role: user.role })
  return { user, accessToken, refreshToken }
}
