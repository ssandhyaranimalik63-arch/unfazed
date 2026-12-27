import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'

function Dashboard() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [message, setMessage] = useState('Loading profile...')

  useEffect(() => {
    async function getProfile() {
      const token = localStorage.getItem('unfazedToken')

      if (!token) {
        navigate('/login')
        return
      }

      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}/auth/profile`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        setUser(response.data.user)
        setMessage('')
      } catch (error) {
        console.log('PROFILE ERROR:', error.response?.data || error.message)
        setMessage('Unable to load profile. Please login again.')
      }
    }

    getProfile()
  }, [navigate])

  function handleLogout() {
    localStorage.removeItem('unfazedToken')
    navigate('/login')
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Welcome to Unfazed!</h1>
        <p>Your personal wellness dashboard</p>

        {message && <p>{message}</p>}

        {user && (
          <div>
            <h3>My Profile</h3>
            <p>Name: {user.name || 'Not available'}</p>
            <p>Email: {user.email || 'Not available'}</p>
          </div>
        )}

        <Link to="/therapists" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="feature-card">
            <h3>Find a Therapist</h3>
            <p>Connect with professional therapists.</p>
            <button>View Therapists</button>
          </div>
        </Link>

        <Link to="/appointments" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="feature-card">
            <h3>My Appointments</h3>
            <p>Manage your therapy sessions.</p>
            <button>View Appointments</button>
          </div>
        </Link>

        <button onClick={handleLogout}>Logout</button>

        <p><Link to="/">Back to Home</Link></p>
      </div>
    </div>
  )
}

export default Dashboard