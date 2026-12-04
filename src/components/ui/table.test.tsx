import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./table"

describe("Table", () => {
  it("wraps the table in the scroll container the brand layer paints", () => {
    // [data-slot="table-container"] carries the branded background, border and
    // radius; the <table> inside it only carries the row/cell rules. Losing the
    // wrapper means a branded table has no outer frame.
    const { container } = render(
      <Table>
        <TableBody>
          <TableRow>
            <TableCell>cell</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    )
    const wrapper = container.querySelector('[data-slot="table-container"]')
    expect(wrapper).not.toBeNull()
    expect(wrapper).toHaveClass("overflow-x-auto")
    expect(wrapper?.querySelector('[data-slot="table"]')).not.toBeNull()
  })

  it("emits a slot on every structural part", () => {
    const { container } = render(
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>Console client</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    )

    for (const slot of ["table-header", "table-body", "table-row", "table-head", "table-cell"]) {
      expect(container.querySelector(`[data-slot="${slot}"]`), slot).not.toBeNull()
    }
    expect(screen.getByRole("columnheader", { name: "Name" })).toBeInTheDocument()
    expect(screen.getByRole("cell", { name: "Console client" })).toBeInTheDocument()
  })

  it("keeps the selected-row hook", () => {
    // data-state=selected is what a row-selection data table drives; the style
    // for it lives in this primitive, not in the table feature.
    render(
      <Table>
        <TableBody>
          <TableRow data-state="selected">
            <TableCell>picked</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    )
    expect(screen.getByRole("row")).toHaveAttribute("data-state", "selected")
  })

  it("right-aligns numeric columns with tabular figures and mutes the header (UIX-206)", () => {
    render(
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead data-numeric>Count</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell data-numeric>42</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    )
    expect(screen.getByRole("columnheader")).toHaveClass("text-muted-foreground", "data-[numeric]:text-right")
    expect(screen.getByRole("cell")).toHaveClass("data-[numeric]:tabular-nums", "data-[numeric]:text-right")
  })
})
