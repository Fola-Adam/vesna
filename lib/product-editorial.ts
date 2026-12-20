export const SELECTION_BASES = {
  not_recorded: 'Not recorded',
  researched: 'Researched',
  personally_used: 'Personally used by the curator',
  design: 'Selected for design',
} as const

export type SelectionBasis = keyof typeof SELECTION_BASES

/**
 * Splits the specifications field into label/value rows.
 * The admin form stores one "Label: value" fact per line; lines without a
 * label are ignored rather than shown as a half-invented row.
 */
export function specificationRows(value: string | null | undefined) {
  return (value ?? '').split('\n').filter(line => line.trim()).flatMap(line => {
    const colon = line.indexOf(':')
    if (colon <= 0) return []
    const label = line.slice(0, colon).trim()
    const rowValue = line.slice(colon + 1).trim()
    return label && rowValue ? [{ label, value: rowValue }] : []
  })
}

function specificationValue(value: unknown): string {
  if (value == null) return ''
  if (typeof value === 'string') return value.trim()
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  if (Array.isArray(value)) return value.map(specificationValue).filter(Boolean).join(', ')
  if (typeof value === 'object') {
    return Object.entries(value as Record<string, unknown>)
      .map(([key, nested]) => `${key}: ${specificationValue(nested)}`)
      .filter(entry => !entry.endsWith(': '))
      .join(', ')
  }
  return ''
}

/**
 * Specifications are stored as free text, so accept both shapes that exist in
 * the catalog: a JSON object ({"Material": "linen"}) or "Label: value" lines.
 * A malformed JSON value falls back to the line parser instead of throwing.
 */
export function specificationEntries(value: string | null | undefined) {
  const raw = (value ?? '').trim()
  if (!raw) return []
  if (raw.startsWith('{')) {
    try {
      const parsed: unknown = JSON.parse(raw)
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return Object.entries(parsed as Record<string, unknown>).flatMap(([label, entry]) => {
          const formatted = specificationValue(entry)
          return label.trim() && formatted ? [{ label: label.trim(), value: formatted }] : []
        })
      }
    } catch { /* Not JSON after all: fall through to the line parser. */ }
  }
  return specificationRows(raw)
}

/** First sentence of a note, for the one-line verdict. */
export function firstSentence(value: string | null | undefined): string {
  const text = (value ?? '').replace(/\s+/g, ' ').trim()
  if (!text) return ''
  const sentence = (text.match(/^.*?[.!?](?:\s|$)/)?.[0] ?? text).trim()
  return sentence.length > 220 ? `${sentence.slice(0, 217).trimEnd()}…` : sentence
}

export interface ConsiderationNotes {
  /** Explicitly labelled positives ("Pros:", "Strengths:", "Plus -"). */
  pros: string[]
  /** Explicitly labelled trade-offs ("Cons:", "Trade-offs:", "Downsides:"). */
  cons: string[]
  /** Explicitly labelled "Skip if" lines. */
  skipIf: string[]
  /** Everything that was not labelled, in the original order. */
  rest: string[]
}

// A marker only counts when it labels the line: followed by a separator or
// ending the line ("Pros:", "Cons -", "Trade-offs"). A sentence that merely
// starts with "Pros and cons…" stays in `rest`.
const PRO_MARKER = /^(?:pros?|strengths?|plus(?:es)?|upside)\s*(?:[:\-–]\s*|$)/i
const CON_MARKER = /^(?:cons?|trade-?offs?|downsides?|caveats?|minus(?:es)?|watch\s*outs?)\s*(?:[:\-–]\s*|$)/i
const SKIP_MARKER = /^skip\s*if\b\s*(?:[:\-–]\s*)?/i

/**
 * Reads the considerations field without guessing. Lines are only sorted into
 * pros/cons/skip-if when the text labels them that way; plain prose stays in
 * `rest` so it can be shown honestly as one paragraph.
 */
export function considerationNotes(value: string | null | undefined): ConsiderationNotes {
  const notes: ConsiderationNotes = { pros: [], cons: [], skipIf: [], rest: [] }
  let mode: 'pro' | 'con' | null = null
  for (const line of (value ?? '').split('\n').map(item => item.trim()).filter(Boolean)) {
    const bullet = /^[-*•+]\s*/.test(line)
    const cleaned = line.replace(/^[-*•+]\s*/, '')
    const skip = cleaned.match(SKIP_MARKER)
    if (skip) {
      const text = cleaned.slice(skip[0].length).trim()
      if (text) notes.skipIf.push(text)
      mode = null
      continue
    }
    const pro = cleaned.match(PRO_MARKER)
    if (pro) {
      const text = cleaned.slice(pro[0].length).trim()
      if (text) notes.pros.push(text)
      mode = 'pro'
      continue
    }
    const con = cleaned.match(CON_MARKER)
    if (con) {
      const text = cleaned.slice(con[0].length).trim()
      if (text) notes.cons.push(text)
      mode = 'con'
      continue
    }
    if (mode && bullet) {
      if (mode === 'pro') notes.pros.push(cleaned)
      else notes.cons.push(cleaned)
      continue
    }
    mode = null
    notes.rest.push(line)
  }
  return notes
}

export function validSpecifications(value: string) {
  const lines = value.split('\n').filter(line => line.trim())
  return lines.length <= 20 && lines.every(line => {
    const colon = line.indexOf(':')
    return colon > 0 && line.slice(0, colon).trim().length <= 80 &&
      line.slice(colon + 1).trim().length > 0 && line.slice(colon + 1).trim().length <= 300
  })
}
