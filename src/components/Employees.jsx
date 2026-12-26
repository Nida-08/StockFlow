
import { useEffect, useState } from 'react'

function Employees({ onBack }) {
  const API_URL = 'http://localhost:8080/api/employees'

  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [showCreateForm, setShowCreateForm] = useState(false)
  const [editingEmployee, setEditingEmployee] = useState(null)
  const [roleEmployee, setRoleEmployee] = useState(null)
  const [passwordEmployee, setPasswordEmployee] = useState(null)

  const [createForm, setCreateForm] = useState({
    fullName: '',
    username: '',
    email: '',
    password: '',
    role: 'EMPLOYEE',
  })

  const [editForm, setEditForm] = useState({
    fullName: '',
    email: '',
  })

  const [selectedRole, setSelectedRole] = useState('EMPLOYEE')
  const [newPassword, setNewPassword] = useState('')

  const token = localStorage.getItem('stockflowToken')

  const getHeaders = () => ({
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  })

  async function loadEmployees() {
    setLoading(true)
    setError('')

    try {
      const response = await fetch(API_URL, {
        headers: getHeaders(),
      })

      if (!response.ok) {
        throw new Error('Unable to load employees.')
      }

      const data = await response.json()
      setEmployees(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadEmployees()
  }, [])

  function handleCreateChange(event) {
    const { name, value } = event.target

    setCreateForm(previous => ({
      ...previous,
      [name]: value,
    }))
  }

  async function createEmployee(event) {
    event.preventDefault()
    setError('')
    setMessage('')

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(createForm),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message || data.error || 'Could not create account.'
        )
      }

      setMessage(data.message || 'Account created successfully.')

      setCreateForm({
        fullName: '',
        username: '',
        email: '',
        password: '',
        role: 'EMPLOYEE',
      })

      setShowCreateForm(false)
      await loadEmployees()
    } catch (err) {
      setError(err.message)
    }
  }

  function openEditForm(employee) {
    setEditingEmployee(employee)
    setEditForm({
      fullName: employee.fullName,
      email: employee.email,
    })
    setError('')
    setMessage('')
  }

  async function updateEmployee(event) {
    event.preventDefault()
    setError('')
    setMessage('')

    try {
      const response = await fetch(
        `${API_URL}/${editingEmployee.id}`,
        {
          method: 'PUT',
          headers: getHeaders(),
          body: JSON.stringify(editForm),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not update employee.')
      }

      setMessage('Employee details updated successfully.')
      setEditingEmployee(null)
      await loadEmployees()
    } catch (err) {
      setError(err.message)
    }
  }

  function openRoleForm(employee) {
    setRoleEmployee(employee)
    setSelectedRole(employee.role)
    setError('')
    setMessage('')
  }

  async function updateRole(event) {
    event.preventDefault()
    setError('')
    setMessage('')

    try {
      const response = await fetch(
        `${API_URL}/${roleEmployee.id}/role`,
        {
          method: 'PUT',
          headers: getHeaders(),
          body: JSON.stringify({ role: selectedRole }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not update role.')
      }

      setMessage('Employee role updated successfully.')
      setRoleEmployee(null)
      await loadEmployees()
    } catch (err) {
      setError(err.message)
    }
  }

  async function toggleStatus(employee) {
    const action = employee.enabled ? 'deactivate' : 'activate'

    if (!window.confirm(`Are you sure you want to ${action} this account?`)) {
      return
    }

    setError('')
    setMessage('')

    try {
      const response = await fetch(
        `${API_URL}/${employee.id}/status`,
        {
          method: 'PUT',
          headers: getHeaders(),
          body: JSON.stringify({
            enabled: !employee.enabled,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not update account status.')
      }

      setMessage(`Account ${action}d successfully.`)
      await loadEmployees()
    } catch (err) {
      setError(err.message)
    }
  }

  async function resetPassword(event) {
    event.preventDefault()
    setError('')
    setMessage('')

    if (newPassword.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }

    try {
      const response = await fetch(
        `${API_URL}/${passwordEmployee.id}/reset-password`,
        {
          method: 'PUT',
          headers: getHeaders(),
          body: JSON.stringify({ newPassword }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not reset password.')
      }

      setMessage('Password reset successfully.')
      setPasswordEmployee(null)
      setNewPassword('')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="employees-page">
      <header className="page-header">
        <div>
          <h1>Employee Management</h1>
          <p>Manage your business managers and employees.</p>
        </div>

        <button onClick={onBack}>Back to Dashboard</button>
      </header>

      {error && <p role="alert" className="error-message">{error}</p>}
      {message && <p role="status" className="success-message">{message}</p>}

      <div className="employee-toolbar">
        <h2>Employees ({employees.length})</h2>

        <button
          onClick={() => {
            setShowCreateForm(!showCreateForm)
            setEditingEmployee(null)
            setRoleEmployee(null)
            setPasswordEmployee(null)
            setError('')
            setMessage('')
          }}
        >
          {showCreateForm ? 'Close Form' : 'Add Employee'}
        </button>
      </div>

      {showCreateForm && (
        <form className="employee-form" onSubmit={createEmployee}>
          <h3>Create Staff Account</h3>

          <label>
            Full Name
            <input
              name="fullName"
              value={createForm.fullName}
              onChange={handleCreateChange}
              required
              maxLength={100}
            />
          </label>

          <label>
            Username
            <input
              name="username"
              value={createForm.username}
              onChange={handleCreateChange}
              required
              minLength={3}
              maxLength={50}
            />
          </label>

          <label>
            Email
            <input
              type="email"
              name="email"
              value={createForm.email}
              onChange={handleCreateChange}
              required
            />
          </label>

          <label>
            Password
            <input
              type="password"
              name="password"
              value={createForm.password}
              onChange={handleCreateChange}
              required
              minLength={8}
            />
          </label>

          <label>
            Role
            <select
              name="role"
              value={createForm.role}
              onChange={handleCreateChange}
            >
              <option value="EMPLOYEE">Employee</option>
              <option value="MANAGER">Manager</option>
            </select>
          </label>

          <button type="submit">Create Account</button>
        </form>
      )}

      {editingEmployee && (
        <form className="employee-form" onSubmit={updateEmployee}>
          <h3>Edit Employee</h3>

          <label>
            Full Name
            <input
              value={editForm.fullName}
              onChange={event =>
                setEditForm({
                  ...editForm,
                  fullName: event.target.value,
                })
              }
              required
            />
          </label>

          <label>
            Email
            <input
              type="email"
              value={editForm.email}
              onChange={event =>
                setEditForm({
                  ...editForm,
                  email: event.target.value,
                })
              }
              required
            />
          </label>

          <button type="submit">Save Changes</button>
          <button type="button" onClick={() => setEditingEmployee(null)}>
            Cancel
          </button>
        </form>
      )}

      {roleEmployee && (
        <form className="employee-form" onSubmit={updateRole}>
          <h3>Change Role: {roleEmployee.fullName}</h3>

          <label>
            Select Role
            <select
              value={selectedRole}
              onChange={event => setSelectedRole(event.target.value)}
            >
              <option value="EMPLOYEE">Employee</option>
              <option value="MANAGER">Manager</option>
            </select>
          </label>

          <button type="submit">Update Role</button>
          <button type="button" onClick={() => setRoleEmployee(null)}>
            Cancel
          </button>
        </form>
      )}

      {passwordEmployee && (
        <form className="employee-form" onSubmit={resetPassword}>
          <h3>Reset Password: {passwordEmployee.fullName}</h3>

          <label>
            New Password
            <input
              type="password"
              value={newPassword}
              onChange={event => setNewPassword(event.target.value)}
              required
              minLength={8}
            />
          </label>

          <button type="submit">Reset Password</button>
          <button
            type="button"
            onClick={() => {
              setPasswordEmployee(null)
              setNewPassword('')
            }}
          >
            Cancel
          </button>
        </form>
      )}

      {loading ? (
        <p>Loading employees...</p>
      ) : employees.length === 0 ? (
        <p>No staff accounts found.</p>
      ) : (
        <div className="employee-table-wrapper">
          <table className="employee-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Username</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {employees.map(employee => (
                <tr key={employee.id}>
                  <td>{employee.fullName}</td>
                  <td>{employee.username}</td>
                  <td>{employee.email}</td>
                  <td>{employee.role}</td>
                  <td>
                    {employee.enabled ? 'Active' : 'Inactive'}
                  </td>
                  <td>
                    <div className="employee-actions">
                      <button onClick={() => openEditForm(employee)}>
                        Edit
                      </button>

                      <button onClick={() => openRoleForm(employee)}>
                        Change Role
                      </button>

                      <button onClick={() => toggleStatus(employee)}>
                        {employee.enabled ? 'Deactivate' : 'Activate'}
                      </button>

                      <button
                        onClick={() => {
                          setPasswordEmployee(employee)
                          setNewPassword('')
                          setError('')
                          setMessage('')
                        }}
                      >
                        Reset Password
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

export default Employees
