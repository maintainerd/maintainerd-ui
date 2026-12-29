import type * as React from "react"

import { cn } from "../../lib/utils"

/** Any icon component that takes a className, such as a lucide-react icon. */
type IconComponent = React.ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>

type IconTileTone = "default" | "danger" | "warning" | "success"

const TONES: Record<IconTileTone, string> = {
  default: "bg-tint text-tint-foreground",
  danger: "bg-destructive-subtle text-destructive-text",
  warning: "bg-warning-subtle text-warning-text",
  success: "bg-success-subtle text-success-text",
}

const SIZES = {
  sm: "size-8 rounded-md [&>svg]:size-4",
  md: "size-10 rounded-[10px] [&>svg]:size-5",
  lg: "size-12 rounded-xl [&>svg]:size-5.5",
} as const

type IconTileProps = Omit<React.ComponentProps<"span">, "children"> & {
  icon: IconComponent
  tone?: IconTileTone
  size?: keyof typeof SIZES
}

/** The square behind an icon that says what a thing is. Decorative: the words are beside it. */
function IconTile({ icon: Icon, tone = "default", size = "md", className, ...props }: IconTileProps) {
  return (
    <span
      aria-hidden
      data-slot="icon-tile"
      data-md-icon-tile={tone}
      className={cn("flex shrink-0 items-center justify-center", SIZES[size], TONES[tone], className)}
      {...props}
    >
      <Icon />
    </span>
  )
}

export { IconTile, type IconComponent, type IconTileProps, type IconTileTone }
