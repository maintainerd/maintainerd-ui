/**
 * @maintainerd/maintainerd-ui — public surface.
 *
 * Nothing here reaches for data, transport or state: no store, no query client,
 * no HTTP client, no router, no react-hook-form. The RHF-bound variants are a
 * separate entry point (`@maintainerd/maintainerd-ui/form`) so importing a Button cannot
 * pull a form library into a consumer's bundle.
 *
 * Re-exports are explicit rather than `export *` so the surface is reviewable in
 * a diff and a new internal helper is not published by accident.
 */

/* ── utilities ─────────────────────────────────────────────────────────────── */
export { cn } from "./lib/utils"
export { initials } from "./lib/initials"
export { useIsMobile } from "./hooks/use-mobile"
export { readableOn, contrastRatio, mixColors, relativeLuminance } from "./lib/contrast"
/* react-toastify stays the app's dependency: the package ships the container
   props, the colour-mode hook and styles/toast.css, the app renders <ToastContainer>. */
export { toasterProps, useColorMode } from "./lib/toaster"

/* ── router injection (see src/navigation/navigation-context.tsx) ──────────── */
export {
  NavigationProvider,
  NavigationLink,
  useNavigation,
  useIsActive,
  defaultIsActive,
  type NavigationProviderProps,
  type NavigationContextValue,
  type NavigationLinkProps,
  type LinkComponent,
  type IsActiveMatcher,
} from "./navigation"

/* ── primitives ────────────────────────────────────────────────────────────── */
export { BrandLockup, LayeredShield, type BrandIdentity, type BrandLockupProps } from "./brand"
export { Alert, AlertTitle, AlertDescription } from "./components/ui/alert"
export { Avatar, AvatarImage, AvatarFallback } from "./components/ui/avatar"
export { Badge, badgeVariants } from "./components/ui/badge"
export { Button, buttonVariants } from "./components/ui/button"
export { Calendar, CalendarDayButton } from "./components/ui/calendar"
export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
} from "./components/ui/card"
export { Checkbox } from "./components/ui/checkbox"
export {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  CommandSeparator,
} from "./components/ui/command"
export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
} from "./components/ui/dialog"
export {
  DropdownMenu,
  DropdownMenuPortal,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
} from "./components/ui/dropdown-menu"
export {
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldContent,
  FieldTitle,
} from "./components/ui/field"
export { Input } from "./components/ui/input"
export { Label } from "./components/ui/label"
export { Popover, PopoverTrigger, PopoverContent, PopoverAnchor } from "./components/ui/popover"
export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "./components/ui/select"
export { Separator } from "./components/ui/separator"
export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
} from "./components/ui/sheet"
export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from "./components/ui/sidebar"
export { Skeleton } from "./components/ui/skeleton"
export { Switch } from "./components/ui/switch"
export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
} from "./components/ui/table"
export { Tabs, TabsList, TabsTrigger, TabsContent } from "./components/ui/tabs"
export { Textarea } from "./components/ui/textarea"
export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "./components/ui/tooltip"

/* ── loading tiers and status (UIX-208, UIX-111) ──────────────────────────── */
/* Every user-visible string is a prop with an English default, so an app
   passes its translations; the package depends on no i18n library. */
export { AppSplash, type AppSplashProps } from "./components/ui/app-splash"
export { RouteProgress, type RouteProgressProps } from "./components/ui/route-progress"
export {
  TableSkeleton,
  ListSkeleton,
  FormSkeleton,
  DetailHeaderSkeleton,
  type SkeletonPatternProps,
} from "./components/ui/skeleton-patterns"
export {
  StatusMessage,
  type StatusMessageProps,
  type StatusMessageTone,
} from "./components/ui/status-message"

/* ── field scaffold ────────────────────────────────────────────────────────── */
/* Presentational and RHF-free on purpose — see src/field/field-shell.tsx. The
   RHF binding that drives it lives in `@maintainerd/maintainerd-ui/form`. */
export { FieldShell } from "./field/field-shell"
export {
  fieldControlProps,
  resolveFieldId,
  FIELD_INVALID_CONTROL_CLASS,
  type FieldShellOwnProps,
} from "./field/field-control"

/* ── patterns: the parts put together the way maintainerd uses them ────────── */
export { IconTile, type IconComponent, type IconTileProps, type IconTileTone } from "./components/patterns/icon-tile"
export { DialogHead, type DialogHeadProps } from "./components/patterns/dialog-head"
export { PageHead, FactList, type Fact, type FactListProps, type PageHeadProps } from "./components/patterns/page-head"
export {
  StepLine,
  FlowSteps,
  StepProgress,
  Wizard,
  type FlowStep,
  type LineStep,
  type StepProgressProps,
  type WizardProps,
} from "./components/patterns/steps"
export {
  SegmentedControl,
  ChoiceCards,
  PickList,
  PickRow,
  PickCount,
  type Choice,
  type ChoiceCardsProps,
  type PickRowProps,
  type SegmentedControlProps,
  type SegmentedOption,
} from "./components/patterns/choices"
export {
  InitialsAvatar,
  StatusPill,
  EmptyState,
  HealthStrip,
  type EmptyStateProps,
  type HealthStripProps,
  type InitialsAvatarProps,
  type StatusPillProps,
  type StatusPillTone,
} from "./components/patterns/display"
export { SidePanel, type SidePanelProps } from "./components/patterns/side-panel"
export { CopyField, SettingsBlock, type CopyFieldProps, type SettingsBlockProps } from "./components/patterns/copy"
export { SettingsSection, SettingsSections, type SettingsSectionProps } from "./components/patterns/settings-section"
export { FormPage, FormActions, type FormPageProps } from "./components/patterns/form-page"
export { ImageField, type ImageFieldProps } from "./components/patterns/image-field"
export {
  AppShell,
  SideNav,
  SidePanelNav,
  TopBar,
  TopBarButton,
  type AppShellProps,
  type SideNavItem,
  type SideNavSection,
  type SideNavSubItem,
  type TopBarProps,
} from "./components/patterns/app-shell"

/* ── theme: what an organization changed, on top of the look ───────────────── */
export {
  THEME_SECTIONS,
  THEME_SETTINGS,
  ThemePreview,
  ThemeScope,
  ThemeSettingsSection,
  applyTheme,
  changedSettings,
  isThemeColor,
  setThemeMode,
  setThemeValue,
  themeMode,
  themeValues,
  themeVariables,
  toSavedTheme,
  type SavedTheme,
  type ThemeMode,
  type ThemePreviewProps,
  type ThemeScopeProps,
  type ThemeSetting,
  type ThemeSettingGroup,
  type ThemeSettingKind,
  type ThemeSettingSection,
  type ThemeSettingsSectionProps,
  type ThemeValues,
} from "./theme"
