import type * as React from "react"

import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "../ui/sheet"
import { type Fact } from "./page-head"

type SidePanelProps = {
  open: boolean
  onClose: () => void
  title: React.ReactNode
  description: React.ReactNode
  facts?: readonly Fact[]
  children?: React.ReactNode
  /** Last in the panel, such as a link to the full page. */
  action?: React.ReactNode
}

/** One entry beside its list, so that reading several does not mean going back and forth. */
function SidePanel({ open, onClose, title, description, facts = [], children, action }: SidePanelProps) {
  return (
    <Sheet open={open} onOpenChange={(next) => !next && onClose()}>
      <SheetContent side="right" className="w-full gap-0 overflow-y-auto bg-card sm:max-w-md">
        <SheetHeader className="border-b">
          <SheetTitle className="pr-8 text-base">{title}</SheetTitle>
          <SheetDescription>{description}</SheetDescription>
        </SheetHeader>
        <div className="space-y-4 p-4">
          {facts.length > 0 && (
            <dl className="space-y-3.5">
              {facts.map((fact) => (
                <div key={fact.label}>
                  <dt className="text-xs text-muted-foreground">{fact.label}</dt>
                  <dd className="mt-0.5 text-sm [overflow-wrap:anywhere]">{fact.value}</dd>
                </div>
              ))}
            </dl>
          )}
          {children}
          {action}
        </div>
      </SheetContent>
    </Sheet>
  )
}

export { SidePanel, type SidePanelProps }
