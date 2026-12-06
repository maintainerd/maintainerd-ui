import type * as React from "react"

import { cn } from "../../lib/utils"
import { Card, CardContent } from "./card"

const TONES = {
  neutral: "bg-muted text-muted-foreground",
  info: "bg-info-subtle text-info-text",
  success: "bg-success-subtle text-success-text",
  warning: "bg-warning-subtle text-warning-text",
  danger: "bg-destructive-subtle text-destructive-text",
} as const

type StatusMessageTone = keyof typeof TONES

type StatusMessageProps = {
  /** Any icon component that takes a className, e.g. a lucide-react icon. It is decorative. */
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>
  tone?: StatusMessageTone
  /** The translated heading: an h1 in the `page` layout, an h2 in `shell`. */
  title: React.ReactNode
  /** The translated line of copy under the title. */
  description?: React.ReactNode
  /** The actions. In the page layout, buttons stretch to the card width. */
  children?: React.ReactNode
  /**
   * `page`: the content of a full-page status card (the app wraps it in its
   * login layout). `shell`: a card inside a signed-in shell, so its navigation stays.
   */
  variant?: "page" | "shell"
  /** Announce it with `role="alert"` (an error the user did not ask for). */
  alert?: boolean
  className?: string
}

/**
 * The one status message (UIX-013, UIX-111): an icon disc in a status tone, a
 * title, a line of copy and the actions. Every string comes in as a prop, so
 * the app translates it.
 */
function StatusMessage({
  icon: Icon,
  tone = "neutral",
  title,
  description,
  children,
  variant = "page",
  alert = false,
  className,
}: StatusMessageProps) {
  const role = alert ? "alert" : undefined
  if (variant === "shell") {
    return (
      <Card role={role} className={className}>
        <CardContent className="flex flex-col items-center justify-center gap-4 py-12 text-center">
          <div className={cn("flex size-12 items-center justify-center rounded-full", TONES[tone])}>
            <Icon className="size-6" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-semibold">{title}</h2>
            {description && <p className="mx-auto max-w-sm text-sm text-muted-foreground">{description}</p>}
          </div>
          {children && <div className="flex flex-wrap justify-center gap-2">{children}</div>}
        </CardContent>
      </Card>
    )
  }
  return (
    <div role={role} className={cn("flex flex-col gap-8 text-center", className)}>
      <div className="flex flex-col items-center gap-3">
        <div className={cn("flex size-14 items-center justify-center rounded-full", TONES[tone])}>
          <Icon className="size-7" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="max-w-xs text-sm text-muted-foreground">{description}</p>}
      </div>
      {children && <div className="flex flex-col gap-2 [&>*]:w-full">{children}</div>}
    </div>
  )
}

export { StatusMessage, type StatusMessageProps, type StatusMessageTone }
