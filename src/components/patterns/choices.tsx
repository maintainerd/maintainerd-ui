import * as React from "react"
import { CheckIcon } from "lucide-react"

import { cn } from "../../lib/utils"
import { IconTile, type IconComponent } from "./icon-tile"

type SegmentedOption<T extends string> = { value: T; label: string; icon?: IconComponent }

type SegmentedControlProps<T extends string> = {
  /** Names the group for a screen reader. */
  label: string
  value: T
  onChange: (value: T) => void
  options: readonly SegmentedOption<T>[]
  disabled?: boolean
  className?: string
}

/** A few ways to look at the same thing, such as a table and a list. */
function SegmentedControl<T extends string>({ label, value, onChange, options, disabled, className }: SegmentedControlProps<T>) {
  return (
    <div role="group" aria-label={label} data-slot="segmented-control" className={cn("inline-flex shrink-0 overflow-hidden rounded-md border bg-card", className)}>
      {options.map(({ value: option, label: text, icon: Icon }) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === value}
          disabled={disabled}
          onClick={() => onChange(option)}
          className={cn(
            "inline-flex h-8.5 items-center gap-1.5 px-3 text-[13px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset disabled:opacity-50",
            option === value ? "bg-tint text-tint-foreground" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {Icon && <Icon className="size-4" aria-hidden />}
          {text}
        </button>
      ))}
    </div>
  )
}

type Choice<T extends string> = {
  value: T
  label: string
  description?: React.ReactNode
  icon?: IconComponent
  /** Instead of the icon, such as a brand logo. */
  leading?: React.ReactNode
}

type ChoiceCardsProps<T extends string> = {
  /** The name of the radio buttons; also the start of their ids. */
  name: string
  /** Names the group for a screen reader. */
  label: string
  value: T | null
  onChange: (value: T) => void
  choices: readonly Choice<T>[]
  disabled?: boolean
  required?: boolean
  invalid?: boolean
  describedBy?: string
  /** `row`: icon beside the text. `tile`: icon above centred text, for logos. */
  layout?: "row" | "tile"
  /** The grid, such as "sm:grid-cols-2". */
  className?: string
  /** The chosen radio button, or the first one, so a form can focus it. */
  inputRef?: React.Ref<HTMLInputElement>
}

/**
 * One choice of a few, each with room to say what it is for. They are radio
 * buttons, so arrow keys move the choice and the focus stays on it.
 */
function ChoiceCards<T extends string>({
  name, label, value, onChange, choices, disabled, required, invalid, describedBy, layout = "row", className, inputRef,
}: ChoiceCardsProps<T>) {
  const isTile = layout === "tile"
  return (
    <div
      role="radiogroup"
      aria-label={label}
      aria-required={required || undefined}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      data-slot="choice-cards"
      className={cn("grid gap-3", isTile ? "grid-cols-2 sm:grid-cols-4" : "sm:grid-cols-2", className)}
    >
      {choices.map((choice, index) => {
        const checked = choice.value === value
        const id = `${name}-${choice.value}`
        return (
          <label
            key={choice.value}
            className={cn(
              "group cursor-pointer rounded-[10px] border border-input bg-card transition-colors hover:border-primary has-checked:border-primary has-checked:bg-primary/5 has-checked:ring-1 has-checked:ring-primary has-checked:ring-inset has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring has-disabled:cursor-not-allowed has-disabled:opacity-60",
              isTile ? "flex flex-col items-center gap-2.5 px-3 pt-5 pb-4 text-center" : "flex items-start gap-4 p-5",
            )}
          >
            <input
              ref={checked || (value === null && index === 0) ? inputRef : undefined}
              id={id}
              type="radio"
              name={name}
              value={choice.value}
              checked={checked}
              onChange={() => onChange(choice.value)}
              disabled={disabled}
              aria-label={choice.label}
              aria-describedby={choice.description ? `${id}-about` : undefined}
              className="sr-only"
            />
            {choice.leading ?? (choice.icon && <IconTile icon={choice.icon} />)}
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className={isTile ? "text-sm font-medium" : "text-[15px] font-semibold"}>{choice.label}</span>
              {choice.description && (
                <span id={`${id}-about`} className={cn("text-muted-foreground", isTile ? "text-xs" : "text-sm leading-normal")}>{choice.description}</span>
              )}
            </span>
          </label>
        )
      })}
    </div>
  )
}

/** The box around rows to pick from. It scrolls by itself; give it a max height. */
function PickList({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="pick-list" className={cn("divide-y overflow-y-auto rounded-lg border bg-card", className)} {...props} />
}

type PickRowProps = {
  selected: boolean
  onToggle: () => void
  title: React.ReactNode
  description?: React.ReactNode
  disabled?: boolean
  /** Between the box and the text, such as initials. */
  leading?: React.ReactNode
  /** For technical values, such as addresses. */
  mono?: boolean
}

/**
 * One row to pick. The whole row is one control that the keyboard reaches; the
 * box only shows the state, so nothing fires twice, inside a form either.
 */
function PickRow({ selected, onToggle, title, description, disabled, leading, mono }: PickRowProps) {
  return (
    <div
      role="checkbox"
      aria-checked={selected}
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? -1 : 0}
      data-slot="pick-row"
      onClick={() => {
        if (!disabled) onToggle()
      }}
      onKeyDown={(event) => {
        if (!disabled && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault()
          onToggle()
        }
      }}
      className={cn(
        "flex items-center gap-3 px-3.5 py-2.5 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
        disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "flex size-4 shrink-0 items-center justify-center rounded-[3px] border",
          selected ? "border-primary bg-primary text-primary-foreground" : "border-checkbox bg-card",
        )}
      >
        {selected && <CheckIcon className="size-3.5" />}
      </span>
      {leading}
      <div className="min-w-0 space-y-0.5">
        <p className={cn("text-sm font-medium", mono ? "font-mono break-all" : "break-words")}>{title}</p>
        {description && <p className="text-xs break-words text-muted-foreground">{description}</p>}
      </div>
    </div>
  )
}

/** "2 selected", at the start of the bar with the buttons of a pop-up. */
function PickCount({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="pick-count" className={cn("mr-auto text-[13px] font-medium text-muted-foreground", className)} {...props} />
}

export {
  SegmentedControl, ChoiceCards, PickList, PickRow, PickCount,
  type Choice, type ChoiceCardsProps, type PickRowProps, type SegmentedControlProps, type SegmentedOption,
}
