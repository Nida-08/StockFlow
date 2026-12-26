
import { useEffect, useState } from 'react'

const API = 'http://localhost:8080/api'

function Categories({ onBack }) {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState(null)

  const [isDark, setIsDark] = useState(
    document.documentElement.dataset.theme === 'dark'
  )

  const [formData, setFormData] = useState({
    name: '',
    parentCategory: ''
  })

  const token = localStorage.getItem('stockflowToken')

  const headers = {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json'
  }

  // Detect theme changes made in Settings
  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.dataset.theme === 'dark')
    })

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    })

    return () => observer.disconnect()
  }, [])

  // Load categories from backend
  const fetchCategories = async () => {
    try {
      const response = await fetch(`${API}/categories`, { headers })

      if (!response.ok) {
        throw new Error('Unable to load categories.')
      }

      const data = await response.json()
      setCategories(data)
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCategories()
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData({
      ...formData,
      [name]: value
    })
  }

  const openAddForm = () => {
    setEditingId(null)
    setFormData({
      name: '',
      parentCategory: ''
    })
    setShowForm(true)
    setError('')
    setMessage('')
  }

  const handleEdit = (category) => {
    setEditingId(category.id)

    setFormData({
      name: category.name,
      parentCategory: category.parentCategoryId
        ? String(category.parentCategoryId)
        : ''
    })

    setShowForm(true)
    setError('')
    setMessage('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    setSaving(true)
    setError('')
    setMessage('')

    try {
      const categoryData = {
        name: formData.name.trim(),
        parentCategory: formData.parentCategory
          ? { id: Number(formData.parentCategory) }
          : null
      }

      const url = editingId
        ? `${API}/categories/${editingId}`
        : `${API}/categories`

      const response = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers,
        body: JSON.stringify(categoryData)
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(errorText || 'Unable to save category.')
      }

      setMessage(
        editingId
          ? 'Category updated successfully!'
          : 'Category added successfully!'
      )

      setFormData({
        name: '',
        parentCategory: ''
      })

      setEditingId(null)
      setShowForm(false)

      await fetchCategories()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this category?'
    )

    if (!confirmed) return

    try {
      const response = await fetch(`${API}/categories/${id}`, {
        method: 'DELETE',
        headers
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(errorText || 'Unable to delete category.')
      }

      setMessage('Category deleted successfully!')
      await fetchCategories()
    } catch (err) {
      setError(err.message)
    }
  }

  const filteredCategories = categories.filter(category =>
    category.name.toLowerCase().includes(search.toLowerCase())
  )

  const getParentName = (parentId) => {
    if (!parentId) return 'Main Category'

    const parent = categories.find(category => category.id === parentId)

    return parent ? parent.name : 'Unknown'
  }

  return (
    <section className={`categories-page ${isDark ? 'dark-theme' : 'light-theme'}`}>

      <button onClick={onBack}>
        ← Back to Dashboard
      </button>

      <header>
        <h1>Category Management</h1>
        <p>Organize your inventory using categories and subcategories.</p>
      </header>

      {error && <p className="categories-error" role="alert">{error}</p>}
      {message && <p className="categories-success">{message}</p>}

      <div className="categories-actions">

        <input
          type="text"
          placeholder="Search categories..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <button onClick={openAddForm}>
          + Add Category
        </button>

      </div>

      {showForm && (
        <form className="categories-form" onSubmit={handleSubmit}>

          <h2>
            {editingId ? 'Edit Category' : 'Add New Category'}
          </h2>

          <label>Category Name</label>

          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            maxLength={100}
            placeholder="Enter category name"
            required
          />

          <label>Parent Category</label>

          <select
            name="parentCategory"
            value={formData.parentCategory}
            onChange={handleChange}
          >
            <option value="">None (Main Category)</option>

            {categories
              .filter(category => category.id !== editingId)
              .map(category => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
          </select>

          <button type="submit" disabled={saving}>
            {saving
              ? 'Saving...'
              : editingId
                ? 'Update Category'
                : 'Save Category'}
          </button>

          <button
            type="button"
            onClick={() => {
              setShowForm(false)
              setEditingId(null)
            }}
          >
            Cancel
          </button>

        </form>
      )}

      <h2>All Categories ({filteredCategories.length})</h2>

      {loading ? (
        <p>Loading categories...</p>
      ) : filteredCategories.length === 0 ? (
        <p>No categories found.</p>
      ) : (

        <div className="categories-table-wrapper">

          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Category Name</th>
                <th>Parent Category</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredCategories.map(category => (
                <tr key={category.id}>
                  <td>{category.id}</td>
                  <td>{category.name}</td>
                  <td>{getParentName(category.parentCategoryId)}</td>

                  <td>
                    <button onClick={() => handleEdit(category)}>
                      Edit
                    </button>

                    <button onClick={() => handleDelete(category.id)}>
                      Delete
                    </button>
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

export default Categories
