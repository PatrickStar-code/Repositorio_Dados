import { z } from 'zod'
import { extractPowerBiEmbedUrl } from './github.ts'

const optionalHttpUrl = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (!val) return true
      try {
        const u = new URL(val)
        return u.protocol === 'http:' || u.protocol === 'https:'
      } catch {
        return false
      }
    },
    { message: 'Informe uma URL válida (http:// ou https://).' },
  )

export const projectFormSchema = z.object({
  name: z.string().trim().min(1, 'Nome é obrigatório.'),
  summary: z.string().trim().min(1, 'Resumo é obrigatório.'),
  description: z.string().trim().min(1, 'Descrição é obrigatória.'),
  categoryId: z.string().min(1, 'Selecione uma categoria.'),
  status: z.enum(['in_progress', 'completed', 'paused', 'planned']),
  complexity: z.enum(['low', 'medium', 'high', 'expert']),
  isPublic: z.boolean(),
  isFeatured: z.boolean(),
  isConfidential: z.boolean(),
  githubUrl: optionalHttpUrl,
  demoUrl: optionalHttpUrl,
  externalUrl: optionalHttpUrl,
  coverImage: optionalHttpUrl,
  problem: z.string(),
  objective: z.string(),
  methodology: z.string(),
  results: z.string(),
  technologies: z.array(z.string()),
  tags: z.array(z.string()),
})

export type ProjectFormValues = z.infer<typeof projectFormSchema>

export const PROJECT_FORM_DEFAULTS: ProjectFormValues = {
  name: '',
  summary: '',
  description: '',
  categoryId: '',
  status: 'in_progress',
  complexity: 'medium',
  isPublic: true,
  isFeatured: false,
  isConfidential: false,
  githubUrl: '',
  demoUrl: '',
  externalUrl: '',
  coverImage: '',
  problem: '',
  objective: '',
  methodology: '',
  results: '',
  technologies: [],
  tags: [],
}

export const adminLoginSchema = z.object({
  username: z.string().trim().min(1, 'Informe o usuário.'),
  password: z.string().min(1, 'Informe a senha.'),
})

export type AdminLoginValues = z.infer<typeof adminLoginSchema>

export const powerBiFormSchema = z.object({
  embedUrl: z
    .string()
    .trim()
    .min(1, 'URL de incorporação é obrigatória.')
    .transform((v) => extractPowerBiEmbedUrl(v))
    .refine(
      (v) => {
        try {
          const u = new URL(v)
          return u.protocol === 'https:' || u.protocol === 'http:'
        } catch {
          return false
        }
      },
      { message: 'Informe uma URL válida ou snippet <iframe> do Power BI.' },
    ),
  accessType: z.enum(['public', 'authenticated']),
  description: z.string(),
  kpis: z
    .string()
    .refine(
      (val) => {
        if (!val.trim()) return true
        try {
          return Array.isArray(JSON.parse(val))
        } catch {
          return false
        }
      },
      { message: 'KPIs deve ser um array JSON válido ou ficar em branco.' },
    ),
})

export type PowerBiFormValues = z.infer<typeof powerBiFormSchema>
