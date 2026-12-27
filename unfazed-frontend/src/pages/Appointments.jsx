import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'

function Appointments() {
  const [sessions, setSessions] = useState([])
  const [message, setMessage] = useState('Loading appointments...')

  async function getAppointments() {
    try {
      const token = localStorage.getItem('unfazedToken')

      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/scheduling/sessions`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = response.data.sessions || response.data
      setSessions(Array.isArray(data) ? data : [])
      setMessage('')
    } catch (error) {
      console.log('APPOINTMENT ERROR:', error.response?.data || error.message)
      setMessage('Unable to load appointments.')
    }
  }

  useEffect(() => {
    getAppointments()
  }, [])

  async function cancelAppointment(id) {
    try {
      const token = localStorage.getItem('unfazedToken')

      await axios.patch(
        `${import.meta.env.VITE_API_BASE_URL}/scheduling/sessions/${id}/cancel`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      setSessions(prev =>
        prev.map(session =>
          session._id === id
            ? { ...session, status: 'cancelled' }
            : session
        )
      )

      alert('Appointment cancelled successfully!')
    } catch (error) {
      console.log('CANCEL ERROR:', error.response?.data || error.message)
      alert(error.response?.data?.message || 'Unable to cancel appointment.')
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>My Appointments</h1>
        <p>Manage your therapy sessions.</p>

        {message && <p>{message}</p>}

        {sessions.map(session => (
          <div className="feature-card" key={session._id}>
            <h3>Session</h3>
            <p>Date: {session.date || 'Not available'}</p>
            <p>Status: {session.status || 'Pending'}</p>

            {session.status !== 'cancelled' && (
              <button onClick={() => cancelAppointment(session._id)}>
                Cancel Appointment
              </button>
            )}
          </div>
        ))}

        {!message && sessions.length === 0 && (
          <p>No appointments found.</p>
        )}

        <Link to="/dashboard">Back to Dashboard</Link>
      </div>
    </div>
  )
}

export default Appointments