import React from 'react'
import Navbar from './Navbar'
import Footer from './Footer'

/** Shared app shell: sticky header, page content and footer on every route. */
function Layout({ children }) {
  return (
    <div className='min-h-screen bg-[#f3f3f3] flex flex-col'>
      <Navbar />
      <main className='flex-1'>{children}</main>
      <Footer />
    </div>
  )
}

export default Layout
