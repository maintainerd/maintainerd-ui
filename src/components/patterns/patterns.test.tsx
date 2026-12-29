import { describe, it, expect, vi } from "vitest"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { HomeIcon } from "lucide-react"
import { useState } from "react"

import { NavigationProvider } from "../../navigation/navigation-context"
import { initials } from "../../lib/initials"
import { Dialog, DialogContent } from "../ui/dialog"
import { AppShell, SideNav, TopBar } from "./app-shell"
import { ChoiceCards, PickRow, SegmentedControl } from "./choices"
import { CopyField, SettingsBlock } from "./copy"
import { DialogHead } from "./dialog-head"
import { EmptyState, HealthStrip } from "./display"
import { FormActions, FormPage } from "./form-page"
import { ImageField } from "./image-field"
import { PageHead } from "./page-head"
import { SettingsSection } from "./settings-section"
import { StepProgress, Wizard } from "./steps"

const SECTIONS = [
  {
    label: "Access",
    items: [
      { title: "Clients", href: "/clients" },
      { title: "People", href: "/people", items: [{ title: "Users", href: "/people/users" }, { title: "Roles", href: "/people/roles" }] },
    ],
  },
]

function shell(activePath: string) {
  return (
    <NavigationProvider activePath={activePath}>
      <AppShell topBar={<TopBar brand="Acme" />} nav={<SideNav sections={SECTIONS} />}>
        Page
      </AppShell>
    </NavigationProvider>
  )
}

describe("AppShell", () => {
  it("marks the current page and opens the group it is in", () => {
    const { rerender } = render(shell("/clients/42"))
    expect(screen.getByRole("link", { name: "Clients" })).toHaveAttribute("aria-current", "page")
    expect(screen.queryByRole("link", { name: "Users" })).not.toBeInTheDocument()

    rerender(shell("/people/users"))
    expect(screen.getByRole("link", { name: "Users" })).toHaveAttribute("aria-current", "page")
    expect(screen.getByRole("link", { name: "Clients" })).not.toHaveAttribute("aria-current")
  })

  it("lets the person open and close a group", async () => {
    render(shell("/people/users"))
    const group = screen.getByRole("button", { name: "People" })
    expect(group).toHaveAttribute("aria-expanded", "true")
    await userEvent.click(group)
    expect(group).toHaveAttribute("aria-expanded", "false")
    expect(screen.queryByRole("link", { name: "Users" })).not.toBeInTheDocument()
  })

  it("names the menu and the button that opens it", () => {
    render(shell("/clients"))
    expect(screen.getByRole("navigation", { name: "Main" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Open or close the menu" })).toBeInTheDocument()
  })
})

describe("DialogHead", () => {
  it("names and describes the dialog", () => {
    render(
      <Dialog open>
        <DialogContent>
          <DialogHead icon={HomeIcon} title="Assign roles" description="Pick some" />
        </DialogContent>
      </Dialog>,
    )
    expect(screen.getByRole("dialog", { name: "Assign roles" })).toHaveAccessibleDescription("Pick some")
  })
})

describe("PageHead", () => {
  it("has one page heading and pairs each fact with its label", () => {
    render(<PageHead icon={HomeIcon} title="Portal" facts={[{ label: "Type", value: "Web app" }]} />)
    expect(screen.getByRole("heading", { level: 1, name: "Portal" })).toBeInTheDocument()
    expect(screen.getByRole("term")).toHaveTextContent("Type")
    expect(screen.getByRole("definition")).toHaveTextContent("Web app")
  })
})

describe("choices", () => {
  it("ChoiceCards is a group of radio buttons", async () => {
    const onChange = vi.fn()
    render(
      <ChoiceCards name="kind" label="Kind" value={null} onChange={onChange} choices={[{ value: "a", label: "First" }, { value: "b", label: "Second" }]} />,
    )
    const group = screen.getByRole("radiogroup", { name: "Kind" })
    await userEvent.click(within(group).getByRole("radio", { name: "Second" }))
    expect(onChange).toHaveBeenCalledWith("b")
  })

  it("SegmentedControl says which view is on", async () => {
    const onChange = vi.fn()
    render(<SegmentedControl label="View" value="table" onChange={onChange} options={[{ value: "table", label: "Table" }, { value: "list", label: "List" }]} />)
    expect(screen.getByRole("group", { name: "View" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Table" })).toHaveAttribute("aria-pressed", "true")
    await userEvent.click(screen.getByRole("button", { name: "List" }))
    expect(onChange).toHaveBeenCalledWith("list")
  })

  it("PickRow is one checkbox, by mouse and keyboard", async () => {
    const onToggle = vi.fn()
    render(<PickRow selected={false} onToggle={onToggle} title="Auditor" />)
    const row = screen.getByRole("checkbox", { name: /Auditor/ })
    await userEvent.click(row)
    row.focus()
    await userEvent.keyboard(" ")
    expect(onToggle).toHaveBeenCalledTimes(2)
  })
})

describe("steps", () => {
  it("tells which step is the current one", () => {
    render(<StepProgress steps={["Type", "About", "Done"]} current={1} />)
    const items = screen.getAllByRole("listitem")
    expect(items[1]).toHaveAttribute("aria-current", "step")
    expect(items[0]).not.toHaveAttribute("aria-current")
  })

  it("Wizard shows the heading of the step", () => {
    render(<Wizard title="New app" steps={["Type", "About"]} current={0} heading="What kind?" footer={null}>Fields</Wizard>)
    expect(screen.getByRole("heading", { level: 1, name: "New app" })).toBeInTheDocument()
    expect(screen.getByRole("heading", { level: 2, name: "What kind?" })).toBeInTheDocument()
  })
})

describe("copy", () => {
  it("copies the value and reports it", async () => {
    const user = userEvent.setup()
    const onCopied = vi.fn()
    render(<CopyField value="abc" copyLabel="Copy the ID" onCopied={onCopied} />)
    await user.click(screen.getByRole("button", { name: "Copy the ID" }))
    expect(await navigator.clipboard.readText()).toBe("abc")
    expect(onCopied).toHaveBeenCalled()
  })

  it("copies all settings as NAME=value lines", async () => {
    const user = userEvent.setup()
    render(<SettingsBlock title="Paste" settings={[["A", "1"], ["B", "2"]]} />)
    await user.click(screen.getByRole("button", { name: /Copy/ }))
    expect(await navigator.clipboard.readText()).toBe("A=1\nB=2")
  })
})

describe("ImageField", () => {
  function Field({ onUpload }: { onUpload: (file: File) => Promise<string> }) {
    const [value, setValue] = useState("")
    return (
      <>
        <ImageField id="logo" label="Logo" value={value} onChange={setValue} onUpload={onUpload} />
        <output>{value}</output>
      </>
    )
  }

  it("keeps the address the upload returns, and can remove it", async () => {
    const user = userEvent.setup()
    const { container } = render(<Field onUpload={async (file) => `/images/${file.name}`} />)
    await user.click(screen.getByRole("button", { name: /Change/ }))
    await user.upload(container.querySelector<HTMLInputElement>('input[type="file"]')!, new File(["x"], "logo.png", { type: "image/png" }))
    expect(await screen.findByText("/images/logo.png")).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: /Change/ }))
    await user.click(screen.getByRole("button", { name: /Remove/ }))
    expect(screen.queryByText("/images/logo.png")).not.toBeInTheDocument()
  })
})

describe("the rest", () => {
  it("SettingsSection opens its fields", async () => {
    const onOpenChange = vi.fn()
    render(<SettingsSection id="x" title="Images" open={false} onOpenChange={onOpenChange}>Fields</SettingsSection>)
    await userEvent.click(screen.getByRole("button", { name: /Images/ }))
    expect(onOpenChange).toHaveBeenCalledWith(true)
  })

  it("FormPage submits like a form", async () => {
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
    render(<FormPage onSubmit={onSubmit}><FormActions><button>Save</button></FormActions></FormPage>)
    await userEvent.click(screen.getByRole("button", { name: "Save" }))
    expect(onSubmit).toHaveBeenCalled()
  })

  it("HealthStrip is decoration and EmptyState reads its text", () => {
    const { container } = render(<><HealthStrip items={[{ id: "1", isOk: true }]} /><EmptyState icon={HomeIcon} title="Nothing yet" /></>)
    expect(container.querySelector('[data-slot="health-strip"]')).toHaveAttribute("aria-hidden", "true")
    expect(screen.getByText("Nothing yet")).toBeInTheDocument()
  })

  it.each([["Ana Reyes", "AR"], ["ana@example.com", "AN"], ["", "?"]])("initials(%j) is %s", (name, expected) => {
    expect(initials(name)).toBe(expected)
  })
})
