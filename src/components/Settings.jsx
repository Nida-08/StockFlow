
import { useEffect, useState } from 'react'

const API = 'http://localhost:8080/api/settings'

function Settings({ user, onBack }) {
  const token = localStorage.getItem('stockflowToken')

  const [fullName, setFullName] = useState(user?.fullName || '')
  const [email, setEmail] = useState(user?.email || '')
  const [username, setUsername] = useState(user?.username || '')
  const [role, setRole] = useState(user?.role || '')
  const [businessName, setBusinessName] = useState(user?.businessName || '')

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmNewPassword, setConfirmNewPassword] = useState('')

  const [theme, setTheme] = useState(
    localStorage.getItem('stockflowTheme') || 'light'
  )

  const [accountMessage, setAccountMessage] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')
  const [businessMessage, setBusinessMessage] = useState('')

  const [loading, setLoading] = useState(true)
  const [savingAccount, setSavingAccount] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)
  const [savingBusiness, setSavingBusiness] = useState(false)

  const isOwner = role?.toUpperCase() === 'OWNER'

  async function loadAccount() {
    try {
      const response = await fetch(`${API}/account`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      if (!response.ok) {
        throw new Error(await response.text())
      }

      const data = await response.json()

      setFullName(data.fullName || '')
      setEmail(data.email || '')
      setUsername(data.username || '')
      setRole(data.role || '')
      setBusinessName(data.businessName || '')
    } catch (error) {
      setAccountMessage(error.message || 'Unable to load account details.')
    } finally {
      setLoading(false)
    }
  }

  // Load saved theme whenever Settings opens
  useEffect(() => {
    const savedTheme = localStorage.getItem('stockflowTheme') || 'light'

    setTheme(savedTheme)
    document.documentElement.dataset.theme = savedTheme

    loadAccount()
  }, [])

  async function saveAccount() {
    setSavingAccount(true)
    setAccountMessage('')

    try {
      const response = await fetch(`${API}/account`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ fullName, email })
      })

      if (!response.ok) {
        throw new Error(await response.text())
      }

      const data = await response.json()

      setFullName(data.fullName)
      setEmail(data.email)
      setAccountMessage('Account details updated successfully!')
    } catch (error) {
      setAccountMessage(error.message || 'Unable to update account.')
    } finally {
      setSavingAccount(false)
    }
  }

  async function changePassword() {
    setPasswordMessage('')

    if (newPassword !== confirmNewPassword) {
      setPasswordMessage('New passwords do not match.')
      return
    }

    if (newPassword.length < 8) {
      setPasswordMessage('Password must contain at least 8 characters.')
      return
    }

    setSavingPassword(true)

    try {
      const response = await fetch(`${API}/password`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmNewPassword
        })
      })

      const result = await response.text()

      if (!response.ok) {
        throw new Error(result)
      }

      setCurrentPassword('')
      setNewPassword('')
      setConfirmNewPassword('')
      setPasswordMessage('Password changed successfully!')
    } catch (error) {
      setPasswordMessage(error.message || 'Unable to change password.')
    } finally {
      setSavingPassword(false)
    }
  }

  async function saveBusiness() {
    setSavingBusiness(true)
    setBusinessMessage('')

    try {
      const response = await fetch(`${API}/business`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ businessName })
      })

      const result = await response.text()

      if (!response.ok) {
        throw new Error(result)
      }

      setBusinessMessage('Business profile updated successfully!')
    } catch (error) {
      setBusinessMessage(error.message || 'Unable to update business.')
    } finally {
      setSavingBusiness(false)
    }
  }

  function saveTheme(value) {
    setTheme(value)
    localStorage.setItem('stockflowTheme', value)
    document.documentElement.dataset.theme = value
  }

  if (loading) {
    return (
      <section className="settings-page">
        <h1>Settings</h1>
        <p>Loading account information...</p>
      </section>
    )
  }

  return (
    <section className="settings-page">
      <h1>Settings</h1>
      <p>Manage your StockFlow account and preferences.</p>

      <div className="settings-card">
        <h2>Account Information</h2>

        <label>Full Name</label>
        <input
          value={fullName}
          onChange={e => setFullName(e.target.value)}
        />

        <label>Email Address</label>
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
        />

        <label>Username</label>
        <input value={username} disabled />

        <label>Role</label>
        <input value={role} disabled />

        <label>Business</label>
        <input value={businessName} disabled />

        <button onClick={saveAccount} disabled={savingAccount}>
          {savingAccount ? 'Saving...' : 'Save Account Details'}
        </button>

        {accountMessage && <p>{accountMessage}</p>}
      </div>

      <div className="settings-card">
        <h2>Change Password</h2>

        <label>Current Password</label>
        <input
          type="password"
          value={currentPassword}
          onChange={e => setCurrentPassword(e.target.value)}
        />

        <label>New Password</label>
        <input
          type="password"
          value={newPassword}
          onChange={e => setNewPassword(e.target.value)}
        />

        <label>Confirm New Password</label>
        <input
          type="password"
          value={confirmNewPassword}
          onChange={e => setConfirmNewPassword(e.target.value)}
        />

        <button onClick={changePassword} disabled={savingPassword}>
          {savingPassword ? 'Updating...' : 'Change Password'}
        </button>

        {passwordMessage && <p>{passwordMessage}</p>}
      </div>

      {isOwner && (
        <div className="settings-card">
          <h2>Business Profile</h2>

          <label>Business Name</label>
          <input
            value={businessName}
            onChange={e => setBusinessName(e.target.value)}
          />

          <button onClick={saveBusiness} disabled={savingBusiness}>
            {savingBusiness ? 'Saving...' : 'Save Business Profile'}
          </button>

          {businessMessage && <p>{businessMessage}</p>}
        </div>
      )}

      <div className="settings-card">
        <h2>Application Preferences</h2>

        <label>Appearance</label>
        <select
          value={theme}
          onChange={e => saveTheme(e.target.value)}
        >
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>

        <p>Your appearance preference is saved on this device.</p>
      </div>

      <button onClick={onBack}>Back to Dashboard</button>
    </section>
  )
}

export default Settings
