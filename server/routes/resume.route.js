import express from "express"
import { upload } from "../middlewares/multer.js"
import { analyzeResumeAts } from "../controllers/resume.controller.js"

const resumeRouter = express.Router()

// Multer errors (size limit, bad multipart body) should be JSON like the rest of the API.
const parseResumeUpload = (req, res, next) => {
  upload.single("resume")(req, res, (error) => {
    if (!error) return next()

    if (error.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({ message: "Resume must be smaller than 5 MB." })
    }
    return res.status(400).json({ message: error.message || "Could not read the uploaded file." })
  })
}

resumeRouter.post("/analyze", parseResumeUpload, analyzeResumeAts)

export default resumeRouter
