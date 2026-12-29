import type * as React from "react"

import { cn } from "../../lib/utils"
import { initials } from "../../lib/initials"
import { IconTile, type IconComponent } from "./icon-tile"

type InitialsAvatarProps = Omit<React.ComponentProps<"span">, "children"> & { name: string }

/** A person by their initials. The name stands beside it, so a screen reader skips it. */
function InitialsAvatar({ name, className, ...props }: InitialsAvatarProps) {
  return (
    <span
      aria-hidden
      data-slot="initials-avatar"
      data-md-icon-tile="default"
      className={cn("flex size-8 shrink-0 items-center justify-center rounded-full bg-tint text-xs font-semibold text-tint-foreground", className)}
      {...props}
    >
      {initials(name)}
    </span>
  )
}

type StatusPillTone = "positive" | "attention" | "negative" | "neutral"

const DOTS: Record<StatusPillTone, string> = {
  positive: "bg-success",
  attention: "bg-warning",
  negative: "bg-destructive",
  neutral: "bg-muted-foreground",
}

type StatusPillProps = Omit<React.ComponentProps<"span">, "children"> & {
  /** The words, translated by the app. */
  label: React.ReactNode
  tone?: StatusPillTone
  /** The status keyword a brand theme colours by (`--md-status-<status>-*`). */
  status?: string
}

/** A state in one or two words. The dot carries the colour, the pill stays calm. */
function StatusPill({ label, tone = "neutral", status, className, ...props }: StatusPillProps) {
  return (
    <span
      data-slot="status-pill"
      data-md-status-badge
      data-status={status}
      className={cn("inline-flex w-fit items-center gap-1.5 rounded-full border bg-background px-2.5 py-0.5 text-xs font-medium", className)}
      {...props}
    >
      <span data-md-status-dot aria-hidden className={cn("size-1.5 shrink-0 rounded-full", DOTS[tone])} />
      {label}
    </span>
  )
}

type EmptyStateProps = {
  icon: IconComponent
  title: React.ReactNode
  description?: React.ReactNode
  action?: React.ReactNode
  className?: string
}

/** Nothing here yet: what would be here, and how to get the first one. */
function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div data-slot="empty-state" className={cn("flex flex-col items-center justify-center gap-3 px-6 py-11 text-center", className)}>
      <IconTile icon={icon} className="size-11 rounded-full" />
      <div className="space-y-1">
        <h3 className="text-sm font-semibold">{title}</h3>
        {description && <p className="mx-auto max-w-sm text-sm text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  )
}

type HealthStripProps = {
  /** Oldest first. */
  items: readonly { id: string; isOk: boolean }[]
  className?: string
}

/** The last results as bars, to see at a glance when something broke. Say the numbers in words beside it. */
function HealthStrip({ items, className }: HealthStripProps) {
  return (
    <div aria-hidden data-slot="health-strip" className={cn("flex h-8.5 gap-1", className)}>
      {items.map(({ id, isOk }) => (
        <span key={id} className={cn("max-w-10 flex-1 rounded-[3px]", isOk ? "bg-success" : "bg-destructive")} />
      ))}
    </div>
  )
}

export {
  InitialsAvatar, StatusPill, EmptyState, HealthStrip,
  type EmptyStateProps, type HealthStripProps, type InitialsAvatarProps, type StatusPillProps, type StatusPillTone,
}
