import React from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { BsArrowUp, BsRobot } from 'react-icons/bs'

const FOOTER_COLUMNS = [
  {
    title: 'Platform',
    links: [
      { label: 'Home', path: '/' },
      { label: 'Resume analyzer', path: '/resume-analyzer' },
      { label: 'Mock interviews', path: '/interview' },
      { label: 'Pricing', path: '/pricing' },
    ],
  },
  {
    title: 'Practice',
    links: [
      { label: 'Interview history', path: '/history' },
      { label: 'Technical interviews', path: '/interview' },
      { label: 'HR interviews', path: '/interview' },
      { label: 'Performance reports', path: '/history' },
    ],
  },
]

function Footer() {
  const navigate = useNavigate()

  return (
    <footer className='bg-[#f3f3f3] px-4 pb-6 pt-8'>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        viewport={{ once: true }}
        className='max-w-6xl mx-auto bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden'
      >
        <div className='grid md:grid-cols-4 gap-8 p-8 md:p-10'>
          <div className='md:col-span-2'>
            <button
              onClick={() => navigate('/')}
              className='flex items-center gap-3 mb-4 cursor-pointer'
            >
              <span className='bg-black text-white p-2 rounded-lg'>
                <BsRobot size={17} />
              </span>
              <span className='font-semibold text-lg'>InterviewIQ.AI</span>
            </button>
            <p className='text-gray-500 text-sm leading-relaxed max-w-sm'>
              AI-powered interview preparation that helps you practice smarter,
              understand your gaps and walk into every interview with confidence.
            </p>
          </div>

          {FOOTER_COLUMNS.map((column) => (
            <div key={column.title}>
              <h3 className='font-semibold text-sm text-gray-900 mb-4'>{column.title}</h3>
              <ul className='space-y-2.5'>
                {column.links.map((link) => (
                  <li key={link.label}>
                    <button
                      onClick={() => navigate(link.path)}
                      className='text-sm text-gray-500 hover:text-green-700 transition text-left'
                    >
                      {link.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className='border-t border-gray-100 px-8 md:px-10 py-5 flex flex-wrap items-center justify-between gap-3'>
          <p className='text-xs text-gray-400'>
            © {new Date().getFullYear()} InterviewIQ.AI. Built for better interviews.
          </p>
          <div className='flex items-center gap-4'>
            <span className='text-xs text-gray-400'>Practice · Analyze · Improve</span>
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className='w-8 h-8 rounded-full border border-gray-200 text-gray-500 flex items-center justify-center hover:bg-gray-50 transition'
              aria-label='Back to top'
            >
              <BsArrowUp size={15} />
            </button>
          </div>
        </div>
      </motion.div>
    </footer>
  )
}

export default Footer
