import React, { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar'
import 'react-circular-progressbar/dist/styles.css'
import {
  BsArrowRight,
  BsCheckCircle,
  BsExclamationCircle,
  BsFileEarmarkPdf,
  BsGraphUp,
  BsLightbulb,
  BsListCheck,
  BsRobot,
  BsShieldCheck,
  BsTrash,
  BsUpload,
} from 'react-icons/bs'
import { HiSparkles } from 'react-icons/hi'
import { ServerUrl } from '../api'

const ROLE_SUGGESTIONS = [
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'Software Engineer',
  'Data Analyst',
  'Data Scientist',
  'DevOps Engineer',
  'UI/UX Designer',
  'Product Manager',
  'HR',
]

const CHECKS = [
  {
    icon: <BsListCheck size={20} />,
    title: 'Keyword match',
    desc: 'Compares your resume against the role and job description.',
  },
  {
    icon: <BsGraphUp size={20} />,
    title: 'Impact & metrics',
    desc: 'Looks for measurable results instead of generic duties.',
  },
  {
    icon: <BsShieldCheck size={20} />,
    title: 'ATS structure',
    desc: 'Checks sections, contact details and parse-friendly formatting.',
  },
]

const scoreColor = (score) => {
  if (score >= 85) return '#059669'
  if (score >= 70) return '#10b981'
  if (score >= 55) return '#f59e0b'
  return '#ef4444'
}

function ResumeAnalyzer() {
  const [inputMode, setInputMode] = useState('upload')
  const [file, setFile] = useState(null)
  const [resumeText, setResumeText] = useState('')
  const [role, setRole] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)
  const resultsRef = useRef(null)
  const navigate = useNavigate()

  const handleAnalyze = async () => {
    setError('')

    if (inputMode === 'upload' && !file) {
      setError('Please choose a PDF resume to analyze.')
      return
    }
    if (inputMode === 'paste' && resumeText.trim().length < 100) {
      setError('Please paste at least a short resume (100+ characters).')
      return
    }

    setLoading(true)
    try {
      let payload
      const config = { withCredentials: true }

      if (inputMode === 'upload') {
        payload = new FormData()
        payload.append('resume', file)
        payload.append('role', role)
        payload.append('jobDescription', jobDescription)
        // Axios sets the multipart boundary automatically.
      } else {
        payload = { resumeText, role, jobDescription }
      }

      const response = await axios.post(ServerUrl + '/api/resume/analyze', payload, config)
      setResult(response.data)
      window.setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 80)
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          'Could not analyze the resume. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const reset = () => {
    setResult(null)
    setFile(null)
    setResumeText('')
    setRole('')
    setJobDescription('')
    setError('')
  }

  return (
    <div className='bg-[#f3f3f3]'>
      {/* Hero */}
      <div className='px-6 pt-14 pb-10'>
        <div className='max-w-6xl mx-auto text-center'>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className='inline-flex items-center gap-2 bg-white border border-green-100 text-green-700 text-sm px-4 py-2 rounded-full shadow-sm'
          >
            <HiSparkles size={16} />
            Resume intelligence
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className='text-4xl md:text-5xl font-semibold mt-5 leading-tight'
          >
            Beat the bots before the{' '}
            <span className='text-green-600'>humans</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
            className='text-gray-500 mt-4 max-w-2xl mx-auto text-base md:text-lg'
          >
            Get an instant ATS score, find missing keywords and see exactly how to
            make your resume rank higher for the role you want.
          </motion.p>

          <div className='flex flex-wrap justify-center gap-3 mt-7'>
            {['Instant ATS score', 'Role-based keywords', 'Actionable fixes'].map((item) => (
              <span
                key={item}
                className='flex items-center gap-2 bg-white border border-gray-200 rounded-full px-4 py-2 text-sm text-gray-600'
              >
                <BsCheckCircle className='text-green-600' size={15} />
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Analyzer workspace */}
      <div className='px-6 pb-14'>
        <div className='max-w-6xl mx-auto grid lg:grid-cols-5 gap-6 items-start'>
          {/* Form */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className='lg:col-span-3 bg-white rounded-3xl border border-gray-200 shadow-sm p-6 md:p-8'
          >
            <div className='flex items-center gap-3 mb-6'>
              <div className='bg-green-50 text-green-600 p-3 rounded-xl'>
                <BsFileEarmarkPdf size={22} />
              </div>
              <div>
                <h2 className='text-xl font-semibold'>Analyze your resume</h2>
                <p className='text-sm text-gray-500'>Upload a PDF or paste your resume text.</p>
              </div>
            </div>

            {/* Input mode */}
            <div className='flex gap-2 bg-gray-100 p-1 rounded-xl mb-6'>
              {['upload', 'paste'].map((mode) => (
                <button
                  key={mode}
                  onClick={() => {
                    setInputMode(mode)
                    setError('')
                  }}
                  className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition ${
                    inputMode === mode
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {mode === 'upload' ? 'Upload PDF' : 'Paste text'}
                </button>
              ))}
            </div>

            <div className='space-y-5'>
              {inputMode === 'upload' ? (
                <div>
                  <label className='block text-sm font-medium text-gray-700 mb-2'>
                    Resume file
                  </label>
                  <div
                    onClick={() => document.getElementById('atsResumeUpload').click()}
                    className='border-2 border-dashed border-gray-300 rounded-2xl p-8 text-center cursor-pointer hover:border-green-500 hover:bg-green-50/50 transition'
                  >
                    <input
                      id='atsResumeUpload'
                      type='file'
                      accept='application/pdf,.pdf'
                      className='hidden'
                      onChange={(event) => {
                        setFile(event.target.files?.[0] || null)
                        setError('')
                      }}
                    />
                    <div className='bg-green-50 text-green-600 w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3'>
                      <BsUpload size={22} />
                    </div>
                    <p className='text-gray-700 font-medium'>
                      {file ? file.name : 'Click to choose a PDF resume'}
                    </p>
                    <p className='text-gray-400 text-sm mt-1'>PDF only · up to 5 MB</p>
                    {file && (
                      <button
                        type='button'
                        onClick={(event) => {
                          event.stopPropagation()
                          setFile(null)
                        }}
                        className='mt-3 inline-flex items-center gap-2 text-sm text-red-500 hover:text-red-600'
                      >
                        <BsTrash size={14} /> Remove file
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div>
                  <label
                    htmlFor='atsResumeText'
                    className='block text-sm font-medium text-gray-700 mb-2'
                  >
                    Resume text
                  </label>
                  <textarea
                    id='atsResumeText'
                    rows={9}
                    value={resumeText}
                    onChange={(event) => setResumeText(event.target.value)}
                    placeholder='Paste the full text of your resume here...'
                    className='w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none transition resize-y text-sm'
                  />
                </div>
              )}

              <div>
                <label htmlFor='atsRole' className='block text-sm font-medium text-gray-700 mb-2'>
                  Target role <span className='text-gray-400 font-normal'>(optional but recommended)</span>
                </label>
                <input
                  id='atsRole'
                  list='roleSuggestions'
                  value={role}
                  onChange={(event) => setRole(event.target.value)}
                  placeholder='e.g. Full Stack Developer'
                  className='w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none transition'
                />
                <datalist id='roleSuggestions'>
                  {ROLE_SUGGESTIONS.map((item) => (
                    <option key={item} value={item} />
                  ))}
                </datalist>
              </div>

              <div>
                <label htmlFor='atsJobDescription' className='block text-sm font-medium text-gray-700 mb-2'>
                  Job description <span className='text-gray-400 font-normal'>(optional)</span>
                </label>
                <textarea
                  id='atsJobDescription'
                  rows={4}
                  value={jobDescription}
                  onChange={(event) => setJobDescription(event.target.value)}
                  placeholder='Paste the job description to get an exact keyword match...'
                  className='w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none transition resize-y text-sm'
                />
                <p className='text-xs text-gray-400 mt-2'>
                  Adding a job description gives you a more accurate keyword score.
                </p>
              </div>

              {error && (
                <div className='flex items-start gap-2 text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-3'>
                  <BsExclamationCircle className='mt-0.5 shrink-0' size={16} />
                  {error}
                </div>
              )}

              <motion.button
                onClick={handleAnalyze}
                disabled={loading}
                whileHover={loading ? {} : { scale: 1.01 }}
                whileTap={loading ? {} : { scale: 0.99 }}
                className='w-full bg-black text-white py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-gray-800 transition disabled:opacity-70'
              >
                {loading ? (
                  <>
                    <span className='w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin' />
                    Analyzing resume...
                  </>
                ) : (
                  <>
                    <BsRobot size={18} /> Get my ATS score
                  </>
                )}
              </motion.button>
            </div>
          </motion.div>

          {/* Side panel */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className='lg:col-span-2 bg-white rounded-3xl border border-gray-200 shadow-sm p-6 md:p-8'
          >
            <h3 className='text-lg font-semibold mb-1'>What we check</h3>
            <p className='text-sm text-gray-500 mb-6'>
              Six signals that real ATS software looks at.
            </p>
            <div className='space-y-4'>
              {CHECKS.map((check) => (
                <div key={check.title} className='flex gap-4'>
                  <div className='bg-green-50 text-green-600 w-10 h-10 rounded-xl flex items-center justify-center shrink-0'>
                    {check.icon}
                  </div>
                  <div>
                    <h4 className='font-medium text-sm'>{check.title}</h4>
                    <p className='text-sm text-gray-500 mt-0.5'>{check.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className='mt-8 bg-gray-50 border border-gray-100 rounded-2xl p-5'>
              <div className='flex items-center gap-2 text-green-700 font-medium text-sm mb-2'>
                <BsLightbulb size={17} /> Pro tip
              </div>
              <p className='text-sm text-gray-600 leading-relaxed'>
                Mirror the exact wording of the job posting where it truthfully
                matches your experience — ATS tools match phrases, not intent.
              </p>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Results */}
      <div ref={resultsRef} className='px-6 pb-16 scroll-mt-28'>
        <AnimatePresence mode='wait'>
          {result && (
            <motion.div
              key='results'
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.45 }}
              className='max-w-6xl mx-auto space-y-6'
            >
              <div className='flex flex-wrap items-end justify-between gap-3'>
                <div>
                  <h2 className='text-2xl font-semibold'>Your ATS report</h2>
                  <p className='text-gray-500 text-sm mt-1'>
                    Target role: {result.targetRole} · {result.wordCount} words analyzed
                  </p>
                </div>
                <button
                  onClick={reset}
                  className='text-sm text-gray-600 border border-gray-200 bg-white rounded-full px-5 py-2 hover:bg-gray-100 transition'
                >
                  Analyze another
                </button>
              </div>

              {/* Score overview */}
              <div className='bg-white rounded-3xl border border-gray-200 shadow-sm p-6 md:p-8'>
                <div className='grid md:grid-cols-[220px_1fr] gap-8 items-center'>
                  <div className='flex flex-col items-center'>
                    <div className='w-44 h-44'>
                      <CircularProgressbar
                        value={result.score}
                        text={`${result.score}%`}
                        styles={buildStyles({
                          pathColor: scoreColor(result.score),
                          textColor: '#111827',
                          trailColor: '#f3f4f6',
                          textSize: '22px',
                          pathTransitionDuration: 0.9,
                        })}
                      />
                    </div>
                    <span
                      className='mt-3 text-sm font-semibold px-4 py-1 rounded-full'
                      style={{
                        color: scoreColor(result.score),
                        backgroundColor: `${scoreColor(result.score)}14`,
                      }}
                    >
                      {result.grade}
                    </span>
                  </div>

                  <div>
                    <h3 className='text-xl font-semibold mb-2'>
                      {result.score >= 85
                        ? 'Your resume is ready to stand out.'
                        : result.score >= 70
                          ? 'You are close — a few tweaks will help.'
                          : 'Let’s strengthen your resume.'}
                    </h3>
                    <p className='text-gray-600 leading-relaxed'>{result.summary}</p>

                    <div className='grid grid-cols-3 gap-3 mt-6'>
                      {[
                        { label: 'Keywords matched', value: result.matchedKeywords.length },
                        { label: 'Skills detected', value: result.skills.length },
                        { label: 'Years found', value: result.yearsDetected || '—' },
                      ].map((stat) => (
                        <div key={stat.label} className='bg-gray-50 rounded-2xl p-4 text-center'>
                          <div className='text-2xl font-semibold text-gray-900'>{stat.value}</div>
                          <div className='text-xs text-gray-500 mt-1'>{stat.label}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Breakdown */}
              <div className='grid sm:grid-cols-2 lg:grid-cols-3 gap-4'>
                {result.breakdown.map((part) => (
                  <div
                    key={part.key}
                    className='bg-white rounded-2xl border border-gray-200 p-5 shadow-sm'
                  >
                    <div className='flex items-center justify-between mb-3'>
                      <span className='text-sm font-medium text-gray-700'>{part.label}</span>
                      <span className='text-sm font-semibold' style={{ color: scoreColor(part.score) }}>
                        {part.score}%
                      </span>
                    </div>
                    <div className='h-2 bg-gray-100 rounded-full overflow-hidden'>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${part.score}%` }}
                        transition={{ duration: 0.8, ease: 'easeOut' }}
                        className='h-full rounded-full'
                        style={{ backgroundColor: scoreColor(part.score) }}
                      />
                    </div>
                    <p className='text-xs text-gray-400 mt-2'>Weight: {part.weight}% of total score</p>
                  </div>
                ))}
              </div>

              {/* Keywords */}
              <div className='grid md:grid-cols-2 gap-6'>
                <div className='bg-white rounded-3xl border border-gray-200 shadow-sm p-6'>
                  <div className='flex items-center gap-2 mb-4'>
                    <div className='bg-green-50 text-green-600 p-2 rounded-lg'>
                      <BsCheckCircle size={18} />
                    </div>
                    <h3 className='font-semibold'>Matched keywords</h3>
                    <span className='ml-auto text-sm text-gray-400'>
                      {result.matchedKeywords.length}
                    </span>
                  </div>
                  <div className='flex flex-wrap gap-2'>
                    {result.matchedKeywords.length ? (
                      result.matchedKeywords.map((keyword) => (
                        <span
                          key={keyword}
                          className='bg-green-50 text-green-700 border border-green-100 px-3 py-1.5 rounded-full text-sm'
                        >
                          {keyword}
                        </span>
                      ))
                    ) : (
                      <p className='text-sm text-gray-400'>No target keywords matched yet.</p>
                    )}
                  </div>
                </div>

                <div className='bg-white rounded-3xl border border-gray-200 shadow-sm p-6'>
                  <div className='flex items-center gap-2 mb-4'>
                    <div className='bg-amber-50 text-amber-600 p-2 rounded-lg'>
                      <BsExclamationCircle size={18} />
                    </div>
                    <h3 className='font-semibold'>Missing keywords</h3>
                    <span className='ml-auto text-sm text-gray-400'>
                      {result.missingKeywords.length}
                    </span>
                  </div>
                  <div className='flex flex-wrap gap-2'>
                    {result.missingKeywords.length ? (
                      result.missingKeywords.map((keyword) => (
                        <span
                          key={keyword}
                          className='bg-amber-50 text-amber-700 border border-amber-100 px-3 py-1.5 rounded-full text-sm'
                        >
                          {keyword}
                        </span>
                      ))
                    ) : (
                      <p className='text-sm text-gray-400'>Nothing missing — great coverage!</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Feedback */}
              <div className='grid md:grid-cols-2 gap-6'>
                <div className='bg-white rounded-3xl border border-gray-200 shadow-sm p-6'>
                  <div className='flex items-center gap-2 mb-4'>
                    <div className='bg-green-50 text-green-600 p-2 rounded-lg'>
                      <BsShieldCheck size={18} />
                    </div>
                    <h3 className='font-semibold'>What’s working</h3>
                  </div>
                  <ul className='space-y-3'>
                    {result.strengths.map((item) => (
                      <li key={item} className='flex gap-3 text-sm text-gray-600'>
                        <BsCheckCircle className='text-green-600 mt-0.5 shrink-0' size={16} />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className='bg-white rounded-3xl border border-gray-200 shadow-sm p-6'>
                  <div className='flex items-center gap-2 mb-4'>
                    <div className='bg-amber-50 text-amber-600 p-2 rounded-lg'>
                      <BsLightbulb size={18} />
                    </div>
                    <h3 className='font-semibold'>How to improve</h3>
                  </div>
                  <ul className='space-y-3'>
                    {result.suggestions.map((item) => (
                      <li key={item} className='flex gap-3 text-sm text-gray-600'>
                        <BsArrowRight className='text-amber-500 mt-0.5 shrink-0' size={16} />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Next step */}
              <div className='bg-gray-900 text-white rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-5'>
                <div>
                  <h3 className='text-xl font-semibold'>Ready to practice?</h3>
                  <p className='text-gray-300 text-sm mt-1'>
                    Turn your improved resume into a mock interview for this role.
                  </p>
                </div>
                <button
                  onClick={() => navigate(`/interview?role=${encodeURIComponent(result.targetRole)}`)}
                  className='bg-white text-gray-900 px-6 py-3 rounded-full font-semibold flex items-center gap-2 hover:bg-gray-100 transition shrink-0'
                >
                  Start mock interview <BsArrowRight size={17} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default ResumeAnalyzer
