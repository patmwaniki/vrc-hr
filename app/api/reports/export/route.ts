import { NextResponse } from "next/server"
import { getDB } from "@/lib/db"

function csvEscape(s: any) {
  const str = String(s ?? "")
  if (/[,"\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`
  return str
}

function toCSV(rows: any[]) {
  if (!rows.length) return ""
  const headers = Object.keys(rows[0])
  const lines = [headers.join(",")]
  for (const r of rows) lines.push(headers.map((h) => csvEscape(r[h])).join(","))
  return lines.join("\n")
}

// simple inline PDF generation using PDFKit-like approach is not available server-side here;
// use a minimal PDF buffer with pdf-lib
import { PDFDocument, StandardFonts, rgb } from "pdf-lib"

async function toPDF(rows: any[]) {
  const pdfDoc = await PDFDocument.create()
  const page = pdfDoc.addPage([595.28, 841.89]) // A4
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica)
  const { width, height } = page.getSize()
  const margin = 40
  let y = height - margin
  page.drawText("Monthly Leave Report", { x: margin, y, size: 16, font, color: rgb(0, 0, 0) })
  y -= 24
  const headers = Object.keys(rows[0] || { employee: "", department: "", approvedDays: 0, requests: 0 })
  page.drawText(headers.join("  |  "), { x: margin, y, size: 10, font })
  y -= 14
  for (const r of rows) {
    const line = headers.map((h) => String(r[h])).join("  |  ")
    if (y < margin + 20) {
      y = height - margin
      pdfDoc.addPage()
    }
    page.drawText(line, { x: margin, y, size: 10, font })
    y -= 12
  }
  const bytes = await pdfDoc.save()
  return new Uint8Array(bytes)
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const year = Number.parseInt(searchParams.get("year") || `${new Date().getFullYear()}`)
  const month = Number.parseInt(searchParams.get("month") || `${new Date().getMonth() + 1}`)
  const format = (searchParams.get("format") || "csv").toLowerCase()
  const db = getDB()
  const rows = await db.summary.monthlySummary(year, month)

  if (format === "pdf") {
    const pdf = await toPDF(rows.length ? rows : [{ employee: "N/A", department: "-", approvedDays: 0, requests: 0 }])
    return new NextResponse(pdf, { headers: { "Content-Type": "application/pdf" } })
  }

  const csv = toCSV(rows.length ? rows : [{ employee: "N/A", department: "-", approvedDays: 0, requests: 0 }])
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="leave-report-${year}-${String(month).padStart(2, "0")}.csv"`,
    },
  })
}
