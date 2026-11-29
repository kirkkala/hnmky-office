import * as XLSX from "xlsx"

import { EXCEL_COLUMNS_ERROR, EXCEL_VALIDATION_ERROR } from "./error"

// Office file. JOJO and HUOM stay empty; they are filled in after download.
export const OUTPUT_COLUMNS = [
  "Sarja",
  "Pvm",
  "Kello",
  "Kenttä",
  "Koti",
  "Vieras",
  "JOJO",
  "HUOM",
] as const

export type OfficeRow = Record<(typeof OUTPUT_COLUMNS)[number], string>

// Office column -> eLSA CSV header. Values are copied as stored.
const SOURCE_HEADERS = {
  Sarja: "sarjanimi",
  Pvm: "pvm",
  Kello: "klo",
  Kenttä: "kenttanimi",
  Koti: "kotisiisti",
  Vieras: "vierassiisti",
} as const

/**
 * Reads an eLSA CSV and copies each game onto the office columns.
 * The date range and the team names are kept as they are.
 */
export function transformBuffer(buffer: Buffer): OfficeRow[] {
  const workbook = XLSX.read(buffer, { type: "buffer", FS: ";" })
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(
    workbook.Sheets[workbook.SheetNames[0]],
    { defval: "", raw: true }
  )
  if (rows.length === 0) throw new Error(EXCEL_VALIDATION_ERROR)

  // eLSA headers are matched regardless of case and surrounding spaces
  const headers = Object.keys(rows[0])
  const sourceOf = (column: keyof typeof SOURCE_HEADERS): string => {
    const header = headers.find((h) => h.trim().toLowerCase() === SOURCE_HEADERS[column])
    if (!header) throw new Error(EXCEL_COLUMNS_ERROR(headers.join(", ")))
    return header
  }
  const source = {
    Sarja: sourceOf("Sarja"),
    Pvm: sourceOf("Pvm"),
    Kello: sourceOf("Kello"),
    Kenttä: sourceOf("Kenttä"),
    Koti: sourceOf("Koti"),
    Vieras: sourceOf("Vieras"),
  }

  const cell = (value: unknown): string => (value == null ? "" : String(value))

  return rows.map((row) => ({
    Sarja: cell(row[source.Sarja]),
    Pvm: cell(row[source.Pvm]),
    Kello: cell(row[source.Kello]),
    Kenttä: cell(row[source.Kenttä]),
    Koti: cell(row[source.Koti]),
    Vieras: cell(row[source.Vieras]),
    JOJO: "",
    HUOM: "",
  }))
}

export function workbookFromRows(rows: OfficeRow[]): Buffer {
  const workbook = XLSX.utils.book_new()
  const worksheet = XLSX.utils.json_to_sheet(rows, { header: [...OUTPUT_COLUMNS] })
  XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1")
  return XLSX.write(workbook, { type: "buffer", bookType: "xlsx" }) as Buffer
}
