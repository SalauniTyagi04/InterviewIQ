import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs"

/**
 * Extract readable text from a PDF resume buffer.
 * Used by both the interview resume parser and the ATS analyzer.
 */
export async function extractPdfText(buffer) {
  const uint8Array = new Uint8Array(buffer)
  const pdf = await pdfjsLib.getDocument({ data: uint8Array }).promise

  let text = ""
  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber)
    const content = await page.getTextContent()
    text += `${content.items.map((item) => item.str).join(" ")}\n`
  }

  return text.replace(/\s+/g, " ").trim()
}
