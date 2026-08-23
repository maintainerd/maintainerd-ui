import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { Input } from "../components/ui/input"
import { FieldShell } from "./field-shell"
import { fieldControlProps, resolveFieldId } from "./field-control"

describe("resolveFieldId", () => {
  it("prefers an explicit id", () => {
    expect(resolveFieldId("client-secret", "Client secret")).toBe("client-secret")
  })

  it("slugs the label when there is no id", () => {
    expect(resolveFieldId(undefined, "Client secret")).toBe("client-secret")
    expect(resolveFieldId(undefined, "Redirect  URI")).toBe("redirect-uri")
  })
})

describe("fieldControlProps", () => {
  it("points aria-describedby at the error when invalid", () => {
    expect(fieldControlProps("email", "Required", "We never share it")).toEqual({
      id: "email",
      "aria-invalid": "true",
      "aria-describedby": "email-error",
    })
  })

  it("falls back to the description when valid", () => {
    expect(fieldControlProps("email", undefined, "We never share it")).toEqual({
      id: "email",
      "aria-invalid": "false",
      "aria-describedby": "email-description",
    })
  })

  it("omits aria-describedby when there is nothing to describe", () => {
    expect(fieldControlProps("email")).toEqual({
      id: "email",
      "aria-invalid": "false",
      "aria-describedby": undefined,
    })
  })
})

describe("FieldShell", () => {
  it("labels the control it wraps", () => {
    render(
      <FieldShell fieldId="client-name" label="Client name">
        <Input id="client-name" />
      </FieldShell>,
    )
    expect(screen.getByLabelText("Client name")).toBeInTheDocument()
  })

  it("marks a required field", () => {
    render(
      <FieldShell fieldId="client-name" label="Client name" required>
        <Input id="client-name" />
      </FieldShell>,
    )
    expect(screen.getByText("*")).toBeInTheDocument()
  })

  it("suppresses the description while an error is showing", () => {
    // Two lines of helper text under one control is the drift this scaffold
    // exists to prevent.
    render(
      <FieldShell
        fieldId="client-name"
        label="Client name"
        description="Shown on the consent screen"
        error="Required"
      >
        <Input id="client-name" />
      </FieldShell>,
    )
    expect(screen.getByRole("alert")).toHaveTextContent("Required")
    expect(screen.queryByText("Shown on the consent screen")).toBeNull()
  })

  it("gives the error and description the ids fieldControlProps points at", () => {
    const { container, rerender } = render(
      <FieldShell fieldId="client-name" label="Client name" description="A description">
        <Input id="client-name" />
      </FieldShell>,
    )
    expect(container.querySelector("#client-name-description")).not.toBeNull()

    rerender(
      <FieldShell fieldId="client-name" label="Client name" error="Required">
        <Input id="client-name" />
      </FieldShell>,
    )
    expect(container.querySelector("#client-name-error")).not.toBeNull()
  })

  it("renders labelAction beside the label and footer as the last row", () => {
    render(
      <FieldShell
        fieldId="password"
        label="Password"
        labelAction={<a href="/reset">Forgot?</a>}
        footer={<span>policy checklist</span>}
      >
        <Input id="password" type="password" />
      </FieldShell>,
    )
    expect(screen.getByRole("link", { name: "Forgot?" })).toBeInTheDocument()
    expect(screen.getByText("policy checklist")).toBeInTheDocument()
  })
})
