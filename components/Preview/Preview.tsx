import PreviewIcon from "@mui/icons-material/RemoveRedEyeSharp"
import Box from "@mui/material/Box"
import Paper from "@mui/material/Paper"
import Table from "@mui/material/Table"
import TableBody from "@mui/material/TableBody"
import TableCell from "@mui/material/TableCell"
import TableContainer from "@mui/material/TableContainer"
import TableHead from "@mui/material/TableHead"
import TableRow from "@mui/material/TableRow"
import Typography from "@mui/material/Typography"

import type { OfficeRow } from "@/utils/excel"

// Rendering stays fast well past this; the cap only guards against unusually large files
const PREVIEW_MAX_ROWS = 1000

export default function Preview({ rows }: { rows: OfficeRow[] }) {
  if (!rows.length) return null

  const columns = Object.keys(rows[0]) as (keyof OfficeRow)[]
  const visibleRows = rows.slice(0, PREVIEW_MAX_ROWS)
  const capped = visibleRows.length < rows.length

  return (
    <Box
      sx={{
        mt: 3,
        width: "100vw",
        maxWidth: 1600,
        position: "relative",
        left: "50%",
        transform: "translateX(-50%)",
        px: { xs: 1, sm: 2 },
      }}
    >
      <Typography variant="h2" sx={{ mb: 1.5, display: "flex", alignItems: "center", gap: 1 }}>
        <PreviewIcon /> Esikatselu, {capped && `${visibleRows.length}/`}
        {rows.length} riviä
      </Typography>
      {capped && (
        <Typography color="text.secondary" sx={{ mb: 1.5 }}>
          Esikatselussa näytetään ensimmäiset {PREVIEW_MAX_ROWS} riviä. Ladattava tiedosto sisältää
          kaikki rivit.
        </Typography>
      )}
      {/* Sized to the window so the heading, the table and the download button fit on screen together */}
      <TableContainer
        component={Paper}
        variant="outlined"
        sx={{ maxHeight: "max(240px, calc(100dvh - 240px))" }}
      >
        <Table stickyHeader size="small">
          <TableHead>
            <TableRow>
              {columns.map((column) => (
                <TableCell key={column}>{column}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {visibleRows.map((row, index) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: sheet rows have no stable id
              <TableRow key={index} hover>
                {columns.map((column) => (
                  <TableCell key={column}>{row[column]}</TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  )
}
