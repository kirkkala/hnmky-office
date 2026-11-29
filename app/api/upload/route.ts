import { convertRequest } from "@/utils/convertRequest"
import { workbookFromRows } from "@/utils/excel"

export function POST(request: Request) {
  return convertRequest(
    request,
    (rows) =>
      new Response(new Uint8Array(workbookFromRows(rows)), {
        headers: {
          "Content-Disposition": 'attachment; filename="ottelulista.xlsx"',
          "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        },
      })
  )
}
