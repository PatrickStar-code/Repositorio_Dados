import type { Project } from '@prisma/client'
import { db } from '@/lib/db'

/** The only project state that anonymous visitors may read. */
export const publicProjectWhere = {
  isPublic: true,
  isConfidential: false,
} as const

export function canReadProject(project: Pick<Project, 'isPublic' | 'isConfidential'>, isAuthenticated: boolean) {
  return isAuthenticated || (project.isPublic && !project.isConfidential)
}

export async function projectIsReadable(projectId: string, isAuthenticated: boolean) {
  const project = await db.project.findUnique({
    where: { id: projectId },
    select: { isPublic: true, isConfidential: true },
  })
  return project !== null && canReadProject(project, isAuthenticated)
}
