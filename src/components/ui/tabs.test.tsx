import { describe, it, expect, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs"

function Fixture(props: React.ComponentProps<typeof Tabs>) {
  return (
    <Tabs {...props}>
      <TabsList>
        <TabsTrigger value="general">General</TabsTrigger>
        <TabsTrigger value="scopes">Scopes</TabsTrigger>
        <TabsTrigger value="audit" disabled>
          Audit
        </TabsTrigger>
      </TabsList>
      <TabsContent value="general">general panel</TabsContent>
      <TabsContent value="scopes">scopes panel</TabsContent>
      <TabsContent value="audit">audit panel</TabsContent>
    </Tabs>
  )
}

describe("Tabs", () => {
  it("switches panels when uncontrolled", async () => {
    render(<Fixture defaultValue="general" />)
    expect(screen.getByText("general panel")).toBeInTheDocument()
    await userEvent.click(screen.getByRole("tab", { name: "Scopes" }))
    expect(screen.getByText("scopes panel")).toBeInTheDocument()
    expect(screen.queryByText("general panel")).toBeNull()
  })

  it("defers to the caller when controlled", async () => {
    const onValueChange = vi.fn()
    render(<Fixture value="general" onValueChange={onValueChange} />)
    await userEvent.click(screen.getByRole("tab", { name: "Scopes" }))
    expect(onValueChange).toHaveBeenCalledWith("scopes")
    expect(screen.getByText("general panel")).toBeInTheDocument()
  })

  it("marks the active trigger with data-state, which draws the underline", () => {
    // These are underline tabs: the active state is the only thing that paints
    // the 2px primary border, so data-state=active is the visual contract.
    render(<Fixture defaultValue="scopes" />)
    expect(screen.getByRole("tab", { name: "Scopes" })).toHaveAttribute("data-state", "active")
    expect(screen.getByRole("tab", { name: "General" })).toHaveAttribute("data-state", "inactive")
  })

  it("ignores a disabled trigger", async () => {
    render(<Fixture defaultValue="general" />)
    await userEvent.click(screen.getByRole("tab", { name: "Audit" }))
    expect(screen.getByText("general panel")).toBeInTheDocument()
  })
})
