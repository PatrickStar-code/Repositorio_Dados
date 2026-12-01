import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { isAuthenticated } from '@/lib/auth'
import { serializeProjectCard } from '@/lib/serializers'
import { publicProjectWhere } from '@/lib/visibility'

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

// GET /api/projects?category=&technology=&status=&search=&featured=&limit=
export async function GET(req: NextRequest) {
  const url = new URL(req.url)
  const category = url.searchParams.get('category')
  const technology = url.searchParams.get('technology')
  const status = url.searchParams.get('status')
  const search = url.searchParams.get('search')?.trim()
  const featured = url.searchParams.get('featured')
  const includePrivate = await isAuthenticated()

  const where: Record<string, unknown> = {}
  if (!includePrivate) Object.assign(where, publicProjectWhere)
  if (category) where.category = { slug: category }
  if (status) where.status = status
  if (featured === 'true') where.isFeatured = true
  if (technology) where.technologies = { some: { technology: { slug: technology } } }
  if (search) {
    where.OR = [
      { name: { contains: search } },
      { summary: { contains: search } },
      { description: { contains: search } },
    ]
  }

  const projects = await db.project.findMany({
    where,
    include: {
      category: true,
      technologies: { include: { technology: true } },
      tags: { include: { tag: true } },
    },
    orderBy: { updatedAt: 'desc' },
  })

  return NextResponse.json({ projects: projects.map(serializeProjectCard) })
}

export async function POST(req: NextRequest) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }
  try {
    const body = await req.json()
    const {
      name,
      summary,
      description,
      categoryId,
      status = 'in_progress',
      complexity = 'medium',
      isPublic = true,
      isFeatured = false,
      isConfidential = false,
      githubUrl,
      demoUrl,
      externalUrl,
      coverImage,
      problem,
      objective,
      methodology,
      results,
      technologies = [],
      tags = [],
    } = body

    if (!name || !summary || !description || !categoryId) {
      return NextResponse.json({ error: 'Campos obrigatórios ausentes.' }, { status: 400 })
    }

    const category = await db.category.findUnique({ where: { id: categoryId } })
    if (!category) return NextResponse.json({ error: 'Categoria inválida.' }, { status: 400 })

    const slug = slugify(name) + '-' + Math.random().toString(36).slice(2, 6)

    const project = await db.project.create({
      data: {
        name,
        slug,
        summary,
        description,
        categoryId,
        status,
        complexity,
        isPublic: Boolean(isPublic),
        isFeatured: Boolean(isFeatured),
        isConfidential: Boolean(isConfidential),
        githubUrl: githubUrl || null,
        demoUrl: demoUrl || null,
        externalUrl: externalUrl || null,
        coverImage: coverImage || null,
        problem: problem || null,
        objective: objective || null,
        methodology: methodology || null,
        results: results || null,
        technologies: {
          create: await Promise.all(
            (technologies as string[]).map(async (name) => {
              const t = await db.technology.upsert({
                where: { slug: slugify(name) },
                update: {},
                create: { name, slug: slugify(name) },
              })
              return { technologyId: t.id }
            }),
          ),
        },
        tags: {
          create: await Promise.all(
            (tags as string[]).map(async (name) => {
              const t = await db.tag.upsert({
                where: { slug: slugify(name) },
                update: {},
                create: { name, slug: slugify(name) },
              })
              return { tagId: t.id }
            }),
          ),
        },
      },
    })

    await db.activity.create({
      data: {
        projectId: project.id,
        type: 'created',
        message: `Projeto "${name}" criado em ${category.name}.`,
      },
    })

    return NextResponse.json({ project: { id: project.id, slug: project.slug } }, { status: 201 })
  } catch (e) {
    console.error('Create project error:', e)
    return NextResponse.json({ error: 'Erro ao criar projeto.' }, { status: 500 })
  }
}
