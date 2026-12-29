import type * as React from "react"

import { DialogDescription, DialogHeader, DialogTitle } from "../ui/dialog"
import { IconTile, type IconComponent, type IconTileTone } from "./icon-tile"

type DialogHeadProps = {
  icon: IconComponent
  /** Red is for what cannot be undone, amber for what may be lost. */
  tone?: IconTileTone
  title: React.ReactNode
  description?: React.ReactNode
}

/** The top of every pop-up: an icon that shows what it is about, the title, and one sentence. */
function DialogHead({ icon, tone, title, description }: DialogHeadProps) {
  return (
    <DialogHeader data-dialog-head className="flex-row items-start gap-3.5 pr-6 text-left">
      <IconTile icon={icon} tone={tone} />
      <div className="flex min-w-0 flex-col gap-1 pt-px">
        <DialogTitle className="text-[17px] leading-snug">{title}</DialogTitle>
        {description ? <DialogDescription className="leading-normal">{description}</DialogDescription> : null}
      </div>
    </DialogHeader>
  )
}

export { DialogHead, type DialogHeadProps }
