import bcrypt from 'bcryptjs'
import { prisma } from '../src/lib/prisma'

async function main() {
  const passwordHash = await bcrypt.hash('Password123!', 10)

  const admin = await prisma.user.upsert({
    where: { email: 'admin@ctms.dev' },
    update: {},
    create: {
      email: 'admin@ctms.dev',
      passwordHash,
      firstName: 'Gowtham',
      lastName: 'R',
      role: 'ADMIN',
    },
  })

  const trialManagerUser = await prisma.user.upsert({
    where: { email: 'manager@ctms.dev' },
    update: {},
    create: {
      email: 'manager@ctms.dev',
      passwordHash,
      firstName: 'Tamil',
      lastName: 'R',
      role: 'TRIAL_MANAGER',
    },
  })

  const investigatorUser = await prisma.user.upsert({
    where: { email: 'investigator@ctms.dev' },
    update: {},
    create: {
      email: 'investigator@ctms.dev',
      passwordHash,
      firstName: 'Bharani',
      lastName: 'Dharan',
      role: 'INVESTIGATOR',
    },
  })

  const investigator = await prisma.investigator.upsert({
    where: { userId: investigatorUser.id },
    update: {},
    create: {
      userId: investigatorUser.id,
      licenseNumber: 'INV-001',
      department: 'Cardiology',
    },
  })

  const patientUser = await prisma.user.upsert({
    where: { email: 'patient@ctms.dev' },
    update: {},
    create: {
      email: 'patient@ctms.dev',
      passwordHash,
      firstName: 'Jagankuamar',
      lastName: 'R',
      role: 'PATIENT',
    },
  })

  const patient = await prisma.patient.upsert({
    where: { userId: patientUser.id },
    update: {},
    create: {
      userId: patientUser.id,
      participantId: 'P-1001',
    },
  })

  const trial = await prisma.trial.upsert({
    where: { trialCode: 'CT-001' },
    update: {},
    create: {
      trialCode: 'CT-001',
      name: 'Cardiovascular Outcomes Study',
      description: 'A fictional prototype trial evaluating a cardiovascular intervention.',
      sponsor: 'Fictional Pharma Sciences',
      phase: 'PHASE_3',
      status: 'ACTIVE',
      startDate: new Date('2026-01-15'),
      trialManagerId: trialManagerUser.id,
    },
  })

  const site = await prisma.site.upsert({
    where: { siteCode: 'BLR-001' },
    update: {},
    create: {
      siteCode: 'BLR-001',
      name: 'Bengaluru Cardiac Research Center',
      location: 'Bengaluru, Karnataka',
      status: 'ACTIVE',
      trialId: trial.id,
      investigatorId: investigator.id,
    },
  })

  await prisma.trialPatient.upsert({
    where: { trialId_patientId: { trialId: trial.id, patientId: patient.id } },
    update: {},
    create: {
      trialId: trial.id,
      patientId: patient.id,
      siteId: site.id,
      investigatorId: investigator.id,
      status: 'ENROLLED',
    },
  })

  console.log('✅ Seed data created:', {
    admin: admin.email,
    trialManager: trialManagerUser.email,
    investigator: investigatorUser.email,
    patient: patientUser.email,
    trial: trial.trialCode,
    site: site.siteCode,
  })
}

main()
  .catch((err) => {
    console.error('❌ Seed failed:', err)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
