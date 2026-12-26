
import { useState } from 'react'
import './App.css'
import Dashboard from './Dashboard'

function App() {
  const [showRegister, setShowRegister] = useState(false)

  const [usernameOrEmail, setUsernameOrEmail] = useState('')
  const [password, setPassword] = useState('')

  const [registerData, setRegisterData] = useState({
    businessName: '',
    fullName: '',
    username: '',
    email: '',
    password: '',
  })

  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('stockflowUser')
    return savedUser ? JSON.parse(savedUser) : null
  })

  const handleLogin = async (e) => {
    e.preventDefault()
    setMessage('')

    if (!usernameOrEmail.trim() || !password) {
      setMessage('Please enter your username/email and password.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(
        'http://localhost:8080/api/auth/login',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            usernameOrEmail: usernameOrEmail.trim(),
            password,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Login failed.')
      }

      const loggedInUser = {
        userId: data.userId,
        fullName: data.fullName,
        username: data.username,
        email: data.email,
        businessName: data.businessName,
        role: data.role,
      }

      localStorage.setItem('stockflowToken', data.token)
      localStorage.setItem('stockflowUser', JSON.stringify(loggedInUser))

      setUser(loggedInUser)
      setPassword('')
    } catch (error) {
      setMessage(
        error.message === 'Failed to fetch'
          ? 'Cannot connect to the server. Check whether the backend is running.'
          : error.message
      )
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setMessage('')

    if (
      !registerData.businessName.trim() ||
      !registerData.fullName.trim() ||
      !registerData.username.trim() ||
      !registerData.email.trim() ||
      !registerData.password
    ) {
      setMessage('Please fill in all registration fields.')
      return
    }

    if (registerData.password.length < 8) {
      setMessage('Password must contain at least 8 characters.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(
        'http://localhost:8080/api/auth/register',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            businessName: registerData.businessName.trim(),
            fullName: registerData.fullName.trim(),
            username: registerData.username.trim(),
            email: registerData.email.trim(),
            password: registerData.password,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed.')
      }

      setMessage(
        'Business registered successfully! Please sign in with your new account.'
      )

      setUsernameOrEmail(data.username || registerData.username)
      setPassword('')
      setRegisterData({
        businessName: '',
        fullName: '',
        username: '',
        email: '',
        password: '',
      })
      setShowRegister(false)
    } catch (error) {
      setMessage(
        error.message === 'Failed to fetch'
          ? 'Cannot connect to the server. Check whether the backend is running.'
          : error.message
      )
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('stockflowToken')
    localStorage.removeItem('stockflowUser')

    setUser(null)
    setUsernameOrEmail('')
    setPassword('')
    setMessage('')
    setShowRegister(false)
  }

  if (user) {
    return <Dashboard user={user} onLogout={handleLogout} />
  }

  return (
    <div className="app">
      <h1>StockFlow</h1>
      <p>Smart Inventory Management</p>

      <div className="login-card">
        {showRegister ? (
          <>
            <h2>Create Your Business Account</h2>
            <p>Register as the business owner</p>

            <form onSubmit={handleRegister}>
              <label>Full Name</label>
              <input
                type="text"
                placeholder="Enter your full name"
                value={registerData.fullName}
                onChange={(e) =>
                  setRegisterData({
                    ...registerData,
                    fullName: e.target.value,
                  })
                }
                required
              />

              <label>Business Name</label>
              <input
                type="text"
                placeholder="Enter your business name"
                value={registerData.businessName}
                onChange={(e) =>
                  setRegisterData({
                    ...registerData,
                    businessName: e.target.value,
                  })
                }
                required
              />

              <label>Username</label>
              <input
                type="text"
                placeholder="Choose a username"
                value={registerData.username}
                onChange={(e) =>
                  setRegisterData({
                    ...registerData,
                    username: e.target.value,
                  })
                }
                minLength={3}
                maxLength={50}
                required
              />

              <label>Email</label>
              <input
                type="email"
                placeholder="Enter your email"
                value={registerData.email}
                onChange={(e) =>
                  setRegisterData({
                    ...registerData,
                    email: e.target.value,
                  })
                }
                required
              />

              <label>Password</label>
              <input
                type="password"
                placeholder="Create a password (minimum 8 characters)"
                value={registerData.password}
                onChange={(e) =>
                  setRegisterData({
                    ...registerData,
                    password: e.target.value,
                  })
                }
                minLength={8}
                required
              />

              <button type="submit" disabled={loading}>
                {loading ? 'Registering...' : 'Register Business'}
              </button>
            </form>

            <p className="register-text">
              Already have an account?{' '}
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault()
                  setShowRegister(false)
                  setMessage('')
                }}
              >
                Sign In
              </a>
            </p>
          </>
        ) : (
          <>
            <h2>Welcome Back!</h2>
            <p>Sign in to manage your inventory</p>

            <form onSubmit={handleLogin}>
              <label>Username or Email</label>
              <input
                type="text"
                placeholder="Enter your username or email"
                value={usernameOrEmail}
                onChange={(e) => setUsernameOrEmail(e.target.value)}
                required
              />

              <label>Password</label>
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button type="submit" disabled={loading}>
                {loading ? 'Signing In...' : 'Sign In'}
              </button>
            </form>

            <p className="register-text">
              New business?{' '}
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault()
                  setShowRegister(true)
                  setMessage('')
                }}
              >
                Register here
              </a>
            </p>
          </>
        )}

        {message && (
          <p role="status" className="register-text">
            {message}
          </p>
        )}
      </div>
    </div>
  )
}

export default App
