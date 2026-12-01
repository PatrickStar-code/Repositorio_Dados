import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { isAuthenticated } from '@/lib/auth'
import { serializeProject } from '@/lib/serializers'
import { canReadProject } from '@/lib/visibility'

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

interface RouteParams {
  params: Promise<{ id: string }>
}

// GET full project detail by id
export async function GET(_req: NextRequest, { params }: RouteParams) {
  const { id } = await params
  const includePrivate = await isAuthenticated()

  const project = await db.project.findUnique({
    where: { id },
    include: {
      category: true,
      technologies: { include: { technology: true } },
      tags: { include: { tag: true } },
      activities: { orderBy: { createdAt: 'desc' }, take: 10 },
      apiEndpoints: { orderBy: { order: 'asc' } },
      studyMaterials: { orderBy: { createdAt: 'desc' } },
      excelFiles: { orderBy: { createdAt: 'desc' } },
      powerbiConfig: true,
      projectFiles: { orderBy: { createdAt: 'desc' } },
    },
  })

  if (!project) {
    return NextResponse.json({ error: 'Projeto não encontrado.' }, { status: 404 })
  }

  if (!canReadProject(project, includePrivate)) {
    return NextResponse.json({ error: 'Projeto privado.' }, { status: 403 })
  }

  return NextResponse.json({ project: serializeProject(project, includePrivate) })
}

export async function PUT(req: NextRequest, { params }: RouteParams) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }
  const { id } = await params
  try {
    const body = await req.json()
    const project = await db.project.findUnique({ where: { id } })
    if (!project) return NextResponse.json({ error: 'Projeto não encontrado.' }, { status: 404 })

    const {
      name,
      summary,
      description,
      categoryId,
      status,
      complexity,
      isPublic,
      isFeatured,
      isConfidential,
      githubUrl,
      demoUrl,
      externalUrl,
      coverImage,
      problem,
      objective,
      methodology,
      results,
      technologies,
      tags,
    } = body

    const updates: Record<string, unknown> = {}
    if (name !== undefined) updates.name = name
    if (summary !== undefined) updates.summary = summary
    if (description !== undefined) updates.description = description
    if (categoryId !== undefined) updates.categoryId = categoryId
    if (status !== undefined) updates.status = status
    if (complexity !== undefined) updates.complexity = complexity
    if (isPublic !== undefined) updates.isPublic = Boolean(isPublic)
    if (isFeatured !== undefined) updates.isFeatured = Boolean(isFeatured)
    if (isConfidential !== undefined) updates.isConfidential = Boolean(isConfidential)
    if (githubUrl !== undefined) updates.githubUrl = githubUrl || null
    if (demoUrl !== undefined) updates.demoUrl = demoUrl || null
    if (externalUrl !== undefined) updates.externalUrl = externalUrl || null
    if (coverImage !== undefined) updates.coverImage = coverImage || null
    if (problem !== undefined) updates.problem = problem || null
    if (objective !== undefined) updates.objective = objective || null
    if (methodology !== undefined) updates.methodology = methodology || null
    if (results !== undefined) updates.results = results || null

    if (technologies !== undefined) {
      await db.projectTechnology.deleteMany({ where: { projectId: id } })
      await db.projectTechnology.createMany({
        data: await Promise.all(
          (technologies as string[]).map(async (tName: string) => {
            const t = await db.technology.upsert({
              where: { slug: slugify(tName) },
              update: {},
              create: { name: tName, slug: slugify(tName) },
            })
            return { projectId: id, technologyId: t.id }
          }),
        ),
      })
    }

    if (tags !== undefined) {
      await db.projectTag.deleteMany({ where: { projectId: id } })
      await db.projectTag.createMany({
        data: await Promise.all(
          (tags as string[]).map(async (tName: string) => {
            const t = await db.tag.upsert({
              where: { slug: slugify(tName) },
              update: {},
              create: { name: tName, slug: slugify(tName) },
            })
            return { projectId: id, tagId: t.id }
          }),
        ),
      })
    }

    const updated = await db.project.update({ where: { id }, data: updates })

    const changedStatus = status !== undefined && status !== project.status
    await db.activity.create({
      data: {
        projectId: id,
        type: changedStatus ? 'status_changed' : 'updated',
        message: changedStatus
          ? `Status alterado para "${status}".`
          : `Projeto "${updated.name}" atualizado.`,
      },
    })

    return NextResponse.json({ project: { id: updated.id } })
  } catch (e) {
    console.error('Update project error:', e)
    return NextResponse.json({ error: 'Erro ao atualizar projeto.' }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: RouteParams) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }
  const { id } = await params
  try {
    const project = await db.project.findUnique({ where: { id } })
    if (!project) return NextResponse.json({ error: 'Projeto não encontrado.' }, { status: 404 })
    await db.project.delete({ where: { id } })
    return NextResponse.json({ ok: true })
  } catch (e) {
    console.error('Delete project error:', e)
    return NextResponse.json({ error: 'Erro ao excluir projeto.' }, { status: 500 })
  }
}
