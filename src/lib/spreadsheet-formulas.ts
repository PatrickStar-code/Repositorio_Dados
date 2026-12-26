import type { SpreadsheetCell, SpreadsheetSheet, SpreadsheetWorkbook } from './types.ts'

export interface NumberFormatHint {
  prefix: string
  suffix: string
  style: 'us' | 'br' | 'plain'
  decimals: number
}

/** Converts Excel column letters (e.g. "A", "Z", "AA") to 0-based index. */
export function columnLettersToIndex(letters: string): number {
  let result = 0
  const upper = letters.toUpperCase()
  for (let i = 0; i < upper.length; i++) {
    result = result * 26 + (upper.charCodeAt(i) - 64)
  }
  return result - 1
}

/** Parses formatted numbers such as "R$ 12,500.00", "R$ 12.500,00", "15%", "-42.5". */
export function parseNumericValue(raw: string | undefined | null): { value: number; format?: NumberFormatHint } | null {
  if (raw == null) return null
  const trimmed = raw.trim()
  if (!trimmed) return null

  let prefix = ''
  let suffix = ''
  let body = trimmed

  const prefixMatch = body.match(/^(R\$\s*|\$\s*|€\s*|£\s*)/)
  if (prefixMatch) {
    prefix = prefixMatch[1]
    body = body.slice(prefix.length).trim()
  }

  let isPercent = false
  if (body.endsWith('%')) {
    isPercent = true
    suffix = '%'
    body = body.slice(0, -1).trim()
  }

  // Strip inner whitespace (e.g. "1 200,00")
  body = body.replace(/\s+/g, '')
  if (!/^[+-]?[\d.,]+$/.test(body)) return null

  const lastDot = body.lastIndexOf('.')
  const lastComma = body.lastIndexOf(',')

  let normalized = body
  let style: NumberFormatHint['style'] = 'plain'
  let decimals = 0

  if (lastDot !== -1 && lastComma !== -1) {
    if (lastDot > lastComma) {
      // US format: 12,500.00
      style = 'us'
      decimals = body.length - lastDot - 1
      normalized = body.replace(/,/g, '')
    } else {
      // PT-BR format: 12.500,00
      style = 'br'
      decimals = body.length - lastComma - 1
      normalized = body.replace(/\./g, '').replace(',', '.')
    }
  } else if (lastComma !== -1) {
    const afterComma = body.length - lastComma - 1
    if (afterComma === 3 && (body.match(/,/g)?.length ?? 0) >= 1 && !prefix && body.length > 4) {
      // Thousands separator like 12,500
      style = 'us'
      normalized = body.replace(/,/g, '')
    } else {
      // Decimal comma like 12,50
      style = 'br'
      decimals = afterComma
      normalized = body.replace(',', '.')
    }
  } else if (lastDot !== -1) {
    const afterDot = body.length - lastDot - 1
    if ((body.match(/\./g)?.length ?? 0) > 1) {
      // Multiple dots => PT-BR thousands: 1.200.000
      style = 'br'
      normalized = body.replace(/\./g, '')
    } else {
      style = 'us'
      decimals = afterDot
    }
  }

  const num = Number(normalized)
  if (!Number.isFinite(num)) return null
  return {
    value: isPercent ? num / 100 : num,
    format: prefix || suffix || style !== 'plain' ? { prefix, suffix, style, decimals } : undefined,
  }
}

function formatComputedNumber(value: number, hint?: NumberFormatHint): string {
  if (!Number.isFinite(value)) return '#NUM!'
  const cleaned = Math.abs(value) < 1e-12 ? 0 : value

  if (hint?.suffix === '%') {
    const pct = cleaned * 100
    const d = hint.decimals || 2
    const formatted =
      hint.style === 'br'
        ? pct.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d })
        : pct.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })
    return `${formatted}%`
  }

  if (hint && (hint.prefix || hint.style !== 'plain')) {
    const d = hint.decimals
    const locale = hint.style === 'br' ? 'pt-BR' : 'en-US'
    const formatted = cleaned.toLocaleString(locale, {
      minimumFractionDigits: d,
      maximumFractionDigits: d,
    })
    return `${hint.prefix}${formatted}${hint.suffix}`
  }

  if (Number.isInteger(cleaned)) return String(cleaned)
  return String(Number(cleaned.toFixed(6)))
}

type EvalResult = { value: number | string; format?: NumberFormatHint; error?: string }

function normalizeFunctionName(name: string): string {
  return name
    .trim()
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function splitTopLevelArgs(argsStr: string): string[] {
  const args: string[] = []
  let depth = 0
  let inQuotes = false
  let current = ''
  for (let i = 0; i < argsStr.length; i++) {
    const ch = argsStr[i]
    if (ch === '"') {
      inQuotes = !inQuotes
      current += ch
    } else if (!inQuotes && ch === '(') {
      depth++
      current += ch
    } else if (!inQuotes && ch === ')') {
      depth--
      current += ch
    } else if (!inQuotes && depth === 0 && (ch === ',' || ch === ';')) {
      args.push(current.trim())
      current = ''
    } else {
      current += ch
    }
  }
  if (current.trim() !== '' || args.length > 0) {
    args.push(current.trim())
  }
  return args
}

const CELL_REF_RE = /^(?:(?:'([^']+)'|([A-Za-z0-9_]+))!)?\$?([A-Za-z]{1,3})\$?(\d+)$/
const RANGE_REF_RE = /^(?:(?:'([^']+)'|([A-Za-z0-9_]+))!)?\$?([A-Za-z]{1,3})\$?(\d+):\$?([A-Za-z]{1,3})\$?(\d+)$/

/**
 * Evaluates all formulas across a SpreadsheetWorkbook, resolving cell references,
 * ranges, cross-sheet refs, and chained dependencies with cycle protection.
 */
export function evaluateWorkbookFormulas(workbook: SpreadsheetWorkbook): SpreadsheetWorkbook {
  const sheetByName = new Map<string, SpreadsheetSheet>()
  for (const s of workbook.sheets) {
    sheetByName.set(s.name.toLowerCase(), s)
  }

  const cache = new Map<string, EvalResult>()
  const visiting = new Set<string>()

  const getCell = (sheet: SpreadsheetSheet, row: number, col: number): SpreadsheetCell | undefined => {
    return sheet.rows[row]?.[col]
  }

  const resolveSheet = (current: SpreadsheetSheet, name?: string): SpreadsheetSheet | undefined => {
    if (!name) return current
    return sheetByName.get(name.toLowerCase())
  }

  const evalCell = (sheet: SpreadsheetSheet, row: number, col: number): EvalResult => {
    const key = `${sheet.name}!${row}:${col}`
    const cached = cache.get(key)
    if (cached) return cached

    const cell = getCell(sheet, row, col)
    if (!cell) return { value: 0 }

    if (cell.formula && cell.formula.trim().startsWith('=')) {
      if (visiting.has(key)) return { value: '#CIRC!', error: '#CIRC!' }
      visiting.add(key)
      try {
        const res = evalExpr(cell.formula.trim().slice(1), sheet)
        cache.set(key, res)
        return res
      } finally {
        visiting.delete(key)
      }
    }

    const parsed = parseNumericValue(cell.value)
    const res: EvalResult = parsed ? { value: parsed.value, format: parsed.format } : { value: cell.value ?? '' }
    cache.set(key, res)
    return res
  }

  const collectRange = (
    rangeExpr: string,
    currentSheet: SpreadsheetSheet,
  ): { items: EvalResult[]; format?: NumberFormatHint; error?: string } | null => {
    const m = rangeExpr.match(RANGE_REF_RE)
    if (!m) return null
    const targetSheet = resolveSheet(currentSheet, m[1] || m[2])
    if (!targetSheet) return { items: [], error: '#REF!' }

    const c1 = columnLettersToIndex(m[3])
    const r1 = Number(m[4]) - 1
    const c2 = columnLettersToIndex(m[5])
    const r2 = Number(m[6]) - 1

    const startRow = Math.min(r1, r2)
    const endRow = Math.max(r1, r2)
    const startCol = Math.min(c1, c2)
    const endCol = Math.max(c1, c2)

    const items: EvalResult[] = []
    let format: NumberFormatHint | undefined
    for (let r = startRow; r <= endRow; r++) {
      for (let c = startCol; c <= endCol; c++) {
        const val = evalCell(targetSheet, r, c)
        if (val.error) return { items: [], error: val.error }
        if (!format && val.format) format = val.format
        items.push(val)
      }
    }
    return { items, format }
  }

  const evalFunction = (rawName: string, rawArgs: string, currentSheet: SpreadsheetSheet): EvalResult => {
    const fn = normalizeFunctionName(rawName)
    const argExprs = splitTopLevelArgs(rawArgs)

    const collectNumbers = (): { nums: number[]; format?: NumberFormatHint; error?: string } => {
      const nums: number[] = []
      let format: NumberFormatHint | undefined
      for (const expr of argExprs) {
        if (!expr) continue
        const range = collectRange(expr, currentSheet)
        if (range) {
          if (range.error) return { nums: [], error: range.error }
          if (!format && range.format) format = range.format
          for (const item of range.items) {
            if (typeof item.value === 'number' && Number.isFinite(item.value)) {
              nums.push(item.value)
            }
          }
          continue
        }
        const evaluated = evalExpr(expr, currentSheet)
        if (evaluated.error) return { nums: [], error: evaluated.error }
        if (!format && evaluated.format) format = evaluated.format
        if (typeof evaluated.value === 'number' && Number.isFinite(evaluated.value)) {
          nums.push(evaluated.value)
        }
      }
      return { nums, format }
    }

    switch (fn) {
      case 'SUM':
      case 'SOMA': {
        const { nums, format, error } = collectNumbers()
        if (error) return { value: error, error }
        return { value: nums.reduce((a, b) => a + b, 0), format }
      }
      case 'AVERAGE':
      case 'MEDIA': {
        const { nums, format, error } = collectNumbers()
        if (error) return { value: error, error }
        if (nums.length === 0) return { value: '#DIV/0!', error: '#DIV/0!' }
        return { value: nums.reduce((a, b) => a + b, 0) / nums.length, format }
      }
      case 'MIN':
      case 'MINIMO': {
        const { nums, format, error } = collectNumbers()
        if (error) return { value: error, error }
        return { value: nums.length > 0 ? Math.min(...nums) : 0, format }
      }
      case 'MAX':
      case 'MAXIMO': {
        const { nums, format, error } = collectNumbers()
        if (error) return { value: error, error }
        return { value: nums.length > 0 ? Math.max(...nums) : 0, format }
      }
      case 'COUNT':
      case 'CONT.NUM': {
        const { nums, error } = collectNumbers()
        if (error) return { value: error, error }
        return { value: nums.length }
      }
      case 'COUNTA':
      case 'CONT.VALORES': {
        let count = 0
        for (const expr of argExprs) {
          if (!expr) continue
          const range = collectRange(expr, currentSheet)
          if (range) {
            if (range.error) return { value: range.error, error: range.error }
            for (const item of range.items) {
              if (item.value !== '' && item.value !== null && item.value !== undefined) count++
            }
          } else {
            const ev = evalExpr(expr, currentSheet)
            if (ev.error) return ev
            if (ev.value !== '' && ev.value !== null && ev.value !== undefined) count++
          }
        }
        return { value: count }
      }
      case 'PRODUCT':
      case 'MULT': {
        const { nums, format, error } = collectNumbers()
        if (error) return { value: error, error }
        return { value: nums.length > 0 ? nums.reduce((a, b) => a * b, 1) : 0, format }
      }
      case 'ABS': {
        const { nums, format, error } = collectNumbers()
        if (error) return { value: error, error }
        return { value: Math.abs(nums[0] ?? 0), format }
      }
      case 'ROUND':
      case 'ARRED': {
        if (argExprs.length < 1) return { value: '#VALUE!', error: '#VALUE!' }
        const val = evalExpr(argExprs[0], currentSheet)
        if (val.error) return val
        const digitsRes = argExprs[1] ? evalExpr(argExprs[1], currentSheet) : { value: 0 }
        const num = typeof val.value === 'number' ? val.value : Number(val.value)
        const digits = typeof digitsRes.value === 'number' ? Math.trunc(digitsRes.value) : 0
        if (!Number.isFinite(num)) return { value: '#VALUE!', error: '#VALUE!' }
        const factor = Math.pow(10, digits)
        return { value: Math.round(num * factor) / factor, format: val.format }
      }
      case 'IF':
      case 'SE': {
        if (argExprs.length < 2) return { value: '#VALUE!', error: '#VALUE!' }
        const cond = evalCondition(argExprs[0], currentSheet)
        if (cond.error) return { value: cond.error, error: cond.error }
        const branch = cond.truthy ? argExprs[1] : (argExprs[2] ?? '0')
        return evalExpr(branch, currentSheet)
      }
      default:
        return { value: '#NAME?', error: '#NAME?' }
    }
  }

  const evalCondition = (expr: string, currentSheet: SpreadsheetSheet): { truthy: boolean; error?: string } => {
    const ops = ['<>', '!=', '<=', '>=', '=', '<', '>']
    for (const op of ops) {
      let depth = 0
      let inQuotes = false
      for (let i = 0; i <= expr.length - op.length; i++) {
        const ch = expr[i]
        if (ch === '"') inQuotes = !inQuotes
        else if (!inQuotes && ch === '(') depth++
        else if (!inQuotes && ch === ')') depth--
        else if (!inQuotes && depth === 0 && expr.slice(i, i + op.length) === op) {
          const left = evalExpr(expr.slice(0, i), currentSheet)
          const right = evalExpr(expr.slice(i + op.length), currentSheet)
          if (left.error) return { truthy: false, error: left.error }
          if (right.error) return { truthy: false, error: right.error }
          const l = left.value
          const r = right.value
          if (op === '=') return { truthy: l === r }
          if (op === '<>' || op === '!=') return { truthy: l !== r }
          const ln = Number(l)
          const rn = Number(r)
          if (op === '<=') return { truthy: ln <= rn }
          if (op === '>=') return { truthy: ln >= rn }
          if (op === '<') return { truthy: ln < rn }
          if (op === '>') return { truthy: ln > rn }
        }
      }
    }
    const single = evalExpr(expr, currentSheet)
    if (single.error) return { truthy: false, error: single.error }
    return { truthy: Boolean(single.value) }
  }

  const evalExpr = (rawExpr: string, currentSheet: SpreadsheetSheet): EvalResult => {
    const expr = rawExpr.trim()
    if (!expr) return { value: 0 }

    // Unwrap outer matching parentheses
    if (expr.startsWith('(') && expr.endsWith(')')) {
      let depth = 0
      let wrapsAll = true
      for (let i = 0; i < expr.length - 1; i++) {
        if (expr[i] === '(') depth++
        else if (expr[i] === ')') depth--
        if (depth === 0) {
          wrapsAll = false
          break
        }
      }
      if (wrapsAll) return evalExpr(expr.slice(1, -1), currentSheet)
    }

    // String literal
    if (expr.startsWith('"') && expr.endsWith('"') && expr.length >= 2) {
      return { value: expr.slice(1, -1) }
    }

    // Lowest precedence: + and - (right-to-left scan for left-associativity)
    const addIdx = findTopLevelOperator(expr, ['+', '-'])
    if (addIdx !== -1) {
      const op = expr[addIdx]
      const left = evalExpr(expr.slice(0, addIdx), currentSheet)
      const right = evalExpr(expr.slice(addIdx + 1), currentSheet)
      if (left.error) return left
      if (right.error) return right
      const l = Number(left.value)
      const r = Number(right.value)
      if (!Number.isFinite(l) || !Number.isFinite(r)) return { value: '#VALUE!', error: '#VALUE!' }
      return { value: op === '+' ? l + r : l - r, format: left.format ?? right.format }
    }

    // Next precedence: * and /
    const mulIdx = findTopLevelOperator(expr, ['*', '/'])
    if (mulIdx !== -1) {
      const op = expr[mulIdx]
      const left = evalExpr(expr.slice(0, mulIdx), currentSheet)
      const right = evalExpr(expr.slice(mulIdx + 1), currentSheet)
      if (left.error) return left
      if (right.error) return right
      const l = Number(left.value)
      const r = Number(right.value)
      if (!Number.isFinite(l) || !Number.isFinite(r)) return { value: '#VALUE!', error: '#VALUE!' }
      if (op === '/' && r === 0) return { value: '#DIV/0!', error: '#DIV/0!' }
      return { value: op === '*' ? l * r : l / r, format: left.format ?? right.format }
    }

    // Exponentiation ^
    const powIdx = findTopLevelOperator(expr, ['^'])
    if (powIdx !== -1) {
      const left = evalExpr(expr.slice(0, powIdx), currentSheet)
      const right = evalExpr(expr.slice(powIdx + 1), currentSheet)
      if (left.error) return left
      if (right.error) return right
      return { value: Math.pow(Number(left.value), Number(right.value)), format: left.format }
    }

    // Unary +/-
    if (expr.startsWith('-') || expr.startsWith('+')) {
      const inner = evalExpr(expr.slice(1), currentSheet)
      if (inner.error) return inner
      const num = Number(inner.value)
      return { value: expr.startsWith('-') ? -num : num, format: inner.format }
    }

    // Function call: NAME(args)
    const fnMatch = expr.match(/^([A-Za-zÀ-ÿ_.]+)\(([\s\S]*)\)$/)
    if (fnMatch) {
      return evalFunction(fnMatch[1], fnMatch[2], currentSheet)
    }

    // Cell reference
    const cellMatch = expr.match(CELL_REF_RE)
    if (cellMatch) {
      const targetSheet = resolveSheet(currentSheet, cellMatch[1] || cellMatch[2])
      if (!targetSheet) return { value: '#REF!', error: '#REF!' }
      const col = columnLettersToIndex(cellMatch[3])
      const row = Number(cellMatch[4]) - 1
      return evalCell(targetSheet, row, col)
    }

    // Numeric literal
    const parsedNum = parseNumericValue(expr)
    if (parsedNum) {
      return { value: parsedNum.value, format: parsedNum.format }
    }

    return { value: expr }
  }

  const sheets = workbook.sheets.map((sheet) => ({
    ...sheet,
    rows: sheet.rows.map((row, rowIndex) =>
      row.map((cell, colIndex) => {
        if (!cell.formula || !cell.formula.trim().startsWith('=')) return cell
        const evaluated = evalCell(sheet, rowIndex, colIndex)
        if (evaluated.error) {
          // If an unsupported function is encountered but the file already had a non-empty cached value, preserve it
          if (evaluated.error === '#NAME?' && cell.value && cell.value !== '0') return cell
          return { ...cell, value: evaluated.error }
        }
        const formatted =
          typeof evaluated.value === 'number'
            ? formatComputedNumber(evaluated.value, evaluated.format)
            : String(evaluated.value)
        return { ...cell, value: formatted }
      }),
    ),
  }))

  return { ...workbook, sheets }
}

function findTopLevelOperator(expr: string, ops: string[]): number {
  let depth = 0
  let inQuotes = false
  for (let i = expr.length - 1; i >= 0; i--) {
    const ch = expr[i]
    if (ch === '"') {
      inQuotes = !inQuotes
    } else if (!inQuotes && ch === ')') {
      depth++
    } else if (!inQuotes && ch === '(') {
      depth--
    } else if (!inQuotes && depth === 0 && ops.includes(ch)) {
      // Ignore unary +/- at the start or right after another operator/open paren
      if ((ch === '+' || ch === '-') && i > 0) {
        const prev = expr.slice(0, i).trimEnd()
        if (!prev || /[+\-*/^(,;=<>!]$/.test(prev)) continue
      }
      if (i === 0) continue
      return i
    }
  }
  return -1
}
