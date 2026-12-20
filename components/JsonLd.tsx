/**
 * Renders schema.org structured data as a JSON-LD script tag.
 *
 * A native <script> (not next/script) is correct here: JSON-LD is data, not
 * executable code. `<` is escaped so database-sourced strings (product names,
 * article titles) can never close the script tag early.
 */
export default function JsonLd({ data }: { data: object | object[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}
