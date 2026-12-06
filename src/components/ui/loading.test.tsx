import { act, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { AppSplash } from "./app-splash"
import { Button } from "./button"
import { RouteProgress } from "./route-progress"
import { DetailHeaderSkeleton, FormSkeleton, ListSkeleton, TableSkeleton } from "./skeleton-patterns"

describe("loading language (UIX-208)", () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it("AppSplash is a busy polite status that shows its lockup and message only after the delay", () => {
    render(<AppSplash lockup={<span>Acme</span>} message="Signing in…" />)
    const status = screen.getByRole("status")
    expect(status).toHaveAttribute("aria-live", "polite")
    expect(status).toHaveAttribute("aria-busy", "true")
    expect(screen.queryByText("Acme")).toBeNull()

    act(() => vi.advanceTimersByTime(150))
    expect(screen.getByText("Acme")).toBeInTheDocument()
    expect(status).toHaveTextContent(/^AcmeSigning in…$/)
  })

  it("AppSplash renders the message as given, with an English default", () => {
    const { rerender } = render(<AppSplash lockup={null} delayMs={0} />)
    expect(screen.getByRole("status")).toHaveTextContent(/^Loading…$/)
    rerender(<AppSplash lockup={null} delayMs={0} message="Chargement…" />)
    expect(screen.getByRole("status")).toHaveTextContent(/^Chargement…$/)
  })

  it("RouteProgress draws its bar only after the delay, and only where motion is allowed", () => {
    const { container } = render(<RouteProgress />)
    const bar = screen.getByRole("progressbar", { name: "Loading page" })
    expect(bar).toHaveAttribute("aria-busy", "true")
    expect(bar).toBeEmptyDOMElement()
    act(() => vi.advanceTimersByTime(150))
    const segment = container.querySelector(".bg-primary")
    expect(segment).not.toBeNull()
    expect(segment?.className).toContain("motion-safe:animate-")
  })

  it("RouteProgress takes a translated label and can skip the delay", () => {
    const { container } = render(<RouteProgress label="Chargement de la page" delayMs={0} />)
    expect(screen.getByRole("progressbar", { name: "Chargement de la page" })).toBeInTheDocument()
    expect(container.querySelector(".bg-primary")).not.toBeNull()
  })

  it("skeleton patterns are hidden from assistive technology", () => {
    const { container } = render(
      <>
        <TableSkeleton />
        <ListSkeleton />
        <FormSkeleton />
        <DetailHeaderSkeleton />
      </>,
    )
    const patterns = container.querySelectorAll("[data-slot$='-skeleton']")
    expect(patterns).toHaveLength(4)
    patterns.forEach((p) => expect(p).toHaveAttribute("aria-hidden", "true"))
    expect(screen.queryByRole("status")).toBeNull()
  })

  it("a skeleton pattern with a label announces it as a status, rows still hidden", () => {
    render(
      <>
        <TableSkeleton label="Loading users" rows={2} columns={3} />
        <ListSkeleton label="Loading sessions" rows={1} />
        <FormSkeleton label="Loading settings" fields={2} />
        <DetailHeaderSkeleton label="Loading client" />
      </>,
    )
    const statuses = screen.getAllByRole("status")
    expect(statuses.map((s) => s.textContent)).toEqual([
      "Loading users",
      "Loading sessions",
      "Loading settings",
      "Loading client",
    ])
    statuses.forEach((s) => expect(s.querySelector("[data-slot$='-skeleton']")).toHaveAttribute("aria-hidden", "true"))
  })

  it("skeleton patterns draw the requested number of rows", () => {
    const { container } = render(<TableSkeleton rows={2} columns={3} />)
    // header row + 2 body rows, 3 cells each
    expect(container.querySelectorAll("[data-slot=skeleton]")).toHaveLength(9)
  })
})

describe("Button loading (UIX-208)", () => {
  it("keeps the label, swaps the icon for a spinner, and is busy and disabled", () => {
    render(
      <Button loading>
        <svg data-testid="icon" />
        Save
      </Button>,
    )
    const button = screen.getByRole("button", { name: "Save" })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute("aria-busy", "true")
    expect(button.querySelector("[data-slot=button-spinner]")).not.toBeNull()
    expect(button.className).toContain("[&>svg:not([data-slot=button-spinner])]:hidden")
  })

  it("changes the label only when loadingText is passed", () => {
    render(<Button loading loadingText="Saving…">Save</Button>)
    expect(screen.getByRole("button", { name: "Saving…" })).toBeInTheDocument()
  })

  it("is an ordinary button when idle", () => {
    render(<Button>Save</Button>)
    const button = screen.getByRole("button", { name: "Save" })
    expect(button).toBeEnabled()
    expect(button).not.toHaveAttribute("aria-busy")
  })
})
