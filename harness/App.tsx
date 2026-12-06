/**
 * The visual harness — every primitive, every variant, side by side.
 *
 * It exists so the primitives can be eyeballed against the auth console (open
 * both, compare a Button) and so the later data-table / forms / app-shell work
 * has somewhere to render. It is NOT published: package.json `files` ships only
 * dist, LICENSE, NOTICE and README.
 *
 * The toggles across the top are the axes that change how a component looks:
 * dark mode (the .dark class), runtime branding (the theme attribute plus
 * --md-* values), which scope attribute carries it (data-md-theme, or the
 * deprecated data-console-theme), the opt-in "derived" variant, and the router
 * injection.
 * The sample --md-* values below deliberately live HERE and not in the library —
 * they are what a service supplies, and the library must never contain them.
 */
import { useState } from "react"
import { BellIcon, CheckIcon, CircleAlertIcon, PlusIcon, SearchIcon, SettingsIcon, TrashIcon } from "lucide-react"

import {
  Alert,
  AlertDescription,
  AlertTitle,
  AppSplash,
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Calendar,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  DetailHeaderSkeleton,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
  FieldShell,
  FormSkeleton,
  Input,
  Label,
  ListSkeleton,
  NavigationProvider,
  Popover,
  PopoverContent,
  PopoverTrigger,
  RouteProgress,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  Skeleton,
  StatusMessage,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  useIsActive,
} from "@maintainerd/maintainerd-ui"

/** What a service would push onto <html> after loading a tenant's branding. */
const SAMPLE_BRAND_VARS: Record<string, string> = {
  "--md-button-primary-bg": "#0f766e",
  "--md-button-primary-hover": "#115e59",
  "--md-button-primary-text": "#ffffff",
  "--md-button-primary-radius": "999px",
  "--md-button-primary-height": "2.5rem",
  "--md-button-primary-padding-x": "1.25rem",
  "--md-button-primary-border": "transparent",
  "--md-button-primary-border-width": "1px",
  "--md-outline-button-radius": "999px",
  "--md-outline-button-border": "#0f766e",
  "--md-outline-button-text": "#0f766e",
  "--md-outline-button-bg": "transparent",
  "--md-outline-button-border-width": "1px",
  "--md-outline-button-height": "2.5rem",
  "--md-outline-button-padding-x": "1.25rem",
  "--md-card-bg": "#ffffff",
  "--md-card-border": "#99f6e4",
  "--md-card-border-width": "1px",
  "--md-card-radius": "12px",
  "--md-card-text": "#134e4a",
  "--md-input-radius": "999px",
  "--md-input-height": "2.5rem",
  "--md-input-border": "#5eead4",
  "--md-input-border-width": "1px",
  "--md-input-bg": "#ffffff",
  "--md-input-text": "#134e4a",
  "--md-table-header-bg": "#ccfbf1",
  "--md-table-header-text": "#134e4a",
  "--md-table-row-hover": "#f0fdfa",
  "--md-table-container-radius": "12px",
  "--md-table-container-border": "#99f6e4",
  "--md-table-container-border-width": "1px",
  "--md-auth-page-bg": "linear-gradient(180deg, #f0fdfa 0%, #ccfbf1 100%)",
  "--md-auth-form-bg": "#ffffff",
  "--md-auth-form-border": "#5eead4",
  "--md-auth-form-text": "#134e4a",
  "--md-top-panel-bg": "#134e4a",
  "--md-top-panel-text": "#f0fdfa",
  "--md-top-panel-border": "#0f766e",
  "--md-side-panel-section-text": "#0f766e",
  "--md-sidebar-item-active-bg": "#ccfbf1",
  "--md-sidebar-item-active-text": "#134e4a",
}

/** Which <html> attribute carries the theme: the 0.3.0 name or the deprecated one. */
type ThemeScope = "data-md-theme" | "data-console-theme"

function applyBrand(active: boolean, scope: ThemeScope, derived: boolean) {
  const root = document.documentElement
  root.removeAttribute("data-md-theme")
  root.removeAttribute("data-console-theme")
  root.removeAttribute("data-md-theme-variant")
  if (!active) {
    for (const name of Object.keys(SAMPLE_BRAND_VARS)) root.style.removeProperty(name)
    return
  }
  for (const [name, value] of Object.entries(SAMPLE_BRAND_VARS)) {
    root.style.setProperty(name, value)
  }
  root.setAttribute(scope, "active")
  // The variant only exists on the 0.3.0 attribute.
  if (derived && scope === "data-md-theme") root.setAttribute("data-md-theme-variant", "derived")
}

function Section({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <div>
        <h2 className="text-base font-semibold">{title}</h2>
        {note && <p className="text-muted-foreground text-sm">{note}</p>}
      </div>
      <div className="flex flex-wrap items-start gap-3">{children}</div>
    </section>
  )
}

/** Proof that a nav item's active state comes from the injected activePath. */
function NavProbe({ href }: { href: string }) {
  const active = useIsActive(href)
  return (
    <Badge variant={active ? "default" : "outline"}>
      {href} → {active ? "active" : "inactive"}
    </Badge>
  )
}

const ROWS = [
  { id: "cli-01", name: "Console client", status: "Active", updated: "2 hours ago" },
  { id: "cli-02", name: "Mobile client", status: "Pending", updated: "yesterday" },
  { id: "cli-03", name: "Service worker", status: "Disabled", updated: "3 days ago" },
]

export function App() {
  const [dark, setDark] = useState(false)
  const [branded, setBranded] = useState(false)
  const [scope, setScope] = useState<ThemeScope>("data-md-theme")
  const [derived, setDerived] = useState(false)
  const [checkbox, setCheckbox] = useState<boolean | "indeterminate">("indeterminate")

  function toggleDark(next: boolean) {
    setDark(next)
    document.documentElement.classList.toggle("dark", next)
  }

  function toggleBrand(next: boolean) {
    setBranded(next)
    applyBrand(next, scope, derived)
  }

  function toggleLegacyScope(legacy: boolean) {
    const next: ThemeScope = legacy ? "data-console-theme" : "data-md-theme"
    setScope(next)
    applyBrand(branded, next, derived)
  }

  function toggleDerived(next: boolean) {
    setDerived(next)
    applyBrand(branded, scope, next)
  }

  return (
    <NavigationProvider activePath="/clients/cli-01">
      <SidebarProvider>
        <Sidebar collapsible="icon">
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Primitives</SidebarGroupLabel>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton isActive tooltip="Overview">
                    <SettingsIcon />
                    <span>Overview</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Notifications">
                    <BellIcon />
                    <span>Notifications</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>

        <SidebarInset>
          <header className="flex items-center gap-3 border-b px-4 py-3">
            <SidebarTrigger />
            <span className="font-semibold">@maintainerd/maintainerd-ui harness</span>
            <div className="ml-auto flex items-center gap-4">
              <Label className="gap-2">
                <Switch checked={dark} onCheckedChange={toggleDark} />
                Dark
              </Label>
              <Label className="gap-2">
                <Switch checked={branded} onCheckedChange={toggleBrand} />
                Branded (--md-*)
              </Label>
              <Label className="gap-2">
                <Switch checked={scope === "data-console-theme"} onCheckedChange={toggleLegacyScope} />
                Legacy data-console-theme
              </Label>
              <Label className="gap-2">
                <Switch checked={derived} onCheckedChange={toggleDerived} />
                Derived variant
              </Label>
            </div>
          </header>

          <main className="flex flex-col gap-10 p-6">
            <Section
              title="Button"
              note="Six variants x six sizes. data-variant / data-size are what the brand layer targets."
            >
              <Button>Default</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="destructive">Destructive</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="link">Link</Button>
              <Button size="sm">Small</Button>
              <Button size="lg">Large</Button>
              <Button size="icon" aria-label="Add">
                <PlusIcon />
              </Button>
              <Button size="icon-sm" aria-label="Delete" variant="outline">
                <TrashIcon />
              </Button>
              <Button disabled>Disabled</Button>
              <Button>
                <CheckIcon /> With icon
              </Button>
            </Section>

            <Section title="Badge">
              <Badge>Default</Badge>
              <Badge variant="secondary">Secondary</Badge>
              <Badge variant="destructive">Destructive</Badge>
              <Badge variant="outline">Outline</Badge>
            </Section>

            <Section title="Alert">
              <Alert className="max-w-md">
                <BellIcon />
                <AlertTitle>Rotation scheduled</AlertTitle>
                <AlertDescription>The signing key rotates in 6 days.</AlertDescription>
              </Alert>
              <Alert variant="destructive" className="max-w-md">
                <AlertTitle>Token exchange failed</AlertTitle>
                <AlertDescription>The client secret was rejected.</AlertDescription>
              </Alert>
            </Section>

            <Section title="Card">
              <Card className="w-80">
                <CardHeader>
                  <CardTitle>Console client</CardTitle>
                  <CardDescription>Confidential · authorization_code</CardDescription>
                  <CardAction>
                    <Badge variant="outline">Active</Badge>
                  </CardAction>
                </CardHeader>
                <CardContent className="text-sm">Redirects to /oauth/callback.</CardContent>
                <CardFooter className="justify-end gap-2">
                  <Button variant="outline" size="sm">
                    Edit
                  </Button>
                  <Button size="sm">Open</Button>
                </CardFooter>
              </Card>
            </Section>

            <Section title="Table">
              <div className="w-full max-w-2xl">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Updated</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {ROWS.map((row) => (
                      <TableRow key={row.id}>
                        <TableCell>{row.name}</TableCell>
                        <TableCell>{row.status}</TableCell>
                        <TableCell>{row.updated}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </Section>

            <Section title="Tabs">
              <Tabs defaultValue="general" className="w-full max-w-xl">
                <TabsList>
                  <TabsTrigger value="general">General</TabsTrigger>
                  <TabsTrigger value="scopes">Scopes</TabsTrigger>
                  <TabsTrigger value="audit" disabled>
                    Audit
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="general" className="pt-4 text-sm">
                  Underline tabs — active trigger draws a 2px line over the list border.
                </TabsContent>
                <TabsContent value="scopes" className="pt-4 text-sm">
                  openid, profile, email
                </TabsContent>
              </Tabs>
            </Section>

            <Section title="Inputs" note="Input, Textarea, Select, Checkbox (tri-state), Switch, Label.">
              <div className="grid w-full max-w-xl gap-4">
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="harness-name">Client name</FieldLabel>
                    <Input id="harness-name" placeholder="Console client" />
                    <FieldDescription>Shown on the consent screen.</FieldDescription>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="harness-desc">Description</FieldLabel>
                    <Textarea id="harness-desc" placeholder="Optional" />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="harness-type">Client type</FieldLabel>
                    <Select>
                      <SelectTrigger id="harness-type">
                        <SelectValue placeholder="Select a type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="confidential">Confidential</SelectItem>
                        <SelectItem value="public">Public</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                  <FieldSeparator>or</FieldSeparator>
                  <Field>
                    <FieldLabel htmlFor="harness-secret">Client secret</FieldLabel>
                    <Input id="harness-secret" aria-invalid="true" defaultValue="too-short" />
                    <FieldError>Must be at least 32 characters.</FieldError>
                  </Field>
                </FieldGroup>

                <FieldShell
                  fieldId="harness-shell"
                  label="Redirect URI"
                  required
                  description="Exact match, no wildcards."
                >
                  <Input id="harness-shell" placeholder="https://…" />
                </FieldShell>

                <div className="flex flex-wrap items-center gap-6">
                  <Label className="gap-2">
                    <Checkbox checked={checkbox} onCheckedChange={setCheckbox} />
                    Tri-state ({String(checkbox)})
                  </Label>
                  <Label className="gap-2">
                    <Checkbox disabled />
                    Disabled
                  </Label>
                  <Label className="gap-2">
                    <Switch defaultChecked />
                    Enabled
                  </Label>
                  <Label className="gap-2">
                    <Switch disabled />
                    Disabled
                  </Label>
                </div>
              </div>
            </Section>

            <Section title="Overlays" note="Dialog, Sheet, Popover, DropdownMenu, Tooltip, Command.">
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline">Dialog</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Revoke client</DialogTitle>
                    <DialogDescription>Existing tokens stop working immediately.</DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <Button variant="outline">Cancel</Button>
                    <Button variant="destructive">Revoke</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline">Sheet</Button>
                </SheetTrigger>
                <SheetContent>
                  <SheetHeader>
                    <SheetTitle>Filters</SheetTitle>
                    <SheetDescription>Narrow the client list.</SheetDescription>
                  </SheetHeader>
                </SheetContent>
              </Sheet>

              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline">Popover</Button>
                </PopoverTrigger>
                <PopoverContent className="text-sm">Anchored, portalled content.</PopoverContent>
              </Popover>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline">Dropdown</Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>Edit</DropdownMenuItem>
                  <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline">Tooltip</Button>
                </TooltipTrigger>
                <TooltipContent>Zero delay, arrow attached.</TooltipContent>
              </Tooltip>

              <Command className="w-64 rounded-md border">
                <CommandInput placeholder="Search features…" />
                <CommandList>
                  <CommandEmpty>No results.</CommandEmpty>
                  <CommandGroup heading="Pages">
                    <CommandItem>
                      <SearchIcon />
                      Clients
                    </CommandItem>
                    <CommandItem>
                      <SettingsIcon />
                      Settings
                    </CommandItem>
                  </CommandGroup>
                </CommandList>
              </Command>
            </Section>

            <Section title="Calendar">
              <Calendar mode="single" className="rounded-md border" />
            </Section>

            <Section title="Avatar, Separator, Skeleton">
              <Avatar>
                <AvatarFallback>RS</AvatarFallback>
              </Avatar>
              <div className="flex h-8 items-center gap-3">
                <span className="text-sm">left</span>
                <Separator orientation="vertical" />
                <span className="text-sm">right</span>
              </div>
              <div className="flex w-48 flex-col gap-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            </Section>

            <Section
              title="Loading tiers"
              note="AppSplash and RouteProgress are shown with delayMs={0}; in an app they stay blank for 150 ms. Every label is a prop."
            >
              <div className="w-full overflow-hidden rounded-md border">
                <AppSplash
                  className="min-h-48"
                  delayMs={0}
                  lockup={<span className="font-semibold">maintainerd</span>}
                  message="Signing in…"
                />
              </div>
              <div className="w-full">
                <RouteProgress delayMs={0} label="Loading page" />
              </div>
              <div className="grid w-full gap-4 md:grid-cols-2">
                <TableSkeleton rows={3} label="Loading users" />
                <ListSkeleton rows={2} />
                <FormSkeleton fields={2} />
                <DetailHeaderSkeleton />
              </div>
            </Section>

            <Section title="StatusMessage" note="page (left) and shell (right) layouts">
              <div className="grid w-full gap-4 md:grid-cols-2">
                <StatusMessage icon={CircleAlertIcon} tone="danger" title="Link expired" description="Ask for a new sign-in link.">
                  <Button>Back to sign in</Button>
                </StatusMessage>
                <StatusMessage icon={CircleAlertIcon} tone="info" variant="shell" title="Client not found" description="It may have been deleted.">
                  <Button variant="outline">Back to clients</Button>
                </StatusMessage>
              </div>
            </Section>

            <Section
              title="Auth app surfaces"
              note={`The identity attributes branded since 0.3.0: data-auth-identity-* shell and card, and the neutral data-md-top-* / data-md-sidebar-* shell. Turn on "Derived variant" to see identity's card muted text, icon chips and link colour.`}
            >
              <div data-auth-identity-account-shell className="w-full overflow-hidden rounded-md border">
                <header data-md-top-panel className="flex h-12 items-center gap-3 border-b px-4">
                  <span data-md-top-logo-label className="font-semibold">
                    Identity
                  </span>
                  <Button variant="ghost" size="sm" data-md-top-logout className="ml-auto">
                    Sign out
                  </Button>
                </header>
                <div className="flex gap-4 p-4">
                  <aside data-md-sidebar className="flex w-48 flex-col gap-1 rounded-md border p-2">
                    <p data-md-sidebar-section data-md-sidebar-section-label className="px-2 text-xs font-medium">
                      Account
                    </p>
                    <a data-md-sidebar-item data-active="true" href="#profile" className="flex items-center gap-2 px-2 text-sm">
                      <SettingsIcon className="size-4" /> Profile
                    </a>
                    <a data-md-sidebar-item href="#security" className="flex items-center gap-2 px-2 text-sm">
                      <BellIcon className="size-4" /> Security
                    </a>
                  </aside>
                  <Card className="flex-1">
                    <CardHeader>
                      <CardTitle>Linked identities</CardTitle>
                      <CardDescription>Muted text follows the listing meta colour under the variant.</CardDescription>
                    </CardHeader>
                    <CardContent className="flex items-center gap-3">
                      <div className="bg-muted text-muted-foreground flex items-center justify-center rounded-md">
                        <BellIcon className="size-4" />
                      </div>
                      <Button variant="link">Manage</Button>
                    </CardContent>
                  </Card>
                </div>
              </div>
              <div data-auth-identity-shell className="flex w-full justify-center rounded-md p-8">
                <div data-auth-identity-card className="w-full max-w-sm space-y-4 rounded-md border p-6">
                  <p className="font-semibold">Sign in</p>
                  <Input placeholder="Email" />
                  <Button className="w-full">Continue</Button>
                </div>
              </div>
            </Section>

            <Section
              title="Router injection"
              note='activePath="/clients/cli-01" is pushed in by this harness; no router is installed.'
            >
              <NavProbe href="/clients" />
              <NavProbe href="/clients/cli-01" />
              <NavProbe href="/clients-archive" />
              <NavProbe href="/users" />
            </Section>
          </main>
        </SidebarInset>
      </SidebarProvider>
    </NavigationProvider>
  )
}
