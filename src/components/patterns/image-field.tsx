import * as React from "react"
import { ImageIcon } from "lucide-react"

import { cn } from "../../lib/utils"
import { Button } from "../ui/button"
import { Input } from "../ui/input"

type ImageFieldProps = {
  id: string
  label: React.ReactNode
  /** Where the picture shows up. */
  description?: React.ReactNode
  /** The address of the current picture; empty for none. */
  value: string
  /** Where the picture is loaded from, when that is not the saved address itself. */
  displayValue?: string
  /** "cover" for a picture that fills its place, "contain" for a logo. */
  fit?: "contain" | "cover"
  /** A new address, typed or returned by `onUpload`; empty when removed. */
  onChange: (url: string) => void
  /** Stores the file and gives back its address. Without it only a link can be used. */
  onUpload?: (file: File) => Promise<string>
  /** Shown while there is no picture of one's own. */
  fallback?: React.ReactNode
  /** The surface behind the picture, for one made for dark pages. */
  previewClassName?: string
  /** What may be uploaded, for the file window. */
  accept?: string
  /** Such as "PNG, JPG, WebP or GIF, up to 2 MB". */
  hint?: React.ReactNode
  error?: string
  disabled?: boolean
  placeholder?: string
  labels?: Partial<{ change: string; upload: string; uploading: string; useLink: string; remove: string; link: string }>
}

const LABELS = { change: "Change", upload: "Upload a picture", uploading: "Uploading…", useLink: "Use a link", remove: "Remove", link: "Address of the picture" }

/** A picture an organization can replace: it shows what is there, and takes a file or a link. */
function ImageField({
  id, label, description, value, displayValue, fit = "contain", onChange, onUpload, fallback, previewClassName,
  accept = "image/png,image/jpeg,image/webp,image/gif", hint, error, disabled, placeholder, labels,
}: ImageFieldProps) {
  const text = { ...LABELS, ...labels }
  const [isOpen, setIsOpen] = React.useState(false)
  const [showsLink, setShowsLink] = React.useState(!onUpload)
  const [isUploading, setIsUploading] = React.useState(false)
  const fileRef = React.useRef<HTMLInputElement>(null)

  const upload = async (file: File | undefined) => {
    if (!file || !onUpload) return
    setIsUploading(true)
    try {
      onChange(await onUpload(file))
      setIsOpen(false)
    } catch {
      // The app says what went wrong through `error`; the picture stays as it was.
    } finally {
      setIsUploading(false)
      if (fileRef.current) fileRef.current.value = ""
    }
  }

  const isShown = isOpen || Boolean(error)
  return (
    <div data-slot="image-field" className="flex flex-col gap-3">
      <div className="flex items-center gap-3.5">
        <span aria-hidden className={cn("flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-card text-muted-foreground", previewClassName)}>
          {value ? <img src={displayValue ?? value} alt="" className={cn("size-full", fit === "cover" ? "object-cover" : "object-contain p-1.5")} /> : (fallback ?? <ImageIcon className="size-5" />)}
        </span>
        <div className="min-w-0 flex-1">
          <p id={`${id}-label`} className="text-sm font-medium">{label}</p>
          {description && <p className="text-[12.5px] leading-snug text-muted-foreground">{description}</p>}
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled}
          aria-expanded={isShown}
          aria-describedby={`${id}-label`}
          onClick={() => setIsOpen(!isShown)}
        >
          {text.change}
        </Button>
      </div>
      {isShown && (
        <div className="flex flex-col gap-2.5 rounded-lg border border-dashed border-checkbox p-4">
          <div className="flex flex-wrap items-center gap-2.5">
            {onUpload && (
              <>
                <input ref={fileRef} type="file" accept={accept} tabIndex={-1} aria-hidden className="hidden" onChange={(event) => void upload(event.target.files?.[0])} />
                <Button type="button" size="sm" disabled={disabled || isUploading} onClick={() => fileRef.current?.click()}>
                  {isUploading ? text.uploading : text.upload}
                </Button>
                {!showsLink && (
                  <Button type="button" size="sm" variant="outline" disabled={disabled} onClick={() => setShowsLink(true)}>{text.useLink}</Button>
                )}
              </>
            )}
            {value && (
              <Button type="button" size="sm" variant="ghost" disabled={disabled} onClick={() => { onChange(""); setIsOpen(false) }}>{text.remove}</Button>
            )}
          </div>
          {showsLink && (
            <Input
              id={id}
              inputMode="url"
              aria-label={text.link}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `${id}-error` : undefined}
              value={value}
              onChange={(event) => onChange(event.target.value)}
              placeholder={placeholder}
              disabled={disabled}
            />
          )}
          {hint && <p className="text-[12.5px] text-muted-foreground">{hint}</p>}
          {error && <p id={`${id}-error`} role="alert" className="text-sm text-destructive-text">{error}</p>}
        </div>
      )}
    </div>
  )
}

export { ImageField, type ImageFieldProps }
