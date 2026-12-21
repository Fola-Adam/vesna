'use client'

import { ArrowRight } from 'lucide-react'
import { useVenus } from './VenusProvider'

/**
 * Suggested questions for this pick. VenusProvider's openChat(question, slug)
 * is the same entry point the Ask Venus pill uses, so each prompt opens the
 * chat with the question prefilled and this product in context.
 */
export default function VenusProductPrompts({ productName, productSlug, category }: {
  productName: string
  productSlug: string
  category?: string | null
}) {
  const { openChat } = useVenus()
  const prompts = [
    `Is ${productName} right for me?`,
    `What should I check before buying ${productName}?`,
    category
      ? `How does ${productName} compare with other ${category} picks?`
      : `How does ${productName} compare with the alternatives?`,
  ]
  return (
    <section aria-labelledby="ask-venus-heading" className="mb-8 border-t border-ink/15 pt-6">
      <h2 id="ask-venus-heading" className="mb-3 font-display-hero text-2xl">Ask Venus about this pick</h2>
      <ul className="flex flex-col gap-2">
        {prompts.map(prompt => (
          <li key={prompt}>
            <button
              type="button"
              onClick={() => openChat(prompt, productSlug)}
              className="group flex min-h-11 w-full items-center justify-between gap-3 border border-ink/20 bg-paper-raised px-4 py-2.5 text-left text-sm leading-relaxed text-ink transition-colors hover:border-primary-ink focus-ring"
            >
              <span>{prompt}</span>
              <ArrowRight aria-hidden="true" size={16} strokeWidth={1.5} className="shrink-0 text-primary-ink transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
