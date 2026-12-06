import { render, screen } from "@testing-library/react"
import { CircleAlert } from "lucide-react"
import { describe, expect, it } from "vitest"
import { Button } from "./button"
import { StatusMessage } from "./status-message"

describe("StatusMessage (UIX-111)", () => {
  it("page layout: h1 title, description, decorative icon in the tone, stretched actions", () => {
    const { container } = render(
      <StatusMessage icon={CircleAlert} tone="danger" title="Link expired" description="Ask for a new one.">
        <Button>Back to sign in</Button>
      </StatusMessage>,
    )
    expect(screen.getByRole("heading", { level: 1, name: "Link expired" })).toBeInTheDocument()
    expect(screen.getByText("Ask for a new one.")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Back to sign in" }).parentElement?.className).toContain("[&>*]:w-full")
    const svg = container.querySelector("svg")
    expect(svg).toHaveAttribute("aria-hidden", "true")
    expect(svg?.parentElement?.className).toContain("bg-destructive-subtle")
    expect(screen.queryByRole("alert")).toBeNull()
  })

  it("shell layout: a card with an h2 title, neutral by default", () => {
    const { container } = render(<StatusMessage icon={CircleAlert} variant="shell" title="Not found" />)
    expect(container.querySelector("[data-slot=card]")).not.toBeNull()
    expect(screen.getByRole("heading", { level: 2, name: "Not found" })).toBeInTheDocument()
    expect(container.querySelector("svg")?.parentElement?.className).toContain("bg-muted")
    expect(container.querySelector("p")).toBeNull()
  })

  it("shell layout: description and actions in a centred row", () => {
    render(
      <StatusMessage icon={CircleAlert} variant="shell" tone="warning" title="Not found" description="It may be gone.">
        <Button>Back</Button>
      </StatusMessage>,
    )
    expect(screen.getByText("It may be gone.")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Back" }).parentElement?.className).toContain("flex-wrap")
  })

  it.each(["page", "shell"] as const)("%s layout announces itself only when alert is set", (variant) => {
    render(<StatusMessage icon={CircleAlert} variant={variant} title="Something went wrong" alert />)
    expect(screen.getByRole("alert")).toHaveTextContent("Something went wrong")
  })
})
