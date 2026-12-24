/**
 * Lightweight, deterministic ATS (Applicant Tracking System) analyzer.
 *
 * The scoring is intentionally transparent: every point in the final score can
 * be traced back to a section, keyword or formatting signal found in the
 * resume. This keeps results fast, repeatable and usable without any external
 * API key.
 */

const STOP_WORDS = new Set([
  "about", "above", "after", "again", "against", "all", "also", "am", "an", "and", "any", "are",
  "as", "at", "be", "because", "been", "before", "being", "below", "between", "both", "but",
  "by", "can", "could", "did", "do", "does", "doing", "down", "during", "each", "few", "for",
  "from", "further", "had", "has", "have", "having", "he", "her", "here", "hers", "herself",
  "him", "himself", "his", "how", "i", "if", "in", "into", "is", "it", "its", "itself", "just",
  "me", "more", "most", "my", "myself", "no", "nor", "not", "now", "of", "off", "on", "once",
  "only", "or", "other", "our", "ours", "ourselves", "out", "over", "own", "s", "same", "she",
  "should", "so", "some", "such", "t", "than", "that", "the", "their", "theirs", "them",
  "themselves", "then", "there", "these", "they", "this", "those", "through", "to", "too",
  "under", "until", "up", "very", "was", "we", "were", "what", "when", "where", "which", "while",
  "who", "whom", "why", "will", "with", "you", "your", "yours", "yourself", "yourselves",
  "work", "working", "role", "team", "teams", "candidate", "position", "job", "company", "companies",
  "responsibilities", "responsibility", "including", "required", "preferred", "skills", "ability",
  "years", "year", "experience", "knowledge", "strong", "good", "excellent", "please", "apply",
  "looking", "seeking", "minimum", "etc", "responsibilities", "duties", "help", "make", "using",
  "developer", "engineer", "manager", "designer", "analyst", "specialist", "executive", "associate",
  "need", "needs", "want", "must", "join", "ideal", "plus", "our", "we", "you", "will",
])

const ROLE_PROFILES = {
  "frontend developer": {
    core: ["javascript", "typescript", "react", "html", "css", "redux", "git", "rest api", "responsive design"],
    nice: ["next.js", "vue", "angular", "tailwind", "jest", "figma", "accessibility", "seo", "graphql"],
  },
  "backend developer": {
    core: ["node.js", "express", "python", "java", "sql", "mongodb", "rest api", "git", "authentication"],
    nice: ["postgresql", "redis", "docker", "aws", "microservices", "graphql", "ci/cd", "testing"],
  },
  "full stack developer": {
    core: ["javascript", "react", "node.js", "express", "html", "css", "sql", "mongodb", "git", "rest api"],
    nice: ["typescript", "next.js", "docker", "aws", "graphql", "redis", "testing", "typescript"],
  },
  "software engineer": {
    core: ["programming", "javascript", "python", "java", "data structures", "algorithms", "git", "sql", "testing"],
    nice: ["c++", "docker", "aws", "linux", "rest api", "object oriented", "agile", "ci/cd"],
  },
  "data scientist": {
    core: ["python", "pandas", "numpy", "machine learning", "statistics", "data analysis", "sql", "visualization"],
    nice: ["tensorflow", "pytorch", "scikit-learn", "deep learning", "nlp", "spark", "tableau", "power bi"],
  },
  "data analyst": {
    core: ["sql", "excel", "power bi", "tableau", "data analysis", "statistics", "python", "visualization"],
    nice: ["pandas", "numpy", "dashboards", "reporting", "etl", "bigquery", "looker", "forecasting"],
  },
  "devops engineer": {
    core: ["docker", "kubernetes", "aws", "linux", "ci/cd", "git", "jenkins", "terraform"],
    nice: ["ansible", "azure", "gcp", "monitoring", "prometheus", "grafana", "python", "bash"],
  },
  "ui/ux designer": {
    core: ["figma", "wireframes", "prototyping", "user research", "ui design", "ux design", "design systems"],
    nice: ["adobe xd", "sketch", "photoshop", "usability testing", "accessibility", "html", "css", "mockups"],
  },
  "product manager": {
    core: ["product strategy", "roadmap", "agile", "scrum", "stakeholder management", "analytics", "user research"],
    nice: ["jira", "a/b testing", "prd", "pricing", "go-to-market", "sql", "figma", "leadership"],
  },
  "hr": {
    core: ["recruitment", "onboarding", "employee relations", "payroll", "performance management", "hr policies"],
    nice: ["sourcing", "interviewing", "hris", "employee engagement", "compliance", "training", "excel"],
  },
  "digital marketer": {
    core: ["seo", "sem", "social media", "content marketing", "google analytics", "email marketing", "campaigns"],
    nice: ["ppc", "ads", "copywriting", "crm", "conversion", "branding", "marketing automation", "analytics"],
  },
}

const DEFAULT_PROFILE = {
  core: ["communication", "teamwork", "problem solving", "leadership", "project management", "git", "microsoft office"],
  nice: ["presentation", "time management", "critical thinking", "adaptability", "collaboration", "agile", "excel"],
}

const SKILL_DICTIONARY = [
  "javascript", "typescript", "react", "next.js", "vue", "angular", "node.js", "express", "python",
  "java", "c++", "c#", "php", "ruby", "golang", "rust", "sql", "mongodb", "postgresql", "mysql",
  "redis", "docker", "kubernetes", "aws", "azure", "gcp", "git", "github", "rest api", "graphql",
  "html", "css", "tailwind", "bootstrap", "sass", "redux", "zustand", "jest", "cypress", "playwright",
  "selenium", "figma", "photoshop", "adobe xd", "sketch", "excel", "power bi", "tableau", "looker",
  "hadoop", "spark", "pandas", "numpy", "tensorflow", "pytorch", "scikit-learn", "machine learning",
  "deep learning", "nlp", "data analysis", "statistics", "visualization", "communication", "leadership",
  "teamwork", "problem solving", "project management", "agile", "scrum", "jira", "seo", "sem",
  "content marketing", "social media", "google analytics", "email marketing", "recruitment", "onboarding",
  "payroll", "employee relations", "hr policies", "accounting", "finance", "tally", "quickbooks",
  "public speaking", "presentation", "writing", "research", "design systems", "wireframes", "prototyping",
  "user research", "ui design", "ux design", "accessibility", "testing", "debugging", "linux", "bash",
  "terraform", "jenkins", "ci/cd", "microservices", "object oriented", "data structures", "algorithms",
]

const SECTION_PATTERNS = {
  summary: /\b(professional summary|career summary|summary|profile|objective|about me|overview)\b/i,
  education: /\b(education|academic background|qualifications|university|college|b\.?tech|b\.?e\.?|bsc|msc|bca|mca|mba|phd)\b/i,
  experience: /\b(work experience|professional experience|employment|experience|internship|work history|career)\b/i,
  skills: /\b(technical skills|core skills|skills|competencies|technologies|tools)\b/i,
  projects: /\b(projects?|portfolio)\b/i,
  certifications: /\b(certifications?|certificates?|licenses?|training)\b/i,
  achievements: /\b(achievements?|awards?|accomplishments?|highlights)\b/i,
}

const clamp = (value, min = 0, max = 100) => Math.min(max, Math.max(min, value))
const round = (value) => Math.round(value)

function normalize(text) {
  return String(text || "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase()
}

/** Match a term as a whole phrase, so "java" does not match "javascript". */
function containsTerm(text, term) {
  if (!text || !term) return false
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  return new RegExp(`(^|[^a-z0-9+])${escaped}([^a-z0-9+]|$)`).test(text)
}

function findRoleProfile(role) {
  const normalizedRole = normalize(role)
  if (!normalizedRole) return { key: "general", ...DEFAULT_PROFILE }

  let best = null
  let bestScore = 0

  for (const [key, profile] of Object.entries(ROLE_PROFILES)) {
    const words = key.split(/\s+/).filter((word) => word !== "hr")
    const score = words.reduce((total, word) => total + (normalizedRole.includes(word) ? 1 : 0), 0)
    if (score > bestScore) {
      best = { key, ...profile }
      bestScore = score
    }
  }

  if (bestScore === 0 && /\b(hr|human resources|recruiter)\b/.test(normalizedRole)) {
    return { key: "hr", ...ROLE_PROFILES.hr }
  }

  return best || { key: "general", ...DEFAULT_PROFILE }
}

function extractKeywordsFromDescription(description) {
  const normalized = normalize(description)
  const tokens = normalized
    .replace(/[^a-z0-9+\s-]/g, " ")
    .split(/\s+/)
    .filter((token) => token.length > 2 && !STOP_WORDS.has(token) && !/^\d+$/.test(token))

  const frequency = new Map()
  for (const token of tokens) {
    frequency.set(token, (frequency.get(token) || 0) + 1)
  }

  const knownSkills = SKILL_DICTIONARY.filter((skill) => containsTerm(normalized, skill))
  const partsOfKnownSkills = new Set(
    knownSkills.flatMap((skill) => skill.split(/[\s/.+#-]+/)).filter((part) => part.length > 2)
  )

  const byFrequency = [...frequency.entries()]
    .filter(([token]) => !partsOfKnownSkills.has(token))
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 15)
    .map(([token]) => token)

  return [...new Set([...knownSkills, ...byFrequency])]
}

function buildTargetKeywords({ role, jobDescription }) {
  const profile = findRoleProfile(role)
  const descriptionKeywords = jobDescription ? extractKeywordsFromDescription(jobDescription) : []
  const keywords = [...profile.core, ...profile.nice, ...descriptionKeywords]

  // A role inferred from the resume text still needs a sensible target list.
  if (!jobDescription && !role) {
    keywords.push(...DEFAULT_PROFILE.core, ...DEFAULT_PROFILE.nice)
  }

  return { profile, keywords: [...new Set(keywords)].slice(0, 30) }
}

function detectSections(normalizedText) {
  const found = {}
  for (const [name, pattern] of Object.entries(SECTION_PATTERNS)) {
    found[name] = pattern.test(normalizedText)
  }
  return found
}

function detectSkills(normalizedText) {
  return SKILL_DICTIONARY.filter((skill) => containsTerm(normalizedText, skill))
}

function detectYears(normalizedText) {
  const explicit = [...normalizedText.matchAll(/(\d{1,2})\s?\+?\s?(?:years?|yrs?)/g)].map((match) => Number(match[1]))
  const dateRanges = [...normalizedText.matchAll(/\b(19[8-9]\d|20[0-3]\d)\b/g)].map((match) => Number(match[1]))
  const span = dateRanges.length >= 2 ? Math.max(...dateRanges) - Math.min(...dateRanges) : 0
  return clamp(Math.max(0, ...explicit, span), 0, 40)
}

function countQuantifications(text) {
  const patterns = [
    /\b\d{1,3}\s?%/g,
    /\$\s?\d[\d,]*/g,
    /\b\d+(?:\.\d+)?\s?(?:million|billion|k|users|clients|customers|projects|revenue|students|members)\b/gi,
  ]
  return patterns.reduce((total, pattern) => total + (text.match(pattern)?.length || 0), 0)
}

function scoreResume({ resumeText, role, jobDescription }) {
  const cleanText = String(resumeText || "").trim()
  const normalized = normalize(cleanText)
  const wordCount = cleanText ? cleanText.split(/\s+/).length : 0
  const sections = detectSections(normalized)
  const skills = detectSkills(normalized)
  const years = detectYears(normalized)
  const { profile, keywords } = buildTargetKeywords({ role, jobDescription })

  const matchedKeywords = keywords.filter((keyword) => containsTerm(normalized, keyword))
  const missingKeywords = keywords.filter((keyword) => !containsTerm(normalized, keyword))

  const hasEmail = /[\w.+-]+@[\w-]+\.[a-z]{2,}/i.test(cleanText)
  const hasPhone = /(?:\+?\d[\d\s()-]{7,}\d)/.test(cleanText)
  const hasLinkedIn = /linkedin\.com\/in\//i.test(cleanText)
  const hasGithub = /github\.com\//i.test(cleanText)
  const bulletCount = (cleanText.match(/(?:^|\n)\s*(?:[•*\-]|(\d+[.)]))\s+/g) || []).length
  const sectionCount = Object.values(sections).filter(Boolean).length
  const quantifications = countQuantifications(cleanText)

  const keywordScore = keywords.length ? clamp((matchedKeywords.length / keywords.length) * 100) : 60
  const skillsScore = clamp(skills.length * 12)
  const experienceScore = clamp((sections.experience ? 45 : 5) + Math.min(45, years * 9) + (years > 0 ? 10 : 0))
  const educationScore = clamp((sections.education ? 65 : 15) + (/\b(bachelor|master|b\.?tech|bsc|bca|mca|mba|phd|degree|diploma)\b/.test(normalized) ? 35 : 0))
  const formattingScore = clamp(
    (hasEmail ? 22 : 0) +
      (hasPhone ? 16 : 0) +
      (hasLinkedIn || hasGithub ? 12 : 0) +
      Math.min(30, sectionCount * 6) +
      (bulletCount >= 3 ? 12 : bulletCount > 0 ? 6 : 0) +
      (wordCount >= 250 && wordCount <= 1400 ? 8 : 0)
  )
  const achievementScore = clamp(20 + quantifications * 16)

  const parts = [
    { key: "keywords", label: "Keyword match", score: round(keywordScore), weight: 30 },
    { key: "skills", label: "Skills coverage", score: round(skillsScore), weight: 20 },
    { key: "experience", label: "Experience", score: round(experienceScore), weight: 15 },
    { key: "education", label: "Education", score: round(educationScore), weight: 10 },
    { key: "formatting", label: "Structure & formatting", score: round(formattingScore), weight: 15 },
    { key: "achievements", label: "Quantified impact", score: round(achievementScore), weight: 10 },
  ]

  const score = round(parts.reduce((total, part) => total + (part.score * part.weight) / 100, 0))

  const strengths = []
  if (matchedKeywords.length >= 6) strengths.push(`Strong keyword coverage with ${matchedKeywords.length} relevant terms.`)
  if (skills.length >= 6) strengths.push(`A broad skills section (${skills.length} recognized skills).`)
  if (sections.experience && years >= 2) strengths.push(`${years} years of experience clearly highlighted.`)
  if (sections.education) strengths.push("Education details are present and easy to parse.")
  if (sections.projects) strengths.push("Projects section adds practical evidence of your work.")
  if (quantifications >= 2) strengths.push("Impact is supported with measurable results.")
  if (hasEmail && hasPhone) strengths.push("Contact details are complete and ATS-friendly.")
  if (!strengths.length) strengths.push("Your resume has a clear structure to build on.")

  const suggestions = []
  if (missingKeywords.length) {
    suggestions.push(`Add these job-relevant keywords where truthful: ${missingKeywords.slice(0, 6).join(", ")}.`)
  }
  if (!sections.summary) suggestions.push("Add a 2–3 line professional summary at the top.")
  if (!hasEmail && !hasPhone) suggestions.push("Include a professional email address and phone number in the header.")
  else if (!hasEmail) suggestions.push("Add a professional email address to the resume header.")
  else if (!hasPhone) suggestions.push("Add a phone number to the resume header.")
  if (skills.length < 6) suggestions.push("Expand the skills section with 6–10 relevant tools and technologies.")
  if (!years) suggestions.push("State your years of experience explicitly (for example, '3 years of experience').")
  if (!sections.education) suggestions.push("Add an education section with degree, institution and passing year.")
  if (quantifications < 2) suggestions.push("Quantify achievements with numbers, percentages or scale of impact.")
  if (!sections.projects) suggestions.push("Add a projects section with 2–3 relevant projects.")
  if (!hasLinkedIn && !hasGithub) suggestions.push("Include a LinkedIn or GitHub/profile link if you have one.")
  if (wordCount < 250) suggestions.push("Add more detail to your experience — aim for at least 250 words.")
  if (wordCount > 1400) suggestions.push("Trim to 1–2 pages; ATS and recruiters prefer concise resumes.")
  if (!suggestions.length) suggestions.push("Great job — keep tailoring keywords for each specific job posting.")

  const grade = score >= 85 ? "Excellent" : score >= 70 ? "Good" : score >= 55 ? "Fair" : "Needs work"
  const summary =
    score >= 85
      ? `This resume is well optimized for ATS parsing, with ${matchedKeywords.length} matched keywords and a clear structure.`
      : score >= 70
        ? `A solid resume with ${matchedKeywords.length} matched keywords. A few targeted improvements can push it into the top tier.`
        : score >= 55
          ? `The resume is readable but misses some important signals. Focus on the suggestions below to improve your score.`
          : `This resume needs a stronger ATS foundation. Add the missing sections and keywords listed below before applying.`

  return {
    score,
    grade,
    summary,
    targetRole: role || "General",
    wordCount,
    profile: profile.key,
    breakdown: parts,
    matchedKeywords,
    missingKeywords,
    skills,
    sections,
    contact: { hasEmail, hasPhone, hasLinkedIn, hasGithub },
    yearsDetected: years,
    strengths: strengths.slice(0, 6),
    suggestions: suggestions.slice(0, 8),
  }
}

export function analyzeResumeText(input) {
  return scoreResume(input)
}
