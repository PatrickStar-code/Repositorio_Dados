import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { isAuthenticated } from '@/lib/auth'
import { serializeProjectCard } from '@/lib/serializers'
import { publicProjectWhere } from '@/lib/visibility'
import { slugify, normalizeUniqueNames } from '@/lib/slug'
import { invalidatePortfolioServerCache } from '@/lib/server-data'

// GET /api/projects?category=&technology=&status=&search=&featured=&limit=&offset=
export async function GET(req: NextRequest) {
  const url = new URL(req.url)
  const category = url.searchParams.get('category')
  const technology = url.searchParams.get('technology')
  const status = url.searchParams.get('status')
  const search = url.searchParams.get('search')?.trim()
  const featured = url.searchParams.get('featured')
  const rawLimit = url.searchParams.get('limit')
  const rawOffset = url.searchParams.get('offset')
  const includePrivate = await isAuthenticated()

  const where: Record<string, unknown> = {}
  if (!includePrivate) Object.assign(where, publicProjectWhere)
  if (category === 'featured') where.isFeatured = true
  else if (category) where.category = { slug: category }
  if (status) where.status = status
  if (featured === 'true') where.isFeatured = true
  if (technology) where.technologies = { some: { technology: { slug: technology } } }
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { summary: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
    ]
  }

  const parsedLimit = rawLimit ? Number(rawLimit) : null
  const take = parsedLimit && Number.isFinite(parsedLimit) ? Math.max(1, Math.min(parsedLimit, 200)) : undefined
  const parsedOffset = rawOffset ? Number(rawOffset) : null
  const skip = parsedOffset && Number.isFinite(parsedOffset) && parsedOffset > 0 ? Math.floor(parsedOffset) : undefined

  const projects = await db.project.findMany({
    where,
    select: {
      id: true,
      name: true,
      slug: true,
      summary: true,
      categoryId: true,
      coverImage: true,
      status: true,
      complexity: true,
      isPublic: true,
      isFeatured: true,
      isConfidential: true,
      githubUrl: true,
      demoUrl: true,
      createdAt: true,
      updatedAt: true,
      category: { select: { id: true, name: true, slug: true, icon: true } },
      technologies: { select: { technology: { select: { id: true, name: true, slug: true, color: true } } } },
      tags: { select: { tag: { select: { id: true, name: true, slug: true } } } },
    },
    orderBy: { updatedAt: 'desc' },
    take,
    skip,
  })

  return NextResponse.json({
    projects: projects.map((p) => ({
      ...p,
      technologies: p.technologies.map((t) => t.technology),
      tags: p.tags.map((t) => t.tag),
    })),
  })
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

    const cleanName = typeof name === 'string' ? name.trim() : ''
    const cleanSummary = typeof summary === 'string' ? summary.trim() : ''
    const cleanDescription = typeof description === 'string' ? description.trim() : ''

    if (!cleanName || !cleanSummary || !cleanDescription || !categoryId) {
      return NextResponse.json({ error: 'Campos obrigatórios ausentes.' }, { status: 400 })
    }

    const baseSlug = slugify(cleanName)
    if (!baseSlug) {
      return NextResponse.json({ error: 'Nome do projeto inválido.' }, { status: 400 })
    }

    const category = await db.category.findUnique({ where: { id: categoryId } })
    if (!category) return NextResponse.json({ error: 'Categoria inválida.' }, { status: 400 })

    const slug = `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`
    const uniqueTechs = normalizeUniqueNames(technologies)
    const uniqueTags = normalizeUniqueNames(tags)

    const techRecords = await Promise.all(
      uniqueTechs.map((t) =>
        db.technology.upsert({
          where: { slug: t.slug },
          update: {},
          create: { name: t.name, slug: t.slug },
        }),
      ),
    )
    const tagRecords = await Promise.all(
      uniqueTags.map((t) =>
        db.tag.upsert({
          where: { slug: t.slug },
          update: {},
          create: { name: t.name, slug: t.slug },
        }),
      ),
    )

    const project = await db.project.create({
      data: {
        name: cleanName,
        slug,
        summary: cleanSummary,
        description: cleanDescription,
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
          create: techRecords.map((t) => ({ technologyId: t.id })),
        },
        tags: {
          create: tagRecords.map((t) => ({ tagId: t.id })),
        },
      },
      include: {
        category: true,
        technologies: { include: { technology: true } },
        tags: { include: { tag: true } },
      },
    })

    await db.activity.create({
      data: {
        projectId: project.id,
        type: 'created',
        message: `Projeto "${cleanName}" criado em ${category.name}.`,
      },
    })

    invalidatePortfolioServerCache()
    return NextResponse.json({ project: serializeProjectCard(project) }, { status: 201 })
  } catch (e) {
    console.error('Create project error:', e)
    return NextResponse.json({ error: 'Erro ao criar projeto.' }, { status: 500 })
  }
}
