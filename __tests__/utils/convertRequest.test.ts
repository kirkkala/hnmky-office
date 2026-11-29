import { convertRequest } from "@/utils/convertRequest"

const requestWith = (csv?: string) => {
  const formData = new FormData()
  if (csv !== undefined) {
    formData.append("files", new File([csv], "elsa.csv", { type: "text/csv" }))
  }
  return new Request("http://localhost/api/preview", { method: "POST", body: formData })
}

const convert = async (request: Request) => {
  const response = await convertRequest(request, (rows) => Response.json(rows))
  return { status: response.status, body: await response.json() }
}

describe("convertRequest", () => {
  afterEach(() => vi.restoreAllMocks())

  it("converts the uploaded file and hands the rows to the responder", async () => {
    const { status, body } = await convert(
      requestWith(
        "sarjanimi;pvm;klo;kenttanimi;kotisiisti;vierassiisti\nSM;9.11.2026;;;HNMKY;Nokia\n"
      )
    )

    expect(status).toBe(200)
    expect(body).toEqual([
      {
        Sarja: "SM",
        Pvm: "9.11.2026",
        Kello: "",
        Kenttä: "",
        Koti: "HNMKY",
        Vieras: "Nokia",
        JOJO: "",
        HUOM: "",
      },
    ])
  })

  it("responds 400 when no file is sent", async () => {
    const { status, body } = await convert(requestWith())

    expect(status).toBe(400)
    expect(body.message).toBe("Tiedosto puuttuu")
  })

  it("responds 500 with the reason when the file cannot be converted", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined)

    const { status, body } = await convert(requestWith("Foo;Bar\na;b\n"))

    expect(status).toBe(500)
    expect(body.message).toContain("Tiedoston sarakkeita ei tunnistettu (Foo, Bar)")
  })
})
