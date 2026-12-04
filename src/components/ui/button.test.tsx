import { describe, it, expect, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { Button } from "./button"

describe("Button", () => {
  it("exposes variant and size as data attributes, defaulted", () => {
    // The brand layer selects on [data-variant]/[data-size], not on the class
    // list. If these stop being emitted — or stop defaulting — every themed
    // console silently loses its button styling.
    render(<Button>Save</Button>)
    const button = screen.getByRole("button", { name: "Save" })
    expect(button).toHaveAttribute("data-slot", "button")
    expect(button).toHaveAttribute("data-variant", "default")
    expect(button).toHaveAttribute("data-size", "default")
  })

  it.each([
    ["default", "bg-primary"],
    ["destructive", "bg-destructive"],
    ["outline", "bg-background"],
    ["secondary", "bg-secondary"],
    ["ghost", "hover:bg-accent"],
    ["link", "text-primary"],
  ] as const)("variant %s reflects the attribute and its class", (variant, expectedClass) => {
    render(<Button variant={variant}>Go</Button>)
    const button = screen.getByRole("button", { name: "Go" })
    expect(button).toHaveAttribute("data-variant", variant)
    expect(button).toHaveClass(expectedClass)
  })

  it.each([
    ["sm", "h-9"],
    ["default", "h-10"],
    ["lg", "h-11"],
    ["icon", "size-10"],
    ["icon-sm", "size-9"],
    ["icon-lg", "size-11"],
  ] as const)("size %s reflects the attribute and its class", (size, expectedClass) => {
    render(<Button size={size}>Go</Button>)
    const button = screen.getByRole("button", { name: "Go" })
    expect(button).toHaveAttribute("data-size", size)
    expect(button).toHaveClass(expectedClass)
  })

  it("merges a caller class over the variant class", () => {
    // tailwind-merge, not concatenation: a caller passing h-7 must win outright,
    // because two competing heights in the class list is a coin flip.
    render(
      <Button className="h-7">
        Compact
      </Button>,
    )
    const button = screen.getByRole("button", { name: "Compact" })
    expect(button).toHaveClass("h-7")
    expect(button).not.toHaveClass("h-10")
  })

  it("blocks clicks when disabled", async () => {
    const onClick = vi.fn()
    render(
      <Button disabled onClick={onClick}>
        Save
      </Button>,
    )
    await userEvent.click(screen.getByRole("button", { name: "Save" }))
    expect(onClick).not.toHaveBeenCalled()
    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled()
  })

  it("renders as its child element with asChild, keeping the data attributes", () => {
    // asChild is how a router link becomes a button without the library owning
    // a router — the styling attributes have to survive the swap.
    render(
      <Button asChild variant="outline">
        <a href="/clients">Clients</a>
      </Button>,
    )
    const link = screen.getByRole("link", { name: "Clients" })
    expect(link).toHaveAttribute("href", "/clients")
    expect(link).toHaveAttribute("data-variant", "outline")
    expect(screen.queryByRole("button")).toBeNull()
  })

  it.each([
    ["default", ["hover:bg-primary-hover", "active:bg-primary-active"]],
    ["secondary", ["hover:bg-accent", "active:bg-selected"]],
    ["outline", ["hover:bg-accent", "active:bg-selected"]],
    ["ghost", ["hover:bg-accent", "active:bg-selected"]],
    ["destructive", ["text-destructive-foreground", "hover:bg-destructive-hover", "active:brightness-95"]],
  ] as const)("%s has distinct hover and pressed states (UIX-206)", (variant, classes) => {
    render(<Button variant={variant}>Go</Button>)
    const button = screen.getByRole("button", { name: "Go" })
    for (const c of classes) expect(button).toHaveClass(c)
    expect(button.className).not.toMatch(/bg-(primary|secondary|destructive)\/\d/)
  })
})
