import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import axios from "axios"
import { ServerUrl } from '../api';
import Step3Report from '../components/Step3Report';
function InterviewReport() {
  const {id} = useParams()
  const [report,setReport] = useState(null);
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState("")
  const navigate = useNavigate()
   
  useEffect(()=>{
    let active = true
    setLoading(true)
    setLoadError("")
    setReport(null)

    const fetchReport = async () => {
      try {
        const result = await axios.get(ServerUrl + "/api/interview/report/" + id , {withCredentials:true})

        if (active) setReport(result.data)
      } catch (error) {
        const status = error.response?.status
        if (active) {
          setLoadError(
            status === 400 || status === 401
              ? "Sign in to view this interview report."
              : status === 404
                ? "Interview report not found."
                : "Unable to load this report. Please try again."
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    fetchReport()
    return () => {
      active = false
    }
  },[id])


    if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500 text-lg">
          Loading Report...
        </p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className="text-red-600 text-lg" role="alert">{loadError}</p>
        <div className="flex gap-3">
          <button
            onClick={() => navigate("/")}
            className="bg-gray-200 px-5 py-2 rounded-lg"
          >
            Go home
          </button>
          <button
            onClick={() => navigate("/auth")}
            className="bg-black text-white px-5 py-2 rounded-lg"
          >
            Sign in
          </button>
        </div>
      </div>
    )
  }

  return <Step3Report report={report}/>
}

export default InterviewReport
