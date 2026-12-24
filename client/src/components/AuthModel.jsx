import React from 'react'
import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useSelector } from 'react-redux'
import { FaTimes } from "react-icons/fa";
import Auth from '../pages/Auth';

function AuthModel({onClose}) {
    const {userData} = useSelector((state)=>state.user)

    useEffect(()=>{
        if(userData){
            onClose()
        }

    },[userData , onClose])

    // Render into document.body so the sticky, blurred header does not act as
    // the containing block for this fixed overlay (which would offset it).
    return createPortal(
      <div className='fixed inset-0 z-[999] flex items-center justify-center bg-black/10 backdrop-blur-sm px-4'>
          <div className='relative w-full max-w-md'>
              <button onClick={onClose} className='absolute top-8 right-5 text-gray-800 hover:text-black text-xl'>
               <FaTimes size={18}/>
              </button>
              <Auth isModel={true}/>
          </div>
      </div>,
      document.body
    )
}

export default AuthModel
