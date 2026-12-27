import { Routes, Route, Link } from 'react-router-dom'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from '../Dashboard.jsx'
import Therapists from './pages/Therapists.jsx'
import Appointments from './pages/Appointments.jsx'
import './App.css'

function Home() {
  return (
    <div className="app">
      <nav className="navbar">
        <h2>Unfazed<span>.</span></h2>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#about">About</a>
        </div>

        <div>
          <Link to="/login"><button className="login-btn">Login</button></Link>
          <Link to="/signup"><button className="primary-btn">Sign Up</button></Link>
        </div>
      </nav>

      <section className="hero" id="home">
        <div className="hero-text">
          <p className="tagline">YOUR MENTAL WELLNESS MATTERS</p>
          <h1>You don't have to face everything alone.</h1>
          <p className="description">
            A safe and supportive space to connect with therapists,
            manage appointments and take care of your mental wellness.
          </p>

          <div className="hero-buttons">
            <Link to="/signup"><button className="primary-btn">Get Started</button></Link>
            <a href="#features"><button className="secondary-btn">Explore More</button></a>
          </div>
        </div>

        <div className="hero-card">
          <div className="heart">♡</div>
          <h2>Your wellbeing comes first.</h2>
          <p>Take one small step towards a healthier, happier you.</p>
        </div>
      </section>

      <section className="features" id="features">
        <p className="tagline">WHAT WE OFFER</p>
        <h2>Support for your journey</h2>

        <div className="feature-grid">
          <div className="feature-card">
            <h3>Therapist Connection</h3>
            <p>Connect with therapists.</p>
          </div>
          <div className="feature-card">
            <h3>Easy Scheduling</h3>
            <p>Manage appointments.</p>
          </div>
          <div className="feature-card">
            <h3>Private Sessions</h3>
            <p>A supportive space.</p>
          </div>
        </div>
      </section>

      <section className="about" id="about">
        <h2>A little support can make a difference.</h2>
        <p>Unfazed makes mental wellness support easier to access.</p>
      </section>

      <footer>
        <h2>Unfazed<span>.</span></h2>
        <p>Care, support and connection.</p>
        <p>© 2026 Unfazed. All rights reserved.</p>
      </footer>
    </div>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/therapists" element={<Therapists />} />
      <Route path="/appointments" element={<Appointments />} />
    </Routes>
  )
}

export default App