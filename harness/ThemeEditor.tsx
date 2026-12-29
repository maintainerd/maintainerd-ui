/** The theme settings beside a preview, the way a service puts them on its branding page. */
import { useState } from "react"

import {
  Button,
  SegmentedControl,
  SettingsSections,
  THEME_SECTIONS,
  ThemePreview,
  ThemeSettingsSection,
  applyTheme,
  setThemeMode,
  themeValues,
  toSavedTheme,
  type ThemeMode,
} from "@maintainerd/maintainerd-ui"

export function ThemeEditor() {
  const [mode, setMode] = useState<ThemeMode>("light")
  const [values, setValues] = useState(() => themeValues(null))
  const [open, setOpen] = useState<string | null>("colors")
  const saved = toSavedTheme(values, mode)

  return (
    <section className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-base font-semibold">Theme editor</h2>
        <SegmentedControl
          label="Start from"
          value={mode}
          options={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }]}
          onChange={(next) => { setValues(setThemeMode(values, mode, next)); setMode(next) }}
        />
        <Button size="sm" onClick={() => applyTheme(saved)}>Use on this page</Button>
        <Button size="sm" variant="outline" onClick={() => applyTheme(null)}>Back to the default</Button>
      </div>
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <SettingsSections>
          {THEME_SECTIONS.map((section) => (
            <ThemeSettingsSection key={section.id} section={section} values={values} mode={mode} onChange={setValues} open={open === section.id} onOpenChange={(isOpen) => setOpen(isOpen ? section.id : null)} />
          ))}
        </SettingsSections>
        <div className="flex flex-col gap-3 lg:sticky lg:top-18">
          <ThemePreview theme={saved} brand="Acme" />
          <pre className="rounded-lg bg-ink p-4 text-xs text-white">{JSON.stringify(saved, null, 2)}</pre>
        </div>
      </div>
    </section>
  )
}
