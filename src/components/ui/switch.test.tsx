import { describe, it, expect, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { Switch } from "./switch"

describe("Switch", () => {
  it("toggles itself when uncontrolled", async () => {
    render(<Switch aria-label="Enabled" />)
    const toggle = screen.getByRole("switch", { name: "Enabled" })
    expect(toggle).toHaveAttribute("aria-checked", "false")
    await userEvent.click(toggle)
    expect(toggle).toHaveAttribute("aria-checked", "true")
  })

  it("stays put when controlled and reports the intended value", async () => {
    // A controlled Switch that flips itself would drift from the value the
    // caller holds, which is how a settings toggle ends up lying about state.
    const onCheckedChange = vi.fn()
    render(<Switch checked={false} onCheckedChange={onCheckedChange} aria-label="Enabled" />)
    const toggle = screen.getByRole("switch", { name: "Enabled" })
    await userEvent.click(toggle)
    expect(onCheckedChange).toHaveBeenCalledWith(true)
    expect(toggle).toHaveAttribute("aria-checked", "false")
  })

  it("exposes the track and thumb slots the brand layer sizes", () => {
    // --md-switch-* is applied via [data-slot="switch"] and
    // [data-slot="switch-thumb"]; without both, a branded switch has a
    // resized track and a default-sized thumb.
    render(<Switch aria-label="Enabled" />)
    const toggle = screen.getByRole("switch", { name: "Enabled" })
    expect(toggle).toHaveAttribute("data-slot", "switch")
    expect(toggle.querySelector('[data-slot="switch-thumb"]')).not.toBeNull()
  })

  it("does not toggle when disabled", async () => {
    const onCheckedChange = vi.fn()
    render(<Switch disabled onCheckedChange={onCheckedChange} aria-label="Enabled" />)
    await userEvent.click(screen.getByRole("switch", { name: "Enabled" }))
    expect(onCheckedChange).not.toHaveBeenCalled()
  })
})
