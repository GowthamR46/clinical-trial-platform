import { prisma } from '../lib/prisma'

interface MissingDataIssue {
  type: 'MISSING_REQUIRED_FIELD' | 'OVERDUE_QUESTIONNAIRE' | 'PENDING_CONSENT' | 'MISSED_VISIT'
  priority: 'HIGH' | 'MEDIUM' | 'LOW'
  description: string
  entityType: string
  entityId: string
}

export async function getMonitoringSummary() {
  const [sites, submissions, overdueAssignments, pendingConsents, missedVisits] = await Promise.all([
    prisma.site.findMany({
      select: {
        id: true,
        siteCode: true,
        name: true,
        status: true,
        trial: { select: { trialCode: true } },
        _count: { select: { trialPatients: true } },
        trialPatients: {
          select: {
            visits: { select: { status: true } },
          },
        },
      },
    }),
    prisma.eCRFSubmission.findMany({
      where: { status: { in: ['DRAFT', 'SUBMITTED'] } },
      include: {
        template: { include: { fields: { where: { required: true } } } },
        responses: true,
        trialPatient: { select: { patient: { select: { participantId: true } } } },
      },
    }),
    prisma.questionnaireAssignment.findMany({
      where: { status: 'PENDING', dueDate: { lt: new Date() } },
      include: {
        questionnaire: { select: { title: true } },
        trialPatient: { select: { patient: { select: { participantId: true } } } },
      },
    }),
    prisma.consent.findMany({
      where: { status: { in: ['NOT_STARTED', 'IN_PROGRESS'] } },
      include: {
        trialPatient: { select: { patient: { select: { participantId: true } } } },
      },
    }),
    prisma.visit.findMany({
      where: { status: 'MISSED' },
      include: { trialPatient: { select: { patient: { select: { participantId: true } } } } },
    }),
  ])

  // Per-site rollup: visit completion rate as a proxy for "data health"
  const siteHealth = sites.map(
    (site: {
      id: string
      siteCode: string
      name: string
      status: string
      trial: { trialCode: string }
      _count: { trialPatients: number }
      trialPatients: Array<{ visits: Array<{ status: string }> }>
    }) => {
      const allVisits = site.trialPatients.flatMap((tp) => tp.visits)
      const completed = allVisits.filter((v) => v.status === 'COMPLETED').length
      const total = allVisits.length
      return {
        siteCode: site.siteCode,
        name: site.name,
        trialCode: site.trial.trialCode,
        status: site.status,
        patients: site._count.trialPatients,
        visitsCompleted: completed,
        visitsTotal: total,
        completionRate: total === 0 ? null : Math.round((completed / total) * 100),
      }
    }
  )

  // Rule-based missing-data detection
  const issues: MissingDataIssue[] = []
  let totalRequiredFields = 0
  let missingRequiredFields = 0

  for (const sub of submissions) {
    for (const field of sub.template.fields) {
      totalRequiredFields++
      const response = sub.responses.find((r: { fieldId: string; value: string | null }) => r.fieldId === field.id)
      const isMissing = !response || response.value === null || response.value === ''
      if (isMissing) {
        missingRequiredFields++
        issues.push({
          type: 'MISSING_REQUIRED_FIELD',
          priority: 'HIGH',
          description: `${sub.trialPatient.patient.participantId} — "${field.label}" is required but not filled in ${sub.template.name}`,
          entityType: 'ECRFSubmission',
          entityId: sub.id,
        })
      }
    }
  }

  for (const a of overdueAssignments) {
    issues.push({
      type: 'OVERDUE_QUESTIONNAIRE',
      priority: 'MEDIUM',
      description: `${a.trialPatient.patient.participantId} — "${a.questionnaire.title}" is overdue`,
      entityType: 'QuestionnaireAssignment',
      entityId: a.id,
    })
  }

  for (const c of pendingConsents) {
    issues.push({
      type: 'PENDING_CONSENT',
      priority: c.status === 'NOT_STARTED' ? 'HIGH' : 'MEDIUM',
      description: `${c.trialPatient.patient.participantId} — consent is ${c.status.toLowerCase().replace('_', ' ')}`,
      entityType: 'Consent',
      entityId: c.trialPatientId,
    })
  }

  for (const v of missedVisits) {
    issues.push({
      type: 'MISSED_VISIT',
      priority: 'LOW',
      description: `${v.trialPatient.patient.participantId} — missed visit "${v.name}"`,
      entityType: 'Visit',
      entityId: v.id,
    })
  }

  const priorityOrder = { HIGH: 0, MEDIUM: 1, LOW: 2 }
  issues.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority])

  const dataHealthPercentage =
    totalRequiredFields === 0
      ? 100
      : Math.round(((totalRequiredFields - missingRequiredFields) / totalRequiredFields) * 100)

  return {
    siteHealth,
    dataHealth: {
      percentage: dataHealthPercentage,
      totalRequiredFields,
      missingRequiredFields,
    },
    issues,
    issueCounts: {
      high: issues.filter((i) => i.priority === 'HIGH').length,
      medium: issues.filter((i) => i.priority === 'MEDIUM').length,
      low: issues.filter((i) => i.priority === 'LOW').length,
    },
  }
}
