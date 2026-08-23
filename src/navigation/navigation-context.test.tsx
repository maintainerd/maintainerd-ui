import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import {
  NavigationLink,
  NavigationProvider,
  defaultIsActive,
  useIsActive,
  type LinkComponent,
} from "./navigation-context"

/** Stands in for react-router's Link, which takes `to` rather than `href`. */
const RouterLink: LinkComponent = ({ href, children, ...props }) => (
  <a data-router="test" href={`#${href}`} {...props}>
    {children}
  </a>
)

function ActiveProbe({ href }: { href: string }) {
  return <span data-testid={href}>{String(useIsActive(href))}</span>
}

describe("defaultIsActive", () => {
  it.each([
    ["/users", "/users", true],
    ["/users", "/users/42", true],
    ["/users", "/users/42/sessions", true],
    ["/users", "/users-archive", false],
    ["/users", "/", false],
    ["/users", undefined, false],
    ["/", "/", true],
    ["/", "/users", false],
    ["/users/", "/users/42", true],
  ] as const)("(%s, %s) -> %s", (href, activePath, expected) => {
    expect(defaultIsActive(href, activePath)).toBe(expected)
  })
})

describe("NavigationProvider", () => {
  it("renders a plain anchor with no provider at all", () => {
    // The zero-config path: a consumer with no router must still get links.
    render(<NavigationLink href="/clients">Clients</NavigationLink>)
    const link = screen.getByRole("link", { name: "Clients" })
    expect(link).toHaveAttribute("href", "/clients")
    expect(link).not.toHaveAttribute("data-router")
  })

  it("routes every link through the injected component", () => {
    render(
      <NavigationProvider LinkComponent={RouterLink}>
        <NavigationLink href="/clients">Clients</NavigationLink>
      </NavigationProvider>,
    )
    const link = screen.getByRole("link", { name: "Clients" })
    expect(link).toHaveAttribute("data-router", "test")
    expect(link).toHaveAttribute("href", "#/clients")
  })

  it("forwards arbitrary anchor props to the injected component", () => {
    render(
      <NavigationProvider LinkComponent={RouterLink}>
        <NavigationLink href="/clients" className="nav-item" target="_blank" aria-label="Client list">
          Clients
        </NavigationLink>
      </NavigationProvider>,
    )
    const link = screen.getByRole("link", { name: "Client list" })
    expect(link).toHaveClass("nav-item")
    expect(link).toHaveAttribute("target", "_blank")
  })

  it("derives active state from the injected activePath, not from location", () => {
    render(
      <NavigationProvider activePath="/users/42">
        <ActiveProbe href="/users" />
        <ActiveProbe href="/clients" />
      </NavigationProvider>,
    )
    expect(screen.getByTestId("/users")).toHaveTextContent("true")
    expect(screen.getByTestId("/clients")).toHaveTextContent("false")
  })

  it("honours a custom isActive matcher", () => {
    // "Which nav item is current" is a product decision — exact match here.
    render(
      <NavigationProvider activePath="/users/42" isActive={(href, path) => href === path}>
        <ActiveProbe href="/users" />
        <ActiveProbe href="/users/42" />
      </NavigationProvider>,
    )
    expect(screen.getByTestId("/users")).toHaveTextContent("false")
    expect(screen.getByTestId("/users/42")).toHaveTextContent("true")
  })

  it("reports nothing active when the consumer supplies no activePath", () => {
    render(
      <NavigationProvider>
        <ActiveProbe href="/users" />
      </NavigationProvider>,
    )
    expect(screen.getByTestId("/users")).toHaveTextContent("false")
  })
})

describe("asChild interop", () => {
  it("forwards a ref through the injected component", () => {
    // Radix's asChild attaches a ref to whatever it clones, so a Link used as
    // `<Button asChild><NavigationLink/></Button>` must accept one.
    let node: HTMLAnchorElement | null = null
    render(
      <NavigationProvider LinkComponent={RouterLink}>
        <NavigationLink href="/clients" ref={(el) => { node = el }}>
          Clients
        </NavigationLink>
      </NavigationProvider>,
    )
    expect(node).toBeInstanceOf(HTMLAnchorElement)
  })
})
