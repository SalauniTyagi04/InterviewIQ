import React from 'react'
import { Route, Routes } from 'react-router-dom'
import { getRedirectResult } from 'firebase/auth'
import Home from './pages/Home'
import Auth from './pages/Auth'
import { useEffect } from 'react'
import axios from 'axios'
import { useDispatch } from 'react-redux'
import { setUserData } from './redux/userSlice'
import InterviewPage from './pages/InterviewPage'
import InterviewHistory from './pages/InterviewHistory'
import Pricing from './pages/Pricing'
import InterviewReport from './pages/InterviewReport'
import ResumeAnalyzer from './pages/ResumeAnalyzer'
import Layout from './components/Layout'
import { ServerUrl } from './api'
import { auth } from './utils/firebase'

function App() {

  const dispatch = useDispatch()
  useEffect(()=>{
    const getUser = async () => {
      try {
        const result = await axios.get(ServerUrl + "/api/user/current-user", {withCredentials:true})
        dispatch(setUserData(result.data))
      } catch (error) {
        if (error.response?.status !== 401) {
          console.error("Failed to load the current user", error)
        }
        dispatch(setUserData(null))
      }
    }
    getUser()

  },[dispatch])

  useEffect(() => {
    const completeRedirectSignIn = async () => {
      if (!auth) return

      try {
        const response = await getRedirectResult(auth)
        if (!response) return

        const { displayName: name, email } = response.user
        const result = await axios.post(
          ServerUrl + "/api/auth/google",
          { name, email },
          { withCredentials: true }
        )
        dispatch(setUserData(result.data))
      } catch (error) {
        console.error("Google redirect sign-in failed", error)
        dispatch(setUserData(null))
      }
    }

    completeRedirectSignIn()
  }, [dispatch])

  return (
    <Layout>
      <Routes>
        <Route path='/' element={<Home/>}/>
        <Route path='/auth' element={<Auth/>}/>
        <Route path='/resume-analyzer' element={<ResumeAnalyzer/>}/>
        <Route path='/interview' element={<InterviewPage/>}/>
        <Route path='/history' element={<InterviewHistory/>}/>
        <Route path='/pricing' element={<Pricing/>}/>
        <Route path='/report/:id' element={<InterviewReport/>}/>
      </Routes>
    </Layout>
  )
}

export default App
