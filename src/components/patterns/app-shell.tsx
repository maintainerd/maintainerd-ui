import * as React from "react"
import { ChevronRight, MenuIcon } from "lucide-react"

import { cn } from "../../lib/utils"
import { NavigationLink, useNavigation } from "../../navigation/navigation-context"
import { Button } from "../ui/button"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  useSidebar,
} from "../ui/sidebar"
import type { IconComponent } from "./icon-tile"

const TOP_BAR_BUTTONS = {
  icon: { attribute: "data-md-top-control", className: "" },
  dropdown: { attribute: "data-md-top-dropdown-trigger", className: "gap-2 px-3" },
  search: { attribute: "data-md-top-search-trigger", className: "gap-2 px-3" },
  create: { attribute: "data-md-top-create", className: "gap-2" },
  profile: { attribute: "data-md-top-profile-trigger", className: "gap-2 px-2" },
} as const

type TopBarButtonProps = Omit<React.ComponentProps<typeof Button>, "variant" | "size"> & {
  /** What it is on the bar; each has its own look and theme settings. */
  variant?: keyof typeof TOP_BAR_BUTTONS
}

/** A button on the dark bar. */
function TopBarButton({ variant = "icon", className, ...props }: TopBarButtonProps) {
  const { attribute, className: base } = TOP_BAR_BUTTONS[variant]
  return (
    <Button
      {...{ [attribute]: "" }}
      // Not "button": the bar has its own colours, and the plain button's would win.
      data-slot="top-bar-button"
      variant="ghost"
      size={variant === "icon" ? "icon" : "default"}
      className={cn("shrink-0", base, className)}
      {...props}
    />
  )
}

type TopBarProps = React.ComponentProps<"header"> & {
  /** Logo and name; use BrandLockup with `onDark`, or your own. */
  brand?: React.ReactNode
  /** Sits right of the brand, usually a search box. */
  search?: React.ReactNode
  /** Right end: create, help and account menus. */
  actions?: React.ReactNode
  /** Name of the button that opens and closes the side menu. Leave the menu out with null. */
  menuLabel?: string | null
}

/** The dark bar over the whole width. It stays in place while the page scrolls. */
function TopBar({ brand, search, actions, menuLabel = "Open or close the menu", className, ...props }: TopBarProps) {
  return (
    <header
      data-slot="top-bar"
      data-md-top-panel=""
      className={cn("fixed inset-x-0 top-0 z-30 flex h-14 items-center gap-3 border-b px-4 sm:px-6", className)}
      {...props}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {menuLabel !== null && <MenuToggle label={menuLabel} />}
        {brand}
        {search && <div className="flex min-w-0 items-center lg:ml-6">{search}</div>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-1.5">{actions}</div>}
    </header>
  )
}

function MenuToggle({ label }: { label: string }) {
  const { toggleSidebar } = useSidebar()
  return (
    <TopBarButton data-sidebar="trigger" data-slot="sidebar-trigger" aria-label={label} onClick={toggleSidebar}>
      <MenuIcon aria-hidden="true" />
    </TopBarButton>
  )
}

type SideNavSubItem = { title: string; href: string }
type SideNavItem = {
  title: string
  /** Where the item goes. With `items` it only opens and closes them. */
  href: string
  icon?: IconComponent
  /** Other pages that belong to this item and light it up. */
  alsoActiveOn?: readonly string[]
  items?: readonly SideNavSubItem[]
}
type SideNavSection = { label?: string; items: readonly SideNavItem[] }

/**
 * The menu at the side. Links and the current page come from NavigationProvider.
 * A group opens by itself when the page in it is the current one.
 */
function SideNav({ sections, label = "Main" }: { sections: readonly SideNavSection[]; label?: string }) {
  const { activePath, isActive } = useNavigation()
  const navRef = React.useRef<HTMLElement>(null)
  // What the person opened or closed by hand wins, until they go to a page inside.
  const [chosen, setChosen] = React.useState<Record<string, boolean>>({})
  const [lastPath, setLastPath] = React.useState(activePath)
  const current = (href: string) => isActive(href, activePath)
  const isCurrent = (item: SideNavItem) =>
    current(item.href) || !!item.alsoActiveOn?.some(current) || !!item.items?.some((sub) => current(sub.href))

  if (lastPath !== activePath) {
    setLastPath(activePath)
    const inside = sections.flatMap((section) => section.items).filter((item) => item.items && isCurrent(item))
    if (inside.length > 0) setChosen((old) => ({ ...old, ...Object.fromEntries(inside.map((item) => [item.title, true])) }))
  }

  // On a short window the menu scrolls: keep the current page's item in sight.
  React.useEffect(() => {
    navRef.current?.querySelector<HTMLElement>('[data-active="true"]')?.scrollIntoView?.({ block: "nearest" })
  }, [activePath])

  return (
    <nav ref={navRef} aria-label={label} data-slot="side-nav">
      {sections.map((section, index) => (
        <SidebarGroup key={section.label ?? index} className="px-0 py-1.5">
          {section.label && (
            <SidebarGroupLabel data-md-sidebar-section-label="" className="h-7 px-2 font-semibold">
              {section.label}
            </SidebarGroupLabel>
          )}
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              {section.items.map((item) => {
                const active = isCurrent(item)
                const itemClass = cn("px-2 font-medium [&>svg]:size-[1.125rem] [&>svg]:[stroke-width:1.5]", active && "data-[active=true]:font-semibold [&>svg]:[stroke-width:2.25]")
                if (!item.items) {
                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton data-md-sidebar-item="" asChild isActive={active} tooltip={item.title} className={itemClass}>
                        <NavigationLink href={item.href} aria-current={active ? "page" : undefined}>
                          {item.icon && <item.icon aria-hidden="true" />}
                          <span>{item.title}</span>
                        </NavigationLink>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                }
                const isOpen = chosen[item.title] ?? active
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      data-md-sidebar-item=""
                      isActive={active}
                      aria-expanded={isOpen}
                      tooltip={item.title}
                      className={itemClass}
                      onClick={() => setChosen({ ...chosen, [item.title]: !isOpen })}
                    >
                      {item.icon && <item.icon aria-hidden="true" />}
                      <span>{item.title}</span>
                      <ChevronRight
                        aria-hidden="true"
                        data-md-sidebar-chevron=""
                        className={cn("ml-auto size-4! transition-transform", isOpen && "rotate-90")}
                      />
                    </SidebarMenuButton>
                    {isOpen && (
                      <SidebarMenuSub className="mx-0 gap-0.5 border-l-0 px-0 py-1">
                        {item.items.map((sub) => {
                          const subActive = current(sub.href)
                          return (
                            <SidebarMenuSubItem key={sub.title}>
                              <SidebarMenuSubButton
                                data-md-sidebar-sub-item=""
                                asChild
                                isActive={subActive}
                                className={cn("w-full translate-x-0 pr-2 pl-[2.125rem] font-medium", subActive && "font-semibold")}
                              >
                                <NavigationLink href={sub.href} aria-current={subActive ? "page" : undefined}>
                                  <span>{sub.title}</span>
                                </NavigationLink>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          )
                        })}
                      </SidebarMenuSub>
                    )}
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      ))}
    </nav>
  )
}

/** The panel SideNav sits in, under the top bar. On a phone it slides in. */
function SidePanelNav({ children, className, ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar
      data-md-sidebar=""
      collapsible="offcanvas"
      className={cn("top-14! h-[calc(100svh-3.5rem)]!", className)}
      {...props}
    >
      <SidebarContent className="gap-1 px-3 pt-4 pb-4">{children}</SidebarContent>
    </Sidebar>
  )
}

type AppShellProps = {
  /** Usually <TopBar>. */
  topBar: React.ReactNode
  /** Usually <SideNav>. */
  nav: React.ReactNode
  children: React.ReactNode
  className?: string
}

/** Top bar, side menu and page. Wrap the app in NavigationProvider for its links. */
function AppShell({ topBar, nav, children, className }: AppShellProps) {
  return (
    <SidebarProvider style={{ "--sidebar-width": "17rem" } as React.CSSProperties}>
      {topBar}
      <SidePanelNav>{nav}</SidePanelNav>
      <SidebarInset className={cn("min-w-0 pt-14", className)}>{children}</SidebarInset>
    </SidebarProvider>
  )
}

export { AppShell, SideNav, SidePanelNav, TopBar, TopBarButton }
export type { AppShellProps, TopBarButtonProps, SideNavItem, SideNavSection, SideNavSubItem, TopBarProps }
