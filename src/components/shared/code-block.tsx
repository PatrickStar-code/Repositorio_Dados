'use client'

import { useState } from 'react'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { Check, Copy } from 'lucide-react'
import { cn } from '@/lib/utils'

const LANG_MAP: Record<string, string> = {
  python: 'python',
  py: 'python',
  sql: 'sql',
  json: 'json',
  javascript: 'javascript',
  js: 'javascript',
  typescript: 'typescript',
  ts: 'typescript',
  bash: 'bash',
  sh: 'bash',
  yaml: 'yaml',
  markdown: 'markdown',
  text: 'text',
}

export function CodeBlock({
  code,
  language = 'text',
  title,
  className,
  maxHeight = '24rem',
}: {
  code: string
  language?: string
  title?: string
  className?: string
  maxHeight?: string
}) {
  const [copied, setCopied] = useState(false)
  const lang = LANG_MAP[language.toLowerCase()] || 'text'

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      /* ignore */
    }
  }

  return (
    <div className={cn('overflow-hidden rounded-lg border border-border/60 bg-[#282c34]', className)}>
      <div className="flex items-center justify-between border-b border-white/10 px-3 py-1.5">
        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            <span className="h-2 w-2 rounded-full bg-rose-400/70" />
            <span className="h-2 w-2 rounded-full bg-amber-400/70" />
            <span className="h-2 w-2 rounded-full bg-emerald-400/70" />
          </div>
          {title && <span className="ml-2 text-[11px] font-medium text-white/60">{title}</span>}
        </div>
        <button
          onClick={copy}
          className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-white/50 transition-colors hover:bg-white/10 hover:text-white/80"
          aria-label="Copiar código"
        >
          {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
          {copied ? 'Copiado' : 'Copiar'}
        </button>
      </div>
      <div className="overflow-auto text-xs" style={{ maxHeight }}>
        <SyntaxHighlighter
          language={lang}
          style={oneDark}
          customStyle={{
            margin: 0,
            background: 'transparent',
            padding: '0.875rem 1rem',
            fontSize: '0.75rem',
            lineHeight: 1.6,
          }}
          codeTagProps={{ style: { fontFamily: 'var(--font-geist-mono), monospace' } }}
        >
          {code}
        </SyntaxHighlighter>
      </div>
    </div>
  )
}
