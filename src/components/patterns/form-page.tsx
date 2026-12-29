import * as React from "react"

import { cn } from "../../lib/utils"

type Section = { title: string; element: HTMLElement }

/** Fewer sections than this fit on a screen or two; a list of links would only add noise. */
const JUMP_LIST_FROM = 4

type FormPageProps = React.ComponentProps<"form"> & {
  /** Names the links to the sections for a screen reader. */
  sectionsLabel?: string
}

/**
 * The form of a create, edit or settings page. Each `Card` in it is a section:
 * its name and help text on the left, its fields on the right (one column on a
 * narrow window). Long forms get links to their sections on top, and the
 * buttons (`FormActions`) stay in reach at the bottom.
 *
 * The layout is in styles/patterns/form-page.css, so a page only writes its cards.
 */
function FormPage({ children, className, sectionsLabel = "Sections of this form", ...props }: FormPageProps) {
  const ref = React.useRef<HTMLFormElement>(null)
  const [sections, setSections] = React.useState<Section[]>([])
  const [current, setCurrent] = React.useState(0)

  // The cards are the single source of the section names. They change while the
  // form is open (another type, another provider), so watch them.
  React.useEffect(() => {
    const form = ref.current
    if (!form) return
    const read = () => {
      const next = [...form.querySelectorAll<HTMLElement>('[data-slot="card"] [data-slot="card-title"]')]
        .map((title) => ({ title: title.textContent?.trim() ?? "", element: title.closest<HTMLElement>('[data-slot="card"]')! }))
        .filter(({ title, element }) => title && !element.parentElement?.closest('[data-slot="card"]'))
      setSections((previous) =>
        previous.length === next.length && previous.every((section, i) => section.title === next[i].title && section.element === next[i].element)
          ? previous
          : next,
      )
    }
    read()
    const observer = new MutationObserver(read)
    observer.observe(form, { childList: true, subtree: true })
    return () => observer.disconnect()
  }, [])

  // The section under the top bar is the current one.
  React.useEffect(() => {
    if (sections.length < JUMP_LIST_FROM || typeof IntersectionObserver === "undefined") return
    const observer = new IntersectionObserver(
      (entries) => {
        const seen = entries.find((entry) => entry.isIntersecting)
        if (seen) setCurrent(sections.findIndex((section) => section.element === seen.target))
      },
      { rootMargin: "-96px 0px -70% 0px" },
    )
    for (const section of sections) observer.observe(section.element)
    return () => observer.disconnect()
  }, [sections])

  return (
    <form ref={ref} noValidate data-form-page className={cn("flex flex-col gap-6", className)} {...props}>
      {sections.length >= JUMP_LIST_FROM && (
        <nav aria-label={sectionsLabel} className="flex flex-wrap gap-1.5">
          {sections.map(({ title, element }, i) => (
            <button
              key={title}
              type="button"
              aria-current={i === current ? "true" : undefined}
              onClick={() => element.scrollIntoView({ behavior: "smooth", block: "start" })}
              className="rounded-full border bg-card px-3 py-1.5 text-[13px] font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none aria-current:border-transparent aria-current:bg-tint aria-current:text-tint-foreground"
            >
              {title}
            </button>
          ))}
        </nav>
      )}
      {children}
    </form>
  )
}

/** Cancel and save, in a bar that stays in reach while a long form scrolls. */
function FormActions({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-form-actions className={cn("flex flex-wrap justify-end gap-3", className)} {...props} />
}

export { FormPage, FormActions, type FormPageProps }
