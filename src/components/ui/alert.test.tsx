import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { Alert, AlertDescription } from "./alert"

describe("Alert semantic variants (UIX-202)", () => {
  it.each([
    ["info", "status", "bg-info-subtle"],
    ["success", "status", "bg-success-subtle"],
    ["warning", "alert", "bg-warning-subtle"],
    ["destructive", "alert", "bg-destructive-subtle"],
  ] as const)("%s renders role=%s on its subtle surface", (variant, role, surface) => {
    render(
      <Alert variant={variant}>
        <svg data-testid="icon" />
        <AlertDescription>Message</AlertDescription>
      </Alert>,
    )
    const alert = screen.getByRole(role)
    expect(alert).toHaveClass(surface)
    expect(alert).toHaveAttribute("data-variant", variant)
    expect(screen.getByTestId("icon")).toBeInTheDocument()
  })
})
