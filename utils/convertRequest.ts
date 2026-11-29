import { NextResponse } from "next/server"

import { API_FILE_MISSING, formatErrorMessage } from "./error"
import { type OfficeRow, transformBuffer } from "./excel"

/**
 * Shared body of the preview and upload API routes: reads the uploaded eLSA
 * file, converts it to office rows and hands the rows to `respond`. A missing
 * file and conversion errors become JSON error responses.
 */
export async function convertRequest(
  request: Request,
  respond: (rows: OfficeRow[]) => Response
): Promise<Response> {
  try {
    const file = (await request.formData()).get("files")
    if (!(file instanceof File)) {
      return NextResponse.json({ message: API_FILE_MISSING }, { status: 400 })
    }

    return respond(transformBuffer(Buffer.from(await file.arrayBuffer())))
  } catch (error) {
    console.error(error)
    return NextResponse.json({ message: formatErrorMessage(error) }, { status: 500 })
  }
}
