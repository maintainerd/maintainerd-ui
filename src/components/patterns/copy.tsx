import type * as React from "react"
import { CopyIcon } from "lucide-react"

import { cn } from "../../lib/utils"

type CopyResult = {
  /** After the text is on the clipboard: show it, for example with a toast. */
  onCopied?: () => void
  /** The browser refused, such as on a page without https. */
  onCopyError?: (error: unknown) => void
}

async function copyText(text: string, { onCopied, onCopyError }: CopyResult) {
  try {
    await navigator.clipboard.writeText(text)
    onCopied?.()
  } catch (error) {
    onCopyError?.(error)
  }
}

type CopyFieldProps = CopyResult & {
  value: string
  /** What the button does, such as "Copy the client ID". */
  copyLabel?: string
  /** `block` breaks a long value over lines; `inline` cuts it, for a table cell. */
  variant?: "block" | "inline"
  /** For a value inside a row that is a link itself. */
  stopPropagation?: boolean
  className?: string
}

/** A technical value with its copy button in the same box. */
function CopyField({ value, copyLabel = "Copy", variant = "block", stopPropagation, onCopied, onCopyError, className }: CopyFieldProps) {
  const isBlock = variant === "block"
  return (
    <div
      data-slot="copy-field"
      className={cn("flex min-w-0 items-center gap-1 rounded-md border bg-muted/40 pl-3", isBlock ? "min-h-10 pr-1" : "w-fit max-w-full pr-0.5 pl-2", className)}
    >
      <code className={cn("min-w-0 flex-1 font-mono text-[13px]", isBlock ? "py-1.5 break-all" : "truncate py-1")}>{value}</code>
      <button
        type="button"
        aria-label={copyLabel}
        title={copyLabel}
        onClick={(event) => {
          if (stopPropagation) event.stopPropagation()
          void copyText(value, { onCopied, onCopyError })
        }}
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
          isBlock ? "size-8" : "size-6.5",
        )}
      >
        <CopyIcon className="size-4" aria-hidden />
      </button>
    </div>
  )
}

type SettingsBlockProps = CopyResult & {
  title: React.ReactNode
  /** Name and value of each setting, in the order they are written. */
  settings: readonly (readonly [name: string, value: string])[]
  copyLabel?: string
  className?: string
}

/** Settings to paste into an environment file. Dark in both modes, like a terminal. */
function SettingsBlock({ title, settings, copyLabel = "Copy", onCopied, onCopyError, className }: SettingsBlockProps) {
  return (
    <section data-slot="settings-block" className={cn("rounded-lg bg-ink px-6 pt-5 pb-6 text-white", className)}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold">{title}</h2>
        <button
          type="button"
          onClick={() => void copyText(settings.map(([name, value]) => `${name}=${value}`).join("\n"), { onCopied, onCopyError })}
          className="inline-flex h-8.5 items-center gap-1.5 rounded-md bg-ink-button px-3.5 text-[13px] font-medium text-white transition-colors hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <CopyIcon className="size-3.5" aria-hidden />
          {copyLabel}
        </button>
      </div>
      <pre className="mt-3.5 border-t border-white/15 pt-4 font-mono text-[12.5px] leading-7 [overflow-wrap:anywhere] whitespace-pre-wrap">
        {settings.map(([name, value], index) => (
          <span key={name}>
            {index > 0 && "\n"}
            <span className="text-ink-accent">{name}</span>={value}
          </span>
        ))}
      </pre>
    </section>
  )
}

export { CopyField, SettingsBlock, type CopyFieldProps, type SettingsBlockProps }
