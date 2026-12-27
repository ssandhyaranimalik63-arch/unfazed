import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'

function Therapists() {
  const [therapists, setTherapists] = useState([])
  const [clientId, setClientId] = useState('')
  const [date, setDate] = useState('')
  const [message, setMessage] = useState('Loading therapists...')
  const [bookingMessage, setBookingMessage] = useState('')

  const token = localStorage.getItem('unfazedToken')
  const API = import.meta.env.VITE_API_BASE_URL

  useEffect(() => {
    async function getData() {
      try {
        const headers = {
          Authorization: `Bearer ${token}`
        }

        const [therapistResponse, profileResponse] = await Promise.all([
          axios.get(`${API}/therapists`, { headers }),
          axios.get(`${API}/auth/profile`, { headers })
        ])

        const data =
          therapistResponse.data.therapists || therapistResponse.data

        setTherapists(Array.isArray(data) ? data : [])
        setClientId(profileResponse.data.user.id)
        setMessage('')
      } catch (error) {
        console.log('ERROR:', error.response?.data || error.message)
        setMessage('Unable to load therapists. Please login again.')
      }
    }

    getData()
  }, [])

  async function bookAppointment(therapistId) {
    if (!date) {
      setBookingMessage('Please select an appointment date and time.')
      return
    }

    try {
      setBookingMessage('Booking appointment...')

      await axios.post(
        `${API}/scheduling/sessions`,
        {
          therapist: therapistId,
          client: clientId,
          date: new Date(date).toISOString(),
          duration: 60
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      setBookingMessage('Appointment booked successfully!')
      setDate('')
    } catch (error) {
      console.log('BOOKING ERROR:', error.response?.data || error.message)

      setBookingMessage(
        error.response?.data?.message || 'Unable to book appointment.'
      )
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Find a Therapist</h1>
        <p>Connect with professional therapists.</p>

        {message && <p>{message}</p>}

        {therapists.map((therapist) => (
          <div className="feature-card" key={therapist._id}>
            <h3>{therapist.name}</h3>

            <p>Specialization: {therapist.specialization}</p>
            <p>Experience: {therapist.experience} years</p>

            <label>Select Appointment Date and Time:</label>

            <input
              type="datetime-local"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />

            <button
              onClick={() => bookAppointment(therapist._id)}
              disabled={!clientId}
            >
              Book Appointment
            </button>
          </div>
        ))}

        {bookingMessage && <p>{bookingMessage}</p>}

        <Link to="/dashboard">Back to Dashboard</Link>
      </div>
    </div>
  )
}

export default Therapists