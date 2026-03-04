import jsPDF from "jspdf"
import type { Werkbon } from "./types"

// Color constants matching the brand
const BRAND_DARK = [30, 58, 95] as const // #1e3a5f
const BRAND_MID = [55, 95, 140] as const
const TEXT_DARK = [30, 30, 40] as const
const TEXT_LIGHT = [100, 105, 115] as const
const WHITE = [255, 255, 255] as const
const BORDER = [210, 215, 225] as const
const GREEN = [34, 139, 34] as const
const ORANGE = [220, 130, 0] as const
const RED = [200, 40, 40] as const
const ROW_ALT = [245, 247, 252] as const

function formatDate(dateStr: string): string {
  if (!dateStr) return "-"
  const d = new Date(dateStr)
  return d.toLocaleDateString("nl-BE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })
}

function formatTime(dateStr: string): string {
  if (!dateStr) return "--:--"
  const d = new Date(dateStr)
  return d.toLocaleTimeString("nl-BE", { hour: "2-digit", minute: "2-digit" })
}

const STATUS_LABELS: Record<string, string> = {
  aangemeld: "Aangemeld",
  ter_plaatse: "Ter plaatse",
  aan_het_werk: "Aan het werk",
  wacht_onderdelen: "Wacht op onderdelen",
  afgerond: "Afgerond",
}

export function generatePDF(werkbon: Werkbon): void {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" })
  const pageW = doc.internal.pageSize.getWidth()
  const pageH = doc.internal.pageSize.getHeight()
  const marginL = 15
  const marginR = 15
  const contentW = pageW - marginL - marginR
  let y = 0

  function addPageFooter(pageNum: number) {
    doc.setFontSize(8)
    doc.setTextColor(...TEXT_LIGHT)
    doc.text(
      `Bossuyt Technieker - Werkbon`,
      marginL,
      pageH - 8
    )
    doc.text(
      `Pagina ${pageNum}`,
      pageW - marginR,
      pageH - 8,
      { align: "right" }
    )
    doc.setDrawColor(...BORDER)
    doc.line(marginL, pageH - 12, pageW - marginR, pageH - 12)
  }

  function checkNewPage(neededHeight: number): void {
    if (y + neededHeight > pageH - 18) {
      addPageFooter(doc.getNumberOfPages())
      doc.addPage()
      y = 15
    }
  }

  // ===== HEADER =====
  doc.setFillColor(...BRAND_DARK)
  doc.rect(0, 0, pageW, 28, "F")

  doc.setFontSize(20)
  doc.setFont("helvetica", "bold")
  doc.setTextColor(...WHITE)
  doc.text("BOSSUYT", marginL, 13)

  doc.setFontSize(11)
  doc.setFont("helvetica", "normal")
  doc.text("TECHNIEKER", marginL, 20)

  doc.setFontSize(16)
  doc.setFont("helvetica", "bold")
  doc.text("WERKBON", pageW - marginR, 13, { align: "right" })

  doc.setFontSize(9)
  doc.setFont("helvetica", "normal")
  doc.text(
    formatDate(werkbon.aankomstTijd || new Date().toISOString()),
    pageW - marginR,
    20,
    { align: "right" }
  )

  y = 35

  // ===== STATUS BAR =====
  const statusLabel = STATUS_LABELS[werkbon.status] || werkbon.status
  const isComplete = werkbon.status === "afgerond"
  doc.setFillColor(...(isComplete ? GREEN : BRAND_MID))
  doc.roundedRect(marginL, y, contentW, 8, 2, 2, "F")
  doc.setFontSize(9)
  doc.setFont("helvetica", "bold")
  doc.setTextColor(...WHITE)
  doc.text(`Status: ${statusLabel}`, marginL + 4, y + 5.5)
  y += 14

  // ===== KLANT INFO =====
  function sectionTitle(title: string) {
    checkNewPage(12)
    doc.setFillColor(...BRAND_DARK)
    doc.rect(marginL, y, contentW, 7, "F")
    doc.setFontSize(10)
    doc.setFont("helvetica", "bold")
    doc.setTextColor(...WHITE)
    doc.text(title, marginL + 3, y + 5)
    y += 10
  }

  function infoRow(label: string, value: string) {
    checkNewPage(6)
    doc.setFontSize(9)
    doc.setFont("helvetica", "bold")
    doc.setTextColor(...TEXT_LIGHT)
    doc.text(label, marginL + 2, y)
    doc.setFont("helvetica", "normal")
    doc.setTextColor(...TEXT_DARK)
    doc.text(value || "-", marginL + 42, y)
    y += 5.5
  }

  if (werkbon.klant) {
    sectionTitle("KLANTGEGEVENS")
    infoRow("Naam:", werkbon.klant.naam)
    infoRow("Adres:", `${werkbon.klant.adres}, ${werkbon.klant.postcode} ${werkbon.klant.stad}`)
    infoRow("Telefoon:", werkbon.klant.telefoon)
    infoRow("E-mail:", werkbon.klant.email)
    infoRow("BTW Nr:", werkbon.klant.btwNummer)
    infoRow("Contact:", werkbon.klant.contactPersoon)
    y += 3
  }

  // ===== TOESTEL INFO =====
  if (werkbon.toestel) {
    sectionTitle("TOESTEL")
    infoRow("Merk:", werkbon.toestel.merk)
    infoRow("Model:", werkbon.toestel.model)
    infoRow("Serienummer:", werkbon.toestel.serienummer)
    infoRow("Type:", werkbon.toestel.type)
    infoRow("Installatie:", formatDate(werkbon.toestel.installatiedatum))
    y += 3
  }

  // ===== TIJDREGISTRATIE =====
  sectionTitle("TIJDREGISTRATIE")
  checkNewPage(14)

  const timeBoxW = contentW / 3
  const timeData = [
    { label: "Aankomst", value: formatTime(werkbon.aankomstTijd) },
    { label: "Werk start", value: formatTime(werkbon.werkStartTijd) },
    { label: "Werk einde", value: formatTime(werkbon.werkEindeTijd) },
  ]

  timeData.forEach((item, i) => {
    const bx = marginL + i * timeBoxW
    doc.setDrawColor(...BORDER)
    doc.setFillColor(...ROW_ALT)
    doc.roundedRect(bx + 1, y, timeBoxW - 2, 12, 1.5, 1.5, "FD")

    doc.setFontSize(7)
    doc.setFont("helvetica", "normal")
    doc.setTextColor(...TEXT_LIGHT)
    doc.text(item.label, bx + timeBoxW / 2, y + 4, { align: "center" })

    doc.setFontSize(12)
    doc.setFont("helvetica", "bold")
    doc.setTextColor(...BRAND_DARK)
    doc.text(item.value, bx + timeBoxW / 2, y + 10, { align: "center" })
  })
  y += 18

  // ===== WERK OMSCHRIJVING =====
  sectionTitle("OMSCHRIJVING WERKZAAMHEDEN")
  checkNewPage(20)

  if (werkbon.omschrijving) {
    doc.setFontSize(9)
    doc.setFont("helvetica", "normal")
    doc.setTextColor(...TEXT_DARK)
    const lines = doc.splitTextToSize(werkbon.omschrijving, contentW - 6)
    const blockH = lines.length * 4.5 + 4
    checkNewPage(blockH)
    doc.setDrawColor(...BORDER)
    doc.setFillColor(...ROW_ALT)
    doc.roundedRect(marginL, y, contentW, blockH, 1.5, 1.5, "FD")
    doc.text(lines, marginL + 3, y + 5)
    y += blockH + 4
  } else {
    doc.setFontSize(9)
    doc.setTextColor(...TEXT_LIGHT)
    doc.text("Geen omschrijving ingevuld.", marginL + 2, y)
    y += 8
  }

  // ===== ONDERDELEN =====
  if (werkbon.onderdelen.length > 0) {
    sectionTitle("GEBRUIKTE ONDERDELEN")

    // Table header
    checkNewPage(8)
    doc.setFillColor(...BRAND_MID)
    doc.rect(marginL, y, contentW, 7, "F")
    doc.setFontSize(8)
    doc.setFont("helvetica", "bold")
    doc.setTextColor(...WHITE)
    doc.text("Artikelcode", marginL + 3, y + 5)
    doc.text("Omschrijving", marginL + 38, y + 5)
    doc.text("Aantal", marginL + contentW - 35, y + 5, { align: "right" })
    doc.text("Status", marginL + contentW - 3, y + 5, { align: "right" })
    y += 8

    werkbon.onderdelen.forEach((part, index) => {
      checkNewPage(7)
      if (index % 2 === 0) {
        doc.setFillColor(...ROW_ALT)
        doc.rect(marginL, y - 1, contentW, 6, "F")
      }
      doc.setFontSize(8)
      doc.setFont("helvetica", "normal")
      doc.setTextColor(...TEXT_DARK)
      doc.text(part.artikelCode, marginL + 3, y + 3)

      const descLines = doc.splitTextToSize(part.omschrijving, 70)
      doc.text(descLines[0] || "", marginL + 38, y + 3)

      doc.text(String(part.aantal), marginL + contentW - 35, y + 3, {
        align: "right",
      })

      if (part.teBestellen) {
        doc.setTextColor(...(part.prioriteit ? RED : ORANGE))
        doc.setFont("helvetica", "bold")
        doc.text(
          part.prioriteit ? "BESTELLEN!" : "Bestellen",
          marginL + contentW - 3,
          y + 3,
          { align: "right" }
        )
      } else {
        doc.setTextColor(...GREEN)
        doc.text("Gebruikt", marginL + contentW - 3, y + 3, {
          align: "right",
        })
      }
      y += 6.5
    })
    y += 4
  }

  // ===== OPVOLGING =====
  if (werkbon.opvolging.length > 0) {
    sectionTitle("OPVOLGACTIES")

    const priorityColors: Record<string, readonly [number, number, number]> = {
      laag: GREEN,
      normaal: BRAND_MID,
      hoog: ORANGE,
      dringend: RED,
    }

    werkbon.opvolging.forEach((action, index) => {
      checkNewPage(10)
      if (index % 2 === 0) {
        doc.setFillColor(...ROW_ALT)
        doc.rect(marginL, y - 1, contentW, 7, "F")
      }

      // Priority dot
      const dotColor = priorityColors[action.prioriteit] || BRAND_MID
      doc.setFillColor(...dotColor)
      doc.circle(marginL + 4, y + 2.5, 1.8, "F")

      doc.setFontSize(8)
      doc.setFont("helvetica", "bold")
      doc.setTextColor(...TEXT_DARK)
      doc.text(action.prioriteit.toUpperCase(), marginL + 8, y + 3.5)

      doc.setFont("helvetica", "normal")
      const descLines = doc.splitTextToSize(action.omschrijving, contentW - 60)
      doc.text(descLines[0] || "", marginL + 30, y + 3.5)

      doc.setTextColor(...TEXT_LIGHT)
      doc.text(formatDate(action.vervalDatum), marginL + contentW - 3, y + 3.5, {
        align: "right",
      })
      y += 7.5
    })
    y += 4
  }

  // ===== HANDTEKENING =====
  sectionTitle("HANDTEKENING KLANT")
  checkNewPage(50)

  if (werkbon.handtekening) {
    doc.setDrawColor(...BORDER)
    doc.roundedRect(marginL, y, 80, 35, 2, 2, "S")

    try {
      doc.addImage(werkbon.handtekening, "PNG", marginL + 2, y + 2, 76, 31)
    } catch {
      doc.setFontSize(9)
      doc.setTextColor(...TEXT_LIGHT)
      doc.text("Handtekening niet leesbaar", marginL + 4, y + 18)
    }

    doc.setFontSize(7)
    doc.setTextColor(...TEXT_LIGHT)
    doc.text("Datum en handtekening klant", marginL + 40, y + 40, {
      align: "center",
    })

    // Timestamp next to signature
    doc.setFontSize(8)
    doc.setTextColor(...TEXT_DARK)
    doc.text(
      `Ondertekend op: ${formatDate(new Date().toISOString())} om ${formatTime(new Date().toISOString())}`,
      marginL + 90,
      y + 10
    )
    y += 48
  } else {
    doc.setDrawColor(...BORDER)
    doc.setLineDashPattern([2, 2], 0)
    doc.roundedRect(marginL, y, 80, 35, 2, 2, "S")
    doc.setLineDashPattern([], 0)

    doc.setFontSize(9)
    doc.setTextColor(...TEXT_LIGHT)
    doc.text("Niet ondertekend", marginL + 40, y + 18, { align: "center" })
    y += 42
  }

  // Footer on last page
  addPageFooter(doc.getNumberOfPages())

  // Generate filename
  const klantNaam = werkbon.klant?.naam?.replace(/[^a-zA-Z0-9]/g, "_") || "Onbekend"
  const datum = new Date()
    .toISOString()
    .split("T")[0]
    ?.replace(/-/g, "")
  const filename = `Werkbon_${klantNaam}_${datum}.pdf`

  doc.save(filename)
}
