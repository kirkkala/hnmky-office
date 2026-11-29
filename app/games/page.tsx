import Typography from "@mui/material/Typography"
import type { Metadata } from "next"

import UploadForm from "../../components/Form/UploadForm/UploadForm"
import { TOOLS } from "../../config"

const tool = TOOLS[0]

export const metadata: Metadata = {
  title: tool.title,
  description: tool.description,
}

export default function GamesPage() {
  return (
    <>
      <Typography variant="h1" component="h1" sx={{ mb: 2, fontSize: "1.75rem" }}>
        {tool.title}
      </Typography>
      <UploadForm />
    </>
  )
}
