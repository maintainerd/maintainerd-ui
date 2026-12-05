import type { ReactNode } from "react"

import { cn } from "../lib/utils"

export interface BrandIdentity {
  /** Product wordmark. Defaults to the platform name. */
  name?: string
  /** Qualifier rendered below the wordmark. Pass null to hide it. */
  tagline?: string | null
  /** Optional logo image URL supplied by the consuming service. */
  logoUrl?: string
}

export interface BrandLockupProps {
  identity?: BrandIdentity
  /** Render only the mark when the shell is too narrow for text. */
  variant?: "full" | "mark"
  /** Consumer-supplied mark, usually an img or inline svg. */
  mark?: ReactNode
  /** Pixel size applied to the default img mark. */
  size?: number
  className?: string
  markClassName?: string
  labelClassName?: string
  nameClassName?: string
  taglineClassName?: string
  /** Light-on-dark treatment for top navigation bars. */
  onDark?: boolean
}

const defaultIdentity = {
  name: "Maintainerd",
  tagline: "Opensource Cloud Platform",
}

export function BrandLockup({
  identity,
  variant = "full",
  mark,
  size = 28,
  className,
  markClassName,
  labelClassName,
  nameClassName,
  taglineClassName,
  onDark = false,
}: BrandLockupProps) {
  const name = identity?.name?.trim() || defaultIdentity.name
  const tagline = identity?.tagline === null ? undefined : (identity?.tagline?.trim() || defaultIdentity.tagline)

  return (
    <span className={cn("flex min-w-0 items-center gap-2", className)}>
      <span className={cn("flex shrink-0 items-center justify-center", markClassName)}>
        {mark ?? (
          <img
            src={identity?.logoUrl || "/maintainerd-mark.svg"}
            alt=""
            aria-hidden="true"
            width={size}
            height={size}
            className="shrink-0 object-contain"
          />
        )}
      </span>
      {variant === "full" && (
        <span className={cn("flex min-w-0 flex-col justify-center", labelClassName)}>
          <span
            className={cn(
              "truncate font-semibold leading-none tracking-tight",
              tagline ? "text-sm" : "text-lg",
              onDark ? "text-white" : "text-foreground",
              nameClassName,
            )}
          >
            {name}
          </span>
          {tagline && (
            <span
              className={cn(
                "mt-1 truncate text-[11px] font-medium leading-none",
                onDark ? "text-slate-400" : "text-muted-foreground",
                taglineClassName,
              )}
            >
              {tagline}
            </span>
          )}
        </span>
      )}
    </span>
  )
}
