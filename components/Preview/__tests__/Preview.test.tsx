import { render, screen } from "@testing-library/react"

import type { OfficeRow } from "@/utils/excel"

import Preview from "../Preview"

const rows = (count: number): OfficeRow[] =>
  Array.from({ length: count }, (_, index) => ({
    Sarja: `Sarja ${index + 1}`,
    Pvm: "9.11-15.11.2026",
    Kello: "",
    Kenttä: "",
    Koti: "HNMKY",
    Vieras: "BC Nokia",
    JOJO: "",
    HUOM: "",
  }))

describe("Preview", () => {
  it("renders nothing when empty", () => {
    const { container } = render(<Preview rows={[]} />)
    expect(container.firstChild).toBeNull()
  })

  it("shows every row", () => {
    render(<Preview rows={rows(150)} />)

    expect(screen.getByText(/Esikatselu, 150 riviä/)).toBeInTheDocument()
    expect(screen.getByText("Sarja 150")).toBeInTheDocument()
    expect(screen.getAllByRole("row")).toHaveLength(151) // header + rows
  })

  it("shows only the first 1000 rows of a very large file", () => {
    render(<Preview rows={rows(1001)} />)

    expect(screen.getByText(/Esikatselu, 1000\/1001 riviä/)).toBeInTheDocument()
    expect(screen.getByText(/Ladattava tiedosto sisältää kaikki rivit/)).toBeInTheDocument()
    expect(screen.getAllByRole("row")).toHaveLength(1001)
  })
})
