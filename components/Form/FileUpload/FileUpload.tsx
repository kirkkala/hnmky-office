"use client"

import CheckCircleIcon from "@mui/icons-material/CheckCircle"
import CloseIcon from "@mui/icons-material/Close"
import CloudUploadIcon from "@mui/icons-material/CloudUpload"
import Alert from "@mui/material/Alert"
import Box from "@mui/material/Box"
import Chip from "@mui/material/Chip"
import FormControl from "@mui/material/FormControl"
import Typography from "@mui/material/Typography"
import { useState } from "react"
import { type FileRejection, useDropzone } from "react-dropzone"

interface FileUploadProps {
  label?: string
  file: File | null
  onFileChange: (file: File | null) => void
}

export default function FileUpload({ file, onFileChange, label }: FileUploadProps) {
  // Tells the user why the files they picked were left out
  const [skippedNotice, setSkippedNotice] = useState("")

  const onDrop = (acceptedFiles: File[], rejections: FileRejection[]) => {
    const names = rejections.map((rejection) => rejection.file.name).join(", ")
    setSkippedNotice(names ? `Lisää yksi .csv -tiedosto. Ei lisätty: ${names}` : "")

    if (acceptedFiles.length > 0) {
      onFileChange(acceptedFiles[0])
    }
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "text/csv": [".csv"],
      "text/plain": [".csv"],
      "application/vnd.ms-excel": [".csv"],
    },
    multiple: false,
  })

  return (
    <FormControl fullWidth>
      <Box
        {...getRootProps()}
        data-testid="dropzone"
        sx={{
          py: 3,
          px: 2,
          mb: 2,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 1.5,
          border: "2px dashed",
          borderRadius: 1,
          cursor: "pointer",
          transition: "all 0.2s ease",
          borderColor: isDragActive ? "primary.main" : file ? "success.main" : "divider",
          bgcolor: isDragActive ? "action.hover" : "transparent",
          "&:hover": { bgcolor: "action.hover" },
        }}
      >
        <input {...getInputProps({ id: "file" })} data-testid="file-input" aria-label={label} />

        {file ? (
          <CheckCircleIcon sx={{ fontSize: 40, color: "success.main" }} />
        ) : (
          <CloudUploadIcon
            sx={{ fontSize: 40, color: isDragActive ? "primary.main" : "text.secondary" }}
          />
        )}

        <Typography
          variant="body1"
          sx={{
            color: isDragActive ? "primary.main" : file ? "success.main" : "text.secondary",
            textAlign: "center",
            mb: 0,
          }}
        >
          {isDragActive
            ? "Pudota tiedosto tähän..."
            : file
              ? "Tiedosto lisätty"
              : "Pudota eLSA:n .csv -tiedosto tai klikkaa valitaksesi"}
        </Typography>

        {file ? (
          <Chip
            label={file.name}
            size="small"
            color="success"
            onDelete={(event: React.MouseEvent) => {
              event.stopPropagation()
              setSkippedNotice("")
              onFileChange(null)
            }}
            deleteIcon={<CloseIcon fontSize="small" />}
            aria-label={`Poista ${file.name}`}
          />
        ) : (
          <Typography variant="caption" color="text.secondary" sx={{ mb: 0 }}>
            Tuetut tiedostomuodot: .csv
          </Typography>
        )}
      </Box>

      {skippedNotice && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          {skippedNotice}
        </Alert>
      )}
    </FormControl>
  )
}
