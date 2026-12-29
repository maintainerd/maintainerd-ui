import * as React from "react"
import { RotateCcwIcon } from "lucide-react"

import { SettingsSection } from "../components/patterns/settings-section"
import { Button } from "../components/ui/button"
import { Input } from "../components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select"
import { cn } from "../lib/utils"
import type { ThemeMode, ThemeSetting, ThemeSettingSection } from "./settings"
import { changedSettings, isThemeColor, setThemeValue, type ThemeValues } from "./theme"

const TEXTS = {
  reset: "Back to the default",
  pick: "Pick a color",
  wrongColor: "Use a color such as #2563eb, rgb(37 99 235) or navy.",
  small: "Small",
  medium: "Medium",
  large: "Large",
  changed: (count: number) => (count === 0 ? "Default" : count === 1 ? "1 changed" : `${count} changed`),
}

type ThemeSettingsSectionProps = {
  /** One of THEME_SECTIONS. */
  section: ThemeSettingSection
  values: ThemeValues
  mode: ThemeMode
  onChange: (values: ThemeValues) => void
  open: boolean
  onOpenChange: (open: boolean) => void
  disabled?: boolean
  texts?: Partial<typeof TEXTS>
  /** Names in another language, by id: "colors.primary", a group or section id, or its `id.description`. */
  labels?: Readonly<Record<string, string>>
}

/** One part of a theme editor: its settings, which of them were changed, and the way back. */
function ThemeSettingsSection({ section, values, mode, onChange, open, onOpenChange, disabled, texts, labels = {} }: ThemeSettingsSectionProps) {
  const text = { ...TEXTS, ...texts }
  const changed = new Set(changedSettings(values, mode))
  const count = section.groups.flatMap((group) => group.settings).filter(({ id }) => changed.has(id)).length
  return (
    <SettingsSection
      id={`theme-${section.id}`}
      title={labels[section.id] ?? section.title}
      description={labels[`${section.id}.description`] ?? section.description}
      meta={text.changed(count)}
      open={open}
      onOpenChange={onOpenChange}
    >
      <div className="flex flex-col gap-6">
        {section.groups.map((group) => {
          const title = labels[group.id] ?? group.title
          return (
            <fieldset key={group.id} className="min-w-0">
              <legend className="mb-1 text-sm font-semibold">{title}</legend>
              <div className="divide-y">
                {group.settings.map((setting) => (
                  <SettingRow
                    key={setting.id}
                    setting={{ ...setting, label: labels[setting.id] ?? setting.label }}
                    group={title}
                    value={values[setting.id] ?? ""}
                    isChanged={changed.has(setting.id)}
                    disabled={disabled}
                    text={text}
                    onChange={(value) => onChange(setThemeValue(values, mode, setting.id, value))}
                  />
                ))}
              </div>
            </fieldset>
          )
        })}
      </div>
    </SettingsSection>
  )
}

type SettingRowProps = {
  setting: ThemeSetting
  group: string
  value: string
  isChanged: boolean
  disabled?: boolean
  text: typeof TEXTS
  onChange: (value: string) => void
}

function SettingRow({ setting, group, value, isChanged, disabled, text, onChange }: SettingRowProps) {
  // While it is typed a value can be empty or half a colour; the theme keeps what was there.
  const [draft, setDraft] = React.useState<string | null>(null)
  const shown = draft ?? value
  const isWrong = setting.kind === "color" && !isThemeColor(shown)
  const name = `${group}: ${setting.label}`
  const errorId = React.useId()

  const type = (next: string) => {
    setDraft(next)
    if (next.trim()) onChange(next)
  }
  const reset = () => {
    setDraft(null)
    onChange("")
  }

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 py-2" data-slot="theme-setting">
      <span className={cn("min-w-28 flex-1 text-sm", isChanged && "font-semibold")}>{setting.label}</span>
      <span className="flex w-full items-center gap-2 sm:w-56">
        {setting.kind === "color" && (
          <span className="relative size-9 shrink-0 overflow-hidden rounded-md border" style={{ backgroundColor: isWrong ? undefined : shown }}>
            <input
              type="color"
              aria-label={`${name}, ${text.pick}`}
              value={/^#[0-9a-f]{6}$/i.test(shown) ? shown : "#000000"}
              disabled={disabled}
              onChange={(event) => { setDraft(null); onChange(event.target.value) }}
              className="absolute inset-0 size-full cursor-pointer opacity-0"
            />
          </span>
        )}
        {setting.kind === "size" ? (
          <Select value={value} disabled={disabled} onValueChange={onChange}>
            <SelectTrigger aria-label={name} className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="sm">{text.small}</SelectItem>
              <SelectItem value="md">{text.medium}</SelectItem>
              <SelectItem value="lg">{text.large}</SelectItem>
            </SelectContent>
          </Select>
        ) : (
          <Input
            aria-label={name}
            aria-invalid={isWrong || undefined}
            aria-describedby={isWrong ? errorId : undefined}
            value={shown}
            disabled={disabled}
            spellCheck={false}
            className="min-w-0 font-mono text-xs"
            onChange={(event) => type(event.target.value)}
            onBlur={() => { if (draft !== null && !draft.trim()) reset(); else if (!isWrong) setDraft(null) }}
          />
        )}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className={cn("size-9 shrink-0", !isChanged && "invisible")}
          disabled={disabled || !isChanged}
          aria-label={`${name}, ${text.reset}`}
          title={text.reset}
          onClick={reset}
        >
          <RotateCcwIcon className="size-4" />
        </Button>
      </span>
      {isWrong && <p id={errorId} role="alert" className="w-full text-xs text-destructive-text">{text.wrongColor}</p>}
    </div>
  )
}

export { ThemeSettingsSection, type ThemeSettingsSectionProps }
