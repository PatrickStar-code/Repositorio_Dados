import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { isAuthenticated } from '@/lib/auth'
import { serializeProjectCard } from '@/lib/serializers'
import { publicProjectWhere } from '@/lib/visibility'
import { slugify, normalizeUniqueNames } from '@/lib/slug'
import { invalidatePortfolioServerCache, getProjectsData, type ProjectListParams } from '@/lib/server-data'
import { publicCacheHeaders } from '@/lib/http-cache'

// GET /api/projects?category=&technology=&status=&search=&featured=&limit=&offset=
export async function GET(req: NextRequest) {
  const sp = new URL(req.url).searchParams
  const params: ProjectListParams = {}
  const category = sp.get('category')
  const technology = sp.get('technology')
  const status = sp.get('status')
  const search = sp.get('search')?.trim()
  if (category) params.category = category
  if (technology) params.technology = technology
  if (status) params.status = status
  if (search) params.search = search.slice(0, 100)
  if (sp.get('featured') === 'true') params.featured = true

  const limit = Number(sp.get('limit'))
  if (Number.isFinite(limit) && limit > 0) params.limit = Math.min(Math.floor(limit), 200)
  const offset = Number(sp.get('offset'))
  if (Number.isFinite(offset) && offset > 0) params.offset = Math.floor(offset)

  const includePrivate = await isAuthenticated()
  const projects = await getProjectsData(params, includePrivate)
  return NextResponse.json({ projects }, { headers: publicCacheHeaders(includePrivate) })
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
