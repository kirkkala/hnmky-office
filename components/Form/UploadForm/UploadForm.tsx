"use client"

import Alert from "@mui/material/Alert"
import AlertTitle from "@mui/material/AlertTitle"
import Box from "@mui/material/Box"
import CircularProgress from "@mui/material/CircularProgress"
import Typography from "@mui/material/Typography"
import { useRef, useState } from "react"

import { API_CONNECTION_FAILED, API_CONVERSION_FAILED } from "@/utils/error"
import type { OfficeRow } from "@/utils/excel"

import Preview from "../../Preview/Preview"
import Button from "../Button/Button"
import FileUpload from "../FileUpload/FileUpload"

// JSON body of the API routes; null when the server answered with something else
interface ApiResponse {
  data?: OfficeRow[]
  message?: string
}

const readJson = (response: Response): Promise<ApiResponse | null> =>
  (response.json() as Promise<ApiResponse>).catch(() => null)

const buildFormData = (file: File): FormData => {
  const formData = new FormData()
  formData.append("files", file)
  return formData
}

// Download name with the local date and time, e.g. ottelulista-2026-11-29_13-25.xlsx
const downloadFileName = (now = new Date()): string => {
  const pad = (value: number) => String(value).padStart(2, "0")
  const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
  return `ottelulista-${date}_${pad(now.getHours())}-${pad(now.getMinutes())}.xlsx`
}

type PreviewState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ready"; rows: OfficeRow[] }
  | { status: "error"; message: string }

export default function UploadForm() {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<PreviewState>({ status: "idle" })
  const [downloadError, setDownloadError] = useState("")
  const [downloading, setDownloading] = useState(false)
  // The preview request in flight, so a newer one (or removing the file) can cancel it
  const previewRequest = useRef<AbortController | null>(null)

  const error = preview.status === "error" ? preview.message : downloadError

  const handleFileChange = async (nextFile: File | null): Promise<void> => {
    // Only the latest request may update the preview, so answers can't arrive out of order
    previewRequest.current?.abort()
    setFile(nextFile)
    setDownloadError("")

    if (!nextFile) {
      setPreview({ status: "idle" })
      return
    }

    const request = new AbortController()
    previewRequest.current = request
    setPreview({ status: "loading" })

    let result: PreviewState
    try {
      const response = await fetch("/api/preview", {
        method: "POST",
        body: buildFormData(nextFile),
        signal: request.signal,
      })
      const body = await readJson(response)

      result =
        response.ok && body?.data
          ? { status: "ready", rows: body.data }
          : { status: "error", message: body?.message || API_CONNECTION_FAILED }
    } catch {
      // fetch itself failed, e.g. no network connection
      result = { status: "error", message: API_CONNECTION_FAILED }
    }

    if (!request.signal.aborted) {
      setPreview(result)
    }
  }

  const handleDownload = async (event: React.SyntheticEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()
    if (!file) return

    setDownloading(true)
    setDownloadError("")

    try {
      const response = await fetch("/api/upload", { method: "POST", body: buildFormData(file) })

      if (!response.ok) {
        setDownloadError((await readJson(response))?.message || API_CONVERSION_FAILED)
        return
      }

      const url = window.URL.createObjectURL(await response.blob())
      const link = document.createElement("a")
      link.href = url
      link.download = downloadFileName()
      document.body.appendChild(link)
      link.click()
      window.URL.revokeObjectURL(url)
      link.remove()
    } catch {
      // fetch itself failed, e.g. no network connection
      setDownloadError(API_CONNECTION_FAILED)
    } finally {
      setDownloading(false)
    }
  }

  return (
    <Box sx={{ mb: 4 }}>
      <Typography sx={{ mb: 3 }}>
        Lisää eLSA:n .csv -tiedosto, esikatsele ja lataa excel tiedosto pelien asettelua varten.
      </Typography>

      <FileUpload
        file={file}
        onFileChange={(nextFile) => void handleFileChange(nextFile)}
        label="eLSA-tiedosto"
      />

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          <AlertTitle>Tiedoston käsittely epäonnistui</AlertTitle>
          {error}
        </Alert>
      )}

      {preview.status === "loading" && (
        <Alert severity="info" icon={<CircularProgress size={20} />}>
          Luetaan tiedostoa…
        </Alert>
      )}

      {preview.status === "ready" && (
        <>
          {!error && (
            <Alert severity="success" sx={{ mb: 2 }}>
              Luettu {preview.rows.length} {preview.rows.length === 1 ? "rivi" : "riviä"}.
            </Alert>
          )}
          <Preview rows={preview.rows} />
          {/* Stays at the bottom of the window while the preview is on screen */}
          <Box
            component="form"
            onSubmit={(event) => void handleDownload(event)}
            sx={{
              position: "sticky",
              bottom: 0,
              zIndex: 3,
              mt: 1,
              py: 2,
              bgcolor: "background.default",
            }}
          >
            <Button type="submit" disabled={downloading}>
              {downloading ? "Käsitellään..." : "Lataa muunnettu Excel"}
            </Button>
          </Box>
        </>
      )}
    </Box>
  )
}
