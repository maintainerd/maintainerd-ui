import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useForm } from "react-hook-form"

import { Input } from "../components/ui/input"
import { FormField } from "./form-field"

interface Values {
  clientName: string
}

function Fixture({ serverError }: { serverError?: string }) {
  const { control, handleSubmit } = useForm<Values>({
    defaultValues: { clientName: "" },
  })

  return (
    <form onSubmit={handleSubmit(() => {})} noValidate>
      <FormField<Values, "clientName">
        name="clientName"
        control={control}
        label="Client name"
        description="Shown on the consent screen"
        error={serverError}
      >
        {(field) => <Input {...field} className={field.className} placeholder="Console client" />}
      </FormField>
      <button type="submit">Submit</button>
    </form>
  )
}

describe("FormField", () => {
  it("wires the RHF field into the shell's label and aria contract", () => {
    render(<Fixture />)
    const input = screen.getByLabelText("Client name")
    expect(input).toHaveAttribute("id", "client-name")
    expect(input).toHaveAttribute("aria-invalid", "false")
    expect(input).toHaveAttribute("aria-describedby", "client-name-description")
  })

  it("writes typed values back through the controller", async () => {
    render(<Fixture />)
    const input = screen.getByLabelText("Client name")
    await userEvent.type(input, "Console client")
    expect(input).toHaveValue("Console client")
  })

  it("shows a server-supplied error and repoints aria-describedby", () => {
    // A server error never enters RHF's validation state, so the shell has to
    // accept it directly or the field renders valid while the request failed.
    render(<Fixture serverError="Name already taken" />)
    const input = screen.getByLabelText("Client name")
    expect(screen.getByRole("alert")).toHaveTextContent("Name already taken")
    expect(input).toHaveAttribute("aria-invalid", "true")
    expect(input).toHaveAttribute("aria-describedby", "client-name-error")
    expect(screen.queryByText("Shown on the consent screen")).toBeNull()
  })
})
