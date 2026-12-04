import { act, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { AppSplash } from "./app-splash"
import { Button } from "./button"
import { RouteProgress } from "./route-progress"
import { DetailHeaderSkeleton, FormSkeleton, ListSkeleton, TableSkeleton } from "./skeleton-patterns"

describe("loading language (UIX-208)", () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it("AppSplash is a polite status that shows its lockup and message only after the delay", () => {
    render(<AppSplash lockup={<span>Acme</span>} message="Signing in" />)
    const status = screen.getByRole("status")
    expect(status).toHaveAttribute("aria-live", "polite")
    expect(screen.queryByText("Acme")).toBeNull()

    act(() => vi.advanceTimersByTime(150))
    expect(screen.getByText("Acme")).toBeInTheDocument()
    expect(status).toHaveTextContent("Signing in…")
  })

  it("RouteProgress draws its bar only after the delay", () => {
    const { container } = render(<RouteProgress />)
    expect(screen.getByRole("progressbar", { name: "Loading page" })).toBeEmptyDOMElement()
    act(() => vi.advanceTimersByTime(150))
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
