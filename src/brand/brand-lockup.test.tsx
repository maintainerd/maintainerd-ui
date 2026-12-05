import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { BrandLockup } from "./brand-lockup"

describe("BrandLockup", () => {
  it("renders the maintainerd default lockup", () => {
    render(<BrandLockup />)

    expect(screen.getByText("Maintainerd")).toBeInTheDocument()
    expect(screen.getByText("Opensource Cloud Platform")).toBeInTheDocument()
  })

  it("accepts brand overrides without requiring app state", () => {
    render(<BrandLockup identity={{ name: "Acme Cloud", tagline: "Internal Platform" }} />)

    expect(screen.getByText("Acme Cloud")).toBeInTheDocument()
    expect(screen.getByText("Internal Platform")).toBeInTheDocument()
  })

  it("can render the mark only", () => {
    render(<BrandLockup variant="mark" mark={<span data-testid="custom-mark" />} />)

    expect(screen.getByTestId("custom-mark")).toBeInTheDocument()
    expect(screen.queryByText("Maintainerd")).not.toBeInTheDocument()
  })
})
