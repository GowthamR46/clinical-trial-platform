import { prisma } from '../lib/prisma'

export async function getReportsSummary() {
  const [
    trials,
    visitStatusGroups,
    ecrfStatusGroups,
    documentStatusGroups,
    assignmentStatusGroups,
    consentStatusGroups,
  ] = await Promise.all([
    prisma.trial.findMany({
      select: {
        trialCode: true,
        name: true,
        status: true,
        _count: { select: { sites: true, patients: true } },
      },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.visit.groupBy({ by: ['status'], _count: true }),
    prisma.eCRFSubmission.groupBy({ by: ['status'], _count: true }),
    prisma.document.groupBy({ by: ['status'], _count: true }),
    prisma.questionnaireAssignment.groupBy({ by: ['status'], _count: true }),
    prisma.consent.groupBy({ by: ['status'], _count: true }),
  ])

  function toCountMap(groups: Array<{ status: string; _count: number }>) {
    return Object.fromEntries(groups.map((g) => [g.status, g._count]))
  }

  return {
    trialEnrollment: trials.map(
      (t: {
        trialCode: string
        name: string
        status: string
        _count: { sites: number; patients: number }
      }) => ({
        trialCode: t.trialCode,
        name: t.name,
        status: t.status,
        sites: t._count.sites,
        patients: t._count.patients,
      })
    ),
    visitStatusBreakdown: toCountMap(visitStatusGroups as never),
    ecrfStatusBreakdown: toCountMap(ecrfStatusGroups as never),
    documentStatusBreakdown: toCountMap(documentStatusGroups as never),
    questionnaireStatusBreakdown: toCountMap(assignmentStatusGroups as never),
    consentStatusBreakdown: toCountMap(consentStatusGroups as never),
  }
}
