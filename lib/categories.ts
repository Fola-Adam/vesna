import type { JournalArticle } from './journal-data'

/**
 * The catalog categories that have a public hub at /picks/[category].
 *
 * Slugs mirror the `categories.slug` values seeded in schema.sql, while the
 * products carry only the display name (`categories.name`), so lookups by
 * product use `categorySlug(name)` rather than the slug.
 *
 * This module is deliberately free of Next/Supabase imports: it is shared by
 * server pages, the sitemap, proxy.ts and the picks browser, and is unit-tested
 * directly.
 */
export interface PicksCategory {
  slug: string
  name: string
  /** One honest sentence under the hub's H1. */
  intro: string
  /** Unique meta description; also used for the CollectionPage JSON-LD. */
  description: string
  /** Words that mark a Journal story as touching this category. */
  storyTerms: string[]
}

export const PICKS_CATEGORIES: PicksCategory[] = [
  {
    slug: 'audio',
    name: 'Audio',
    intro: 'Headphones, speakers, and listening tools chosen for how they sound in ordinary rooms.',
    description: 'Audio picks curated by Victory Ebenezer: headphones, speakers and listening tools, with the reasons behind each choice.',
    storyTerms: ['audio', 'sound', 'listen', 'headphone', 'speaker'],
  },
  {
    slug: 'tech',
    name: 'Tech',
    intro: 'Devices and everyday electronics that have to earn their place through usefulness, not novelty.',
    description: 'Tech picks curated by Victory Ebenezer: devices and electronics judged on usefulness and the everyday problems they solve.',
    storyTerms: ['tech', 'device', 'gadget', 'electronic'],
  },
  {
    slug: 'workspace',
    name: 'Workspace',
    intro: 'Lighting, input tools, and charging for the desk where the work actually happens.',
    description: 'Workspace picks curated by Victory Ebenezer: lighting, keyboards, mice and charging for a desk that supports focused work.',
    storyTerms: ['workspace', 'desk', 'office', 'keyboard', 'mouse'],
  },
  {
    slug: 'travel',
    name: 'Travel',
    intro: 'Carry, listening, and the small essentials that make leaving home easier.',
    description: 'Travel picks curated by Victory Ebenezer: bags, headphones and everyday essentials for moving between places.',
    storyTerms: ['travel', 'trip', 'carry', 'bag', 'pack'],
  },
  {
    slug: 'home',
    name: 'Home',
    intro: 'Objects for the rooms where daily life happens: brewing, lighting, listening, and resting.',
    description: 'Home picks curated by Victory Ebenezer: objects for kitchens, living rooms and the rituals that shape a home.',
    storyTerms: ['home', 'room', 'house', 'kitchen', 'ritual'],
  },
  {
    slug: 'lifestyle',
    name: 'Lifestyle',
    intro: 'Everyday essentials and small luxuries that make ordinary routines feel more considered.',
    description: 'Lifestyle picks curated by Victory Ebenezer: everyday essentials and small luxuries for more considered routines.',
    storyTerms: ['lifestyle', 'everyday', 'routine', 'essential', 'daily'],
  },
]

/** Product category names are display text ("Workspace", " workspace "); hubs are keyed by lowercase slug. */
export function categorySlug(name: string): string {
  return name.trim().toLowerCase()
}

export function getPicksCategory(slug: string): PicksCategory | undefined {
  const key = categorySlug(slug)
  return PICKS_CATEGORIES.find((category) => category.slug === key)
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** True when the story's text mentions the category name or one of its terms (whole word, plural allowed). */
export function storyMatchesCategory(story: JournalArticle, category: PicksCategory): boolean {
  const text = [
    story.title,
    story.excerpt,
    story.categoryLabel,
    story.body,
    ...story.sections.flatMap((section) => [section.heading, ...section.paragraphs]),
  ].filter(Boolean).join(' ').toLowerCase()
  return [category.name, ...category.storyTerms].some((term) =>
    new RegExp(`\\b${escapeRegExp(term.toLowerCase())}(?:s|es)?\\b`).test(text))
}

/** Published stories that touch the category, newest first as the caller already ordered them. */
export function relatedStories(category: PicksCategory, stories: JournalArticle[], limit = 3): JournalArticle[] {
  return stories.filter((story) => storyMatchesCategory(story, category)).slice(0, limit)
}
