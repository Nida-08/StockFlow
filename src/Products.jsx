
import { useEffect, useState } from 'react'

const API = 'http://localhost:8080/api'

function Products({ onBack }) {
  const [products, setProducts] = useState([])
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

  const emptyForm = {
    name: '',
    description: '',
    price: '',
    quantity: '',
    lowStockThreshold: 5,
    category: ''
  }

  const [formData, setFormData] = useState(emptyForm)

  const token = localStorage.getItem('stockflowToken')

  const headers = {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json'
  }

  useEffect(() => {
    const updateTheme = () => {
      setIsDark(document.documentElement.dataset.theme === 'dark')
    }

    const observer = new MutationObserver(updateTheme)

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    })

    fetchProducts()
    fetchCategories()

    return () => observer.disconnect()
  }, [])

  const fetchProducts = async () => {
    try {
      const response = await fetch(`${API}/products`, { headers })

      if (!response.ok) {
        throw new Error('Unable to load products.')
      }

      const data = await response.json()
      setProducts(data)
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const fetchCategories = async () => {
    try {
      const response = await fetch(`${API}/categories`, { headers })

      if (!response.ok) {
        throw new Error('Unable to load categories.')
      }

      const data = await response.json()
      setCategories(data)
    } catch (err) {
      setError(err.message)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData({
      ...formData,
      [name]: value
    })
  }

  const openAddForm = () => {
    setEditingId(null)
    setFormData(emptyForm)
    setShowForm(true)
    setError('')
    setMessage('')
  }

  const handleEdit = (product) => {
    setEditingId(product.id)

    setFormData({
      name: product.name || '',
      description: product.description || '',
      price: product.price ?? '',
      quantity: product.quantity ?? '',
      lowStockThreshold: product.lowStockThreshold ?? 5,
      category: product.category?.id
        ? String(product.category.id)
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
      const productData = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        price: Number(formData.price),
        quantity: Number(formData.quantity),
        lowStockThreshold: Number(formData.lowStockThreshold),
        category: formData.category
          ? { id: Number(formData.category) }
          : null
      }

      const url = editingId
        ? `${API}/products/${editingId}`
        : `${API}/products`

      const response = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers,
        body: JSON.stringify(productData)
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(errorText || 'Unable to save product.')
      }

      setMessage(
        editingId
          ? 'Product updated successfully!'
          : 'Product added successfully!'
      )

      setFormData(emptyForm)
      setEditingId(null)
      setShowForm(false)

      await fetchProducts()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this product?'
    )

    if (!confirmed) return

    try {
      const response = await fetch(`${API}/products/${id}`, {
        method: 'DELETE',
        headers
      })

      if (!response.ok) {
        throw new Error('Unable to delete product.')
      }

      setMessage('Product deleted successfully!')
      await fetchProducts()
    } catch (err) {
      setError(err.message)
    }
  }

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(search.toLowerCase())
  )

  const getStatus = (product) => {
    if (Number(product.quantity) === 0) return 'OUT_OF_STOCK'

    if (
      Number(product.quantity) <=
      Number(product.lowStockThreshold ?? 5)
    ) {
      return 'LOW_STOCK'
    }

    return 'IN_STOCK'
  }

  const getStatusClass = (status) => {
    if (status === 'IN_STOCK') return 'stock-badge in-stock'
    if (status === 'LOW_STOCK') return 'stock-badge low-stock'
    return 'stock-badge out-of-stock'
  }

  return (
    <section className={`products-page ${isDark ? 'dark-theme' : 'light-theme'}`}>

      <button onClick={onBack}>
        ← Back to Dashboard
      </button>

      <header>
        <h1>Products Management</h1>
        <p>Manage your business inventory here.</p>
      </header>

      {error && <p className="products-error" role="alert">{error}</p>}
      {message && <p className="products-success">{message}</p>}

      <div className="products-actions">
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <button onClick={openAddForm}>
          + Add Product
        </button>
      </div>

      {showForm && (
        <form className="products-form" onSubmit={handleSubmit}>
          <h2>{editingId ? 'Edit Product' : 'Add New Product'}</h2>

          <label>Product Name</label>
          <input
            name="name"
            value={formData.name}
            onChange={handleChange}
            maxLength={100}
            required
          />

          <label>Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            maxLength={255}
          />

          <label>Price (₹)</label>
          <input
            type="number"
            name="price"
            value={formData.price}
            onChange={handleChange}
            min="0.01"
            step="0.01"
            required
          />

          <label>Quantity</label>
          <input
            type="number"
            name="quantity"
            value={formData.quantity}
            onChange={handleChange}
            min="0"
            step="1"
            required
          />

          <label>Low Stock Threshold</label>
          <input
            type="number"
            name="lowStockThreshold"
            value={formData.lowStockThreshold}
            onChange={handleChange}
            min="0"
            step="1"
            required
          />

          <label>Category</label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
          >
            <option value="">No Category</option>

            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <button type="submit" disabled={saving}>
            {saving
              ? 'Saving...'
              : editingId
                ? 'Update Product'
                : 'Save Product'}
          </button>

          <button
            type="button"
            onClick={() => {
              setShowForm(false)
              setEditingId(null)
              setFormData(emptyForm)
            }}
          >
            Cancel
          </button>
        </form>
      )}

      <h2>All Products ({filteredProducts.length})</h2>

      {loading ? (
        <p>Loading products...</p>
      ) : filteredProducts.length === 0 ? (
        <p>No products found.</p>
      ) : (
        <div className="products-table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Price</th>
                <th>Quantity</th>
                <th>Stock Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredProducts.map((product) => {
                const status = getStatus(product)

                return (
                  <tr key={product.id}>
                    <td>{product.id}</td>
                    <td>{product.name}</td>
                    <td>₹{product.price}</td>
                    <td>{product.quantity}</td>

                    <td>
                      <span className={getStatusClass(status)}>
                        {status.replaceAll('_', ' ')}
                      </span>
                    </td>

                    <td>
                      <button onClick={() => handleEdit(product)}>
                        Edit
                      </button>

                      <button onClick={() => handleDelete(product.id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

export default Products
