import { fireEvent, render, screen, waitFor } from "@testing-library/react"

import FileUpload from "../FileUpload"

const createMockFile = (name: string, type = "text/csv") => new File(["x"], name, { type })

describe("FileUpload", () => {
  it("renders an accessible file input", () => {
    render(<FileUpload label="eLSA-tiedosto" file={null} onFileChange={vi.fn()} />)
    expect(screen.getByLabelText("eLSA-tiedosto")).toBeInTheDocument()
  })

  it("shows dropzone instructions when there is no file", () => {
    render(<FileUpload file={null} onFileChange={vi.fn()} />)
    expect(
      screen.getByText("Pudota eLSA:n .csv -tiedosto tai klikkaa valitaksesi")
    ).toBeInTheDocument()
    expect(screen.getByText("Tuetut tiedostomuodot: .csv")).toBeInTheDocument()
  })

  it("displays the uploaded file", () => {
    render(<FileUpload file={createMockFile("test.csv")} onFileChange={vi.fn()} />)

    expect(screen.getByText("test.csv")).toBeInTheDocument()
    expect(screen.getByText("Tiedosto lisätty")).toBeInTheDocument()
  })

  it("removes the file", () => {
    const onFileChange = vi.fn()
    render(<FileUpload file={createMockFile("test.csv")} onFileChange={onFileChange} />)

    const deleteIcon = screen
      .getByText("test.csv")
      .closest(".MuiChip-root")
      ?.querySelector(".MuiChip-deleteIcon")
    if (!deleteIcon) throw new Error("delete icon missing")
    fireEvent.click(deleteIcon)

    expect(onFileChange).toHaveBeenCalledWith(null)
  })

  it("replaces the file when another one is chosen", async () => {
    const onFileChange = vi.fn()
    render(<FileUpload file={createMockFile("old.csv")} onFileChange={onFileChange} />)

    fireEvent.change(screen.getByTestId("file-input"), {
      target: { files: [createMockFile("new.csv")] },
    })

    await waitFor(() => {
      expect(onFileChange).toHaveBeenCalledWith(expect.objectContaining({ name: "new.csv" }))
    })
  })

  it("keeps the current file and explains when a wrong file type is chosen", async () => {
    const onFileChange = vi.fn()
    render(<FileUpload file={createMockFile("old.csv")} onFileChange={onFileChange} />)

    fireEvent.change(screen.getByTestId("file-input"), {
      target: { files: [createMockFile("kuva.png", "image/png")] },
    })

    expect(
      await screen.findByText("Lisää yksi .csv -tiedosto. Ei lisätty: kuva.png")
    ).toBeInTheDocument()
    expect(onFileChange).not.toHaveBeenCalled()
  })
})
