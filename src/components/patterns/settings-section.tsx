import type * as React from "react"
import { ChevronDownIcon } from "lucide-react"

import { cn } from "../../lib/utils"

type SettingsSectionProps = {
  /** Used for the ids that tie the button to its content. */
  id: string
  title: React.ReactNode
  description?: React.ReactNode
  /** At the right, such as "12 settings" or the current value. */
  meta?: React.ReactNode
  open: boolean
  onOpenChange: (open: boolean) => void
  children: React.ReactNode
  /** Keep the content in the page while closed, so a form keeps its fields. */
  keepMounted?: boolean
}

/** One line that opens to its settings. Put several in a `SettingsSections`. */
function SettingsSection({ id, title, description, meta, open, onOpenChange, children, keepMounted }: SettingsSectionProps) {
  return (
    <div data-slot="settings-section" data-state={open ? "open" : "closed"}>
      <button
        type="button"
        id={`${id}-toggle`}
        aria-expanded={open}
        aria-controls={open || keepMounted ? `${id}-content` : undefined}
        onClick={() => onOpenChange(!open)}
        className={cn(
          "flex w-full items-center justify-between gap-5 px-5 py-3.5 text-left outline-none hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
          open && "bg-primary/5",
        )}
      >
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="text-sm font-medium">{title}</span>
          {description && <span className="text-[13px] leading-snug text-muted-foreground">{description}</span>}
        </span>
        <span className="flex shrink-0 items-center gap-2 text-xs font-medium text-muted-foreground">
          {meta}
          <ChevronDownIcon className={cn("size-4 transition-transform", open && "rotate-180")} aria-hidden />
        </span>
      </button>
      {(open || keepMounted) && (
        <div id={`${id}-content`} role="region" aria-labelledby={`${id}-toggle`} hidden={!open} className="border-t px-5 pt-4.5 pb-5.5">
          {children}
        </div>
      )}
    </div>
  )
}

/** The box around sections that open one by one. */
function SettingsSections({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="settings-sections" className={cn("divide-y overflow-hidden rounded-lg border bg-card", className)} {...props} />
}

export { SettingsSection, SettingsSections, type SettingsSectionProps }
