import React from 'react'
import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { motion } from 'motion/react'
import { useLocation, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { BsCoin, BsFillBarChartFill, BsList, BsRobot, BsX } from 'react-icons/bs'
import { HiOutlineLogout } from 'react-icons/hi'
import { FaUserAstronaut } from 'react-icons/fa'
import { ServerUrl } from '../api'
import { setUserData } from '../redux/userSlice'
import AuthModel from './AuthModel'

const NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'Resume analyzer', path: '/resume-analyzer' },
  { label: 'Interviews', path: '/interview' },
  { label: 'History', path: '/history' },
  { label: 'Pricing', path: '/pricing' },
]

function Navbar() {
  const { userData } = useSelector((state) => state.user)
  const [showCreditPopup, setShowCreditPopup] = useState(false)
  const [showUserPopup, setShowUserPopup] = useState(false)
  const [showAuth, setShowAuth] = useState(false)
  const [showMobileMenu, setShowMobileMenu] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const dispatch = useDispatch()

  const goTo = (path) => {
    navigate(path)
    setShowCreditPopup(false)
    setShowUserPopup(false)
    setShowMobileMenu(false)
  }

  const handleLogout = async () => {
    try {
      await axios.get(ServerUrl + '/api/auth/logout', { withCredentials: true })
      dispatch(setUserData(null))
      setShowCreditPopup(false)
      setShowUserPopup(false)
      navigate('/')
    } catch (error) {
      console.log(error)
    }
  }

  const isActive = (path) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path)

  return (
    <header className='sticky top-0 z-40 bg-[#f3f3f3]/90 backdrop-blur-xl px-4 pt-4 pb-2'>
      <div className='max-w-6xl mx-auto'>
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className='bg-white rounded-2xl shadow-sm border border-gray-200 px-5 md:px-8 py-3 flex justify-between items-center gap-4'
        >
          <button
            onClick={() => goTo('/')}
            className='flex items-center gap-3 shrink-0 cursor-pointer'
          >
            <span className='bg-black text-white p-2 rounded-lg'>
              <BsRobot size={18} />
            </span>
            <span className='font-semibold text-lg hidden sm:block'>InterviewIQ.AI</span>
          </button>

          <nav className='hidden lg:flex items-center gap-1'>
            {NAV_LINKS.map((link) => (
              <button
                key={link.path}
                onClick={() => goTo(link.path)}
                className={`text-sm font-medium px-3.5 py-2 rounded-full transition ${
                  isActive(link.path)
                    ? 'bg-green-50 text-green-700'
                    : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                {link.label}
              </button>
            ))}
          </nav>

          <div className='flex items-center gap-2 md:gap-4'>
            <div className='relative'>
              <button
                onClick={() => {
                  if (!userData) {
                    setShowAuth(true)
                    return
                  }
                  setShowCreditPopup(!showCreditPopup)
                  setShowUserPopup(false)
                }}
                className='flex items-center gap-2 bg-gray-100 px-3 md:px-4 py-2 rounded-full text-sm hover:bg-gray-200 transition'
              >
                <BsCoin size={18} className='text-amber-500' />
                {userData?.credits || 0}
              </button>

              {showCreditPopup && (
                <div className='absolute right-0 mt-3 w-64 bg-white shadow-xl border border-gray-200 rounded-xl p-5 z-50'>
                  <p className='text-sm text-gray-600 mb-4'>
                    Need more credits to continue interviews?
                  </p>
                  <button
                    onClick={() => goTo('/pricing')}
                    className='w-full bg-black text-white py-2 rounded-lg text-sm'
                  >
                    Buy more credits
                  </button>
                </div>
              )}
            </div>

            <div className='relative'>
              <button
                onClick={() => {
                  if (!userData) {
                    setShowAuth(true)
                    return
                  }
                  setShowUserPopup(!showUserPopup)
                  setShowCreditPopup(false)
                }}
                className='w-9 h-9 bg-black text-white rounded-full flex items-center justify-center font-semibold'
              >
                {userData ? userData?.name.slice(0, 1).toUpperCase() : <FaUserAstronaut size={16} />}
              </button>

              {showUserPopup && (
                <div className='absolute right-0 mt-3 w-52 bg-white shadow-xl border border-gray-200 rounded-xl p-4 z-50'>
                  <p className='text-sm text-green-600 font-medium mb-2 truncate'>
                    {userData?.name}
                  </p>
                  <button
                    onClick={() => goTo('/history')}
                    className='w-full text-left text-sm py-2 hover:text-black text-gray-600 flex items-center gap-2'
                  >
                    <BsFillBarChartFill size={14} /> Interview history
                  </button>
                  <button
                    onClick={handleLogout}
                    className='w-full text-left text-sm py-2 flex items-center gap-2 text-red-500'
                  >
                    <HiOutlineLogout size={16} /> Logout
                  </button>
                </div>
              )}
            </div>

            <button
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              className='lg:hidden w-9 h-9 flex items-center justify-center rounded-lg border border-gray-200 text-gray-600'
              aria-label='Toggle navigation menu'
            >
              {showMobileMenu ? <BsX size={20} /> : <BsList size={20} />}
            </button>
          </div>
        </motion.div>

        {showMobileMenu && (
          <motion.nav
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className='lg:hidden bg-white rounded-2xl shadow-sm border border-gray-200 mt-2 p-3 grid grid-cols-2 gap-2'
          >
            {NAV_LINKS.map((link) => (
              <button
                key={link.path}
                onClick={() => goTo(link.path)}
                className={`text-left text-sm px-4 py-3 rounded-xl transition ${
                  isActive(link.path)
                    ? 'bg-green-50 text-green-700 font-medium'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                {link.label}
              </button>
            ))}
          </motion.nav>
        )}
      </div>

      {showAuth && <AuthModel onClose={() => setShowAuth(false)} />}
    </header>
  )
}

export default Navbar
