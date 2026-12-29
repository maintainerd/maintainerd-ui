import * as React from "react"
import { BellIcon, CircleHelpIcon, LayoutDashboardIcon, MenuIcon, SettingsIcon, UsersIcon } from "lucide-react"

import { StatusPill } from "../components/patterns/display"
import { IconTile } from "../components/patterns/icon-tile"
import { Button } from "../components/ui/button"
import { Card } from "../components/ui/card"
import { Checkbox } from "../components/ui/checkbox"
import { Input } from "../components/ui/input"
import { Switch } from "../components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table"
import { cn } from "../lib/utils"
import { ThemeScope } from "./theme-scope"
import type { SavedTheme } from "./theme"

const TEXTS = {
  dashboard: "Dashboard",
  section: "Access",
  people: "People",
  settings: "Settings",
  title: "People",
  subtitle: "Everyone who can sign in",
  add: "Add person",
  export: "Export",
  search: "Search by name",
  name: "Name",
  status: "Status",
  active: "Active",
  pending: "Pending",
  blocked: "Blocked",
  notify: "Tell me about new people",
  remove: "Delete",
}

type ThemePreviewProps = {
  theme: SavedTheme | null | undefined
  /** Logo and name on the top bar. */
  brand?: React.ReactNode
  /** What a screen reader says in place of the picture. */
  label?: string
  /** The words in it, in another language. */
  texts?: Partial<typeof TEXTS>
  className?: string
}

/** A small page of an app with the theme on it. A picture: nothing in it can be used. */
function ThemePreview({ theme, brand, label = "How the app looks", texts, className }: ThemePreviewProps) {
  const text = { ...TEXTS, ...texts }
  const people = [
    { name: "Ana Reyes", label: text.active, status: "active", tone: "positive" },
    { name: "Bo Lee", label: text.pending, status: "pending", tone: "attention" },
    { name: "Cy Cruz", label: text.blocked, status: "blocked", tone: "negative" },
  ] as const
  const navigation = [
    { title: text.dashboard, icon: LayoutDashboardIcon },
    { title: text.people, icon: UsersIcon, isActive: true },
    { title: text.settings, icon: SettingsIcon },
  ]
  return (
    <div role="img" aria-label={label} data-slot="theme-preview" className={cn("@container", className)}>
      <ThemeScope theme={theme} inert className="overflow-hidden rounded-lg border text-sm">
        <div data-md-top-panel="" className="flex h-12 items-center gap-2.5 border-b px-3">
          <span data-md-top-control="" className="flex size-8! min-w-0! items-center justify-center"><MenuIcon className="size-4" /></span>
          <span className="min-w-0 flex-1 truncate font-semibold">{brand}</span>
          <span data-md-top-control="" className="hidden size-8! min-w-0! items-center justify-center @sm:flex"><CircleHelpIcon className="size-4" /></span>
          <span data-md-top-control="" className="flex size-8! min-w-0! items-center justify-center"><BellIcon className="size-4" /></span>
        </div>
        <div className="flex">
          <div data-md-sidebar="" className="hidden w-40 shrink-0 flex-col gap-0.5 border-r p-2.5 @lg:flex">
            {navigation.map(({ title, icon: Icon, isActive }, index) => (
              <React.Fragment key={title}>
                {index === 1 && <span data-md-sidebar-section-label="" className="flex h-7! items-center px-2 font-semibold">{text.section}</span>}
                <span data-md-sidebar-item="" data-active={isActive} className={cn("flex h-8! items-center gap-2 px-2", isActive && "font-semibold")}>
                  <Icon className="size-4 shrink-0" />
                  <span className="truncate">{title}</span>
                </span>
              </React.Fragment>
            ))}
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-3.5 p-4">
            <div className="flex flex-wrap items-center gap-3">
              <IconTile icon={UsersIcon} />
              <div className="min-w-0 flex-1">
                <p className="text-base font-semibold">{text.title}</p>
                <p className="truncate text-xs text-muted-foreground">{text.subtitle}</p>
              </div>
              <div className="flex gap-2">
                <Button type="button" variant="outline" className="hidden @2xl:inline-flex">{text.export}</Button>
                <Button type="button">{text.add}</Button>
              </div>
            </div>
            <Input readOnly tabIndex={-1} placeholder={text.search} />
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{text.name}</TableHead>
                  <TableHead>{text.status}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {people.map((person) => (
                  <TableRow key={person.name}>
                    <TableCell>{person.name}</TableCell>
                    <TableCell><StatusPill label={person.label} status={person.status} tone={person.tone} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <Card className="flex-row flex-wrap items-center gap-3 p-3.5">
              <Checkbox checked tabIndex={-1} />
              <span className="min-w-0 flex-1 truncate">{text.notify}</span>
              <Switch checked tabIndex={-1} />
              <Button type="button" variant="destructive" size="sm">{text.remove}</Button>
            </Card>
          </div>
        </div>
      </ThemeScope>
    </div>
  )
}

export { ThemePreview, type ThemePreviewProps }
