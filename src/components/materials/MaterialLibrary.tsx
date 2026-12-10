import { useMemo, useState } from 'react'
import {
  Award,
  BookOpen,
  ClipboardCheck,
  Copy,
  FileText,
  Filter,
  Pencil,
  Printer,
  Rocket,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react'
import type { Material, MaterialCategory } from '../../data/materials'
import { materialCategories, materials } from '../../data/materials'
import { Badge, Button, Dialog, EmptyState, Input } from '../ui'
import { useToast } from '../../context/ToastContext'
import { cn, copyToClipboard } from '../../lib/utils'

const iconMap = {
  sparkles: Sparkles,
  rocket: Rocket,
  book: BookOpen,
  pencil: Pencil,
  clipboard: ClipboardCheck,
  shield: ShieldCheck,
  award: Award,
}

function categoryIcon(category: MaterialCategory) {
  const key = (
    {
      'Master Class': 'sparkles',
      'Start pilotażu': 'rocket',
      'Scenariusze zajęć': 'book',
      'Materiały dla uczniów': 'pencil',
      Ewaluacja: 'clipboard',
      'Dokumenty i zgody': 'shield',
      'Wzory i certyfikaty': 'award',
    } as const
  )[category]
  return iconMap[key]
}

function plainText(material: Material) {
  const sections = material.sections
    .map((section) => {
      const parts = [`## ${section.heading}`]
      if (section.paragraphs?.length) parts.push(...section.paragraphs)
      if (section.bullets?.length) parts.push(...section.bullets.map((item) => `- ${item}`))
      if (section.note) parts.push(`Uwaga: ${section.note}`)
      return parts.join('\n')
    })
    .join('\n\n')
  return `${material.title}\n${material.category} · ${material.format}\n${material.description}\n\n${sections}\n\n${material.demoNote ?? 'Materiał demonstracyjny NUMERABBLE EDU.'}`
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function printMaterial(material: Material) {
  const sections = material.sections
    .map((section) => {
      const paragraphs = (section.paragraphs ?? []).map((item) => `<p>${escapeHtml(item)}</p>`).join('')
      const bullets = section.bullets?.length
        ? `<ul>${section.bullets.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`
        : ''
      const note = section.note ? `<p class="note">${escapeHtml(section.note)}</p>` : ''
      return `<section><h2>${escapeHtml(section.heading)}</h2>${paragraphs}${bullets}${note}</section>`
    })
    .join('')
  const html = `<!doctype html><html lang="pl"><head><meta charset="utf-8"><title>${escapeHtml(material.title)} — NUMERABBLE EDU</title><style>
    @page { margin: 18mm; }
    body { font-family: Inter, Arial, sans-serif; color: #142033; line-height: 1.55; font-size: 11pt; }
    header { border-bottom: 2px solid #1689AD; padding-bottom: 12px; margin-bottom: 20px; }
    .brand { font-size: 9pt; letter-spacing: .14em; text-transform: uppercase; color: #1689AD; font-weight: 700; }
    h1 { font-size: 20pt; margin: 8px 0 6px; line-height: 1.2; }
    .meta { color: #64748B; font-size: 9pt; }
    section { margin: 18px 0; break-inside: avoid; }
    h2 { font-size: 12pt; margin: 0 0 6px; }
    p { margin: 4px 0; }
    ul { margin: 4px 0 4px 18px; padding: 0; }
    li { margin: 2px 0; }
    .note { border-left: 3px solid #F5B942; padding: 6px 10px; background: #FFFBEB; color: #4b5563; font-size: 9.5pt; }
    footer { margin-top: 28px; border-top: 1px solid #e2e8f0; padding-top: 10px; color: #64748B; font-size: 8.5pt; }
  </style></head><body>
    <header><div class="brand">NUMERABBLE EDU · Program pilotażowy 2027</div><h1>${escapeHtml(material.title)}</h1><div class="meta">${escapeHtml(material.category)} · ${escapeHtml(material.format)} · ${escapeHtml(material.audience)}</div></header>
    <p>${escapeHtml(material.description)}</p>
    ${sections}
    <footer>${escapeHtml(material.demoNote ?? 'Materiał demonstracyjny NUMERABBLE EDU.')} Wygenerowano z prototypu portalu. Dane demonstracyjne.</footer>
  </body></html>`

  const iframe = document.createElement('iframe')
  iframe.style.position = 'fixed'
  iframe.style.right = '0'
  iframe.style.bottom = '0'
  iframe.style.width = '0'
  iframe.style.height = '0'
  iframe.style.border = '0'
  document.body.appendChild(iframe)
  iframe.onload = () => {
    iframe.contentWindow?.focus()
    iframe.contentWindow?.print()
    window.setTimeout(() => iframe.remove(), 3000)
  }
  iframe.srcdoc = html
}

export function MaterialLibrary({ embedded = false }: { embedded?: boolean }) {
  const [category, setCategory] = useState<'Wszystkie' | MaterialCategory>('Wszystkie')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Material | null>(null)
  const { toast } = useToast()

  const filtered = useMemo(
    () =>
      materials.filter((material) => {
        const matchesCategory = category === 'Wszystkie' || material.category === category
        const needle = query.trim().toLowerCase()
        const matchesQuery =
          !needle ||
          material.title.toLowerCase().includes(needle) ||
          material.description.toLowerCase().includes(needle) ||
          material.category.toLowerCase().includes(needle)
        return matchesCategory && matchesQuery
      }),
    [category, query],
  )

  return (
    <div>
      {!embedded ? (
        <div className="mb-5 rounded-lg border border-gold/30 bg-gold-50/50 p-3.5 dark:border-gold-700/40 dark:bg-gold-700/10">
          <p className="text-[11px] font-semibold text-gold-800 dark:text-gold-200">Materiały demonstracyjne</p>
          <p className="mt-1 text-[10px] leading-4 text-muted-foreground">
            W prototypie nie ma dołączonych plików źródłowych. Każdy materiał ma realny podgląd treści i
            opcję wydruku / zapisania jako PDF. Nie pobierzesz nieistniejącego załącznika.
          </p>
        </div>
      ) : null}

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Szukaj materiału, np. scenariusz, ankieta, dane…"
              className="pl-9"
              aria-label="Szukaj materiałów"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Wyczyść wyszukiwanie"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:bg-muted"
              >
                <X className="h-3 w-3" />
              </button>
            ) : null}
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
            <Filter className="h-3.5 w-3.5" />
            {filtered.length} z {materials.length}
          </div>
        </div>

        <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 scrollbar-thin" role="group" aria-label="Filtr kategorii">
          {(['Wszystkie', ...materialCategories] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              aria-pressed={category === item}
              className={cn(
                'shrink-0 rounded-full border px-3 py-1.5 text-[10px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan',
                category === item
                  ? 'border-primary bg-primary text-white'
                  : 'border-border bg-card text-muted-foreground hover:border-primary-200 hover:text-foreground',
              )}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5">
        {filtered.length ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((material) => {
              const Icon = categoryIcon(material.category)
              return (
                <button
                  key={material.id}
                  type="button"
                  onClick={() => setSelected(material)}
                  className="group flex flex-col rounded-xl border border-border bg-card p-4 text-left shadow-soft transition duration-200 hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-primary-100 bg-primary-50 text-primary dark:border-primary-900 dark:bg-primary-900/40 dark:text-primary-200">
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <Badge variant="neutral" className="text-[9px]">{material.format}</Badge>
                  </div>
                  <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.09em] text-primary/80">{material.category}</p>
                  <h3 className="mt-1 font-display text-[13px] font-semibold leading-5">{material.title}</h3>
                  <p className="mt-1.5 flex-1 text-[11px] leading-5 text-muted-foreground">{material.description}</p>
                  <div className="mt-3 flex items-center justify-between border-t border-border pt-2.5">
                    <span className="text-[9px] text-muted-foreground">{material.audience}</span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-primary">
                      Podgląd
                      <FileText className="h-3 w-3" />
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        ) : (
          <EmptyState
            icon={Search}
            title="Brak materiałów dla wybranych filtrów"
            description="Zmień kategorię lub wyczyść frazę wyszukiwania. Biblioteka zawiera 13 materiałów demonstracyjnych."
            action={
              <Button variant="outline" size="sm" onClick={() => { setCategory('Wszystkie'); setQuery('') }}>
                Wyczyść filtry
              </Button>
            }
          />
        )}
      </div>

      <Dialog
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.title ?? 'Materiał'}
        description={selected ? `${selected.category} · ${selected.format}` : undefined}
        size="lg"
        footer={
          selected ? (
            <div className="flex w-full flex-wrap items-center justify-between gap-2">
              <span className="text-[9px] text-muted-foreground">Dokument demonstracyjny · {selected.audience}</span>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={async () => {
                    const success = await copyToClipboard(plainText(selected))
                    toast({
                      title: success ? 'Skopiowano treść materiału' : 'Nie udało się skopiować',
                      description: success ? 'Możesz wkleić treść do swojego dokumentu.' : 'Zaznacz treść ręcznie.',
                      variant: success ? 'success' : 'error',
                    })
                  }}
                >
                  <Copy className="h-3.5 w-3.5" />
                  Kopiuj treść
                </Button>
                <Button variant="default" size="sm" onClick={() => printMaterial(selected)}>
                  <Printer className="h-3.5 w-3.5" />
                  Drukuj / zapisz PDF
                </Button>
              </div>
            </div>
          ) : null
        }
      >
        {selected ? (
          <div className="space-y-5">
            <p className="text-xs leading-6 text-muted-foreground">{selected.description}</p>
            <div className="flex flex-wrap gap-1.5">
              <Badge variant="teal">{selected.category}</Badge>
              <Badge variant="neutral">{selected.format}</Badge>
              <Badge variant="neutral">{selected.audience}</Badge>
              {selected.duration ? <Badge variant="neutral">{selected.duration}</Badge> : null}
            </div>
            {selected.sections.map((section) => (
              <div key={section.heading} className="rounded-lg border border-border bg-muted/20 p-4">
                <h3 className="text-[12px] font-semibold">{section.heading}</h3>
                {section.paragraphs?.map((paragraph) => (
                  <p key={paragraph} className="mt-1.5 text-[11px] leading-5 text-muted-foreground">
                    {paragraph}
                  </p>
                ))}
                {section.bullets?.length ? (
                  <ul className="mt-2 space-y-1.5">
                    {section.bullets.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-2 text-[11px] leading-5 text-muted-foreground">
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-primary/60" />
                        {bullet}
                      </li>
                    ))}
                  </ul>
                ) : null}
                {section.note ? (
                  <p className="mt-2 rounded border-l-2 border-gold bg-gold-50/60 px-2.5 py-1.5 text-[10px] leading-4 text-muted-foreground dark:bg-gold-700/10">
                    {section.note}
                  </p>
                ) : null}
              </div>
            ))}
            <p className="rounded-lg border border-border bg-card p-3 text-[10px] leading-4 text-muted-foreground">
              {selected.demoNote ?? 'Materiał demonstracyjny NUMERABBLE EDU.'}
            </p>
          </div>
        ) : null}
      </Dialog>
    </div>
  )
}