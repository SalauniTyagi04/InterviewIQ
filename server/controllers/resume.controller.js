import fs from "fs"
import { extractPdfText } from "../utils/resumeText.js"
import { analyzeResumeText } from "../services/atsAnalyzer.service.js"

/**
 * POST /api/resume/analyze
 * Accepts either a multipart PDF upload (`resume`) or a JSON body containing
 * `resumeText`. Both paths return the same ATS report.
 */
export const analyzeResumeAts = async (req, res) => {
  let uploadedPath = req.file?.path || null

  try {
    const { role = "", jobDescription = "" } = req.body || {}

    let resumeText = typeof req.body?.resumeText === "string" ? req.body.resumeText.trim() : ""

    if (req.file) {
      if (!req.file.originalname?.toLowerCase().endsWith(".pdf") && req.file.mimetype !== "application/pdf") {
        return res.status(400).json({ message: "Only PDF resumes are supported." })
      }
      const buffer = await fs.promises.readFile(uploadedPath)
      resumeText = await extractPdfText(buffer)
    }

    if (!resumeText) {
      return res.status(400).json({ message: "Upload a PDF resume or paste your resume text." })
    }

    if (resumeText.length > 200000) {
      return res.status(400).json({ message: "Resume text is too long. Please shorten it and try again." })
    }

    const report = analyzeResumeText({
      resumeText,
      role: String(role).slice(0, 200),
      jobDescription: String(jobDescription).slice(0, 20000),
    })

    return res.status(200).json(report)
  } catch (error) {
    console.error("ATS analysis failed:", error)
    return res.status(500).json({
      message: error?.message?.includes("Invalid PDF")
        ? "That file does not look like a valid PDF."
        : "Could not analyze this resume. Please try another file.",
    })
  } finally {
    if (uploadedPath && fs.existsSync(uploadedPath)) {
      fs.unlinkSync(uploadedPath)
    }
  }
}
