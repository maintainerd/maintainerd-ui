import type * as React from "react"

import { cn } from "../../lib/utils"
import { IconTile, type IconComponent } from "./icon-tile"

type Fact = {
  label: string
  value: React.ReactNode
}

/** A fact with nothing to say. A lone dash is what an app prints for "none". */
const isBlank = (value: React.ReactNode) =>
  value === null || value === undefined || value === false || value === "" || value === "—"

type PageHeadProps = Omit<React.ComponentProps<"header">, "title"> & {
  /** What kind of thing this is. */
  icon?: IconComponent
  /** Instead of the icon, such as the logo of a provider. */
  leading?: React.ReactNode
  title: React.ReactNode
  /** Status pills beside the title. */
  badge?: React.ReactNode
  subtitle?: React.ReactNode
  /** Buttons and the menu, at the right. */
  actions?: React.ReactNode
  /** Small facts, in one quiet line. A blank one is left out. */
  facts?: readonly Fact[]
}

/**
 * The top of a page about one thing: what it is, whether it is on, and the small
 * facts in one line. It stays plain on purpose, so the page below can be about
 * what the thing is for.
 */
function PageHead({ icon, leading, title, badge, subtitle, actions, facts = [], className, ...props }: PageHeadProps) {
  const shown = facts.filter(({ value }) => !isBlank(value))
  return (
    <header
      data-slot="page-head"
      className={cn("flex flex-wrap items-start gap-4 -mt-0.5 pb-2 [overflow-wrap:anywhere] sm:flex-nowrap", className)}
      {...props}
    >
      {leading ?? (icon && <IconTile icon={icon} size="lg" />)}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-[22px] leading-tight font-semibold tracking-tight">{title}</h1>
          {badge}
        </div>
        {subtitle && <div className="mt-0.5 text-sm text-muted-foreground">{subtitle}</div>}
        {shown.length > 0 && (
          <dl className="mt-3 flex flex-wrap gap-x-5.5 gap-y-1.5 text-[13px]">
            {shown.map(({ label, value }) => (
              <div key={label} className="flex min-w-0 items-baseline gap-1.5">
                <dt className="shrink-0 text-muted-foreground">{label}</dt>
                <dd className="min-w-0 font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
      {actions && <div className="flex w-full shrink-0 items-center gap-2 sm:w-auto">{actions}</div>}
    </header>
  )
}

type FactListProps = Omit<React.ComponentProps<"dl">, "children"> & {
  facts: readonly Fact[]
  /** `rows`: label and value beside each other with lines between. `grid`: small label above, two columns. */
  layout?: "rows" | "grid"
}

/** Facts with room around them, for a page or panel that is about them. A blank one is left out. */
function FactList({ facts, layout = "rows", className, ...props }: FactListProps) {
  const shown = facts.filter(({ value }) => !isBlank(value))
  const isGrid = layout === "grid"
  return (
    <dl data-slot="fact-list" className={cn(isGrid ? "grid gap-x-5 gap-y-4 sm:grid-cols-2" : "divide-y", className)} {...props}>
      {shown.map(({ label, value }) => (
        <div key={label} className={isGrid ? "min-w-0" : "flex flex-col gap-0.5 py-3.5 text-sm sm:flex-row sm:gap-6"}>
          <dt className={isGrid ? "text-[12.5px] text-muted-foreground" : "shrink-0 text-muted-foreground sm:w-48"}>{label}</dt>
          <dd className={cn("min-w-0 [overflow-wrap:anywhere]", isGrid ? "mt-0.5 text-sm" : "font-medium")}>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

export { PageHead, FactList, type Fact, type FactListProps, type PageHeadProps }
