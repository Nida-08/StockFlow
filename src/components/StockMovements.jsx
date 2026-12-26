
import { useEffect, useState } from 'react'

const API = 'http://localhost:8080/api'

function StockMovements({ onBack }) {
  const [products, setProducts] = useState([])
  const [locations, setLocations] = useState([])
  const [movements, setMovements] = useState([])
  const [activeTab, setActiveTab] = useState('STOCK_IN')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [isDark, setIsDark] = useState(
    document.documentElement.dataset.theme === 'dark'
  )

  const [form, setForm] = useState({
    productId: '',
    quantity: '',
    storageLocationId: '',
    sourceStorageLocationId: '',
    destinationStorageLocationId: '',
    actualQuantity: '',
  })

  const token = localStorage.getItem('stockflowToken')

  const colors = {
    page: isDark ? '#111827' : '#f9fafb',
    card: isDark ? '#1f2937' : '#ffffff',
    text: isDark ? '#f9fafb' : '#111827',
    muted: isDark ? '#9ca3af' : '#6b7280',
    border: isDark ? '#374151' : '#e5e7eb',
    input: isDark ? '#374151' : '#ffffff',
    inputText: isDark ? '#ffffff' : '#111827',
    secondary: isDark ? '#374151' : '#f3f4f6',
    tableHeader: isDark ? '#374151' : '#f3f4f6',
  }

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.dataset.theme === 'dark')
    })

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    })

    loadData()

    return () => observer.disconnect()
  }, [])

  async function request(url, options = {}) {
    const response = await fetch(`${API}${url}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    })

    if (!response.ok) {
      const text = await response.text()
      throw new Error(text || `Request failed (${response.status})`)
    }

    if (response.status === 204) return null

    const text = await response.text()
    return text ? JSON.parse(text) : null
  }

  async function loadData() {
    setLoading(true)
    setError('')

    try {
      const [productData, locationData, movementData] =
        await Promise.all([
          request('/products'),
          request('/storage-locations'),
          request('/stock-movements'),
        ])

      setProducts(Array.isArray(productData) ? productData : [])
      setLocations(Array.isArray(locationData) ? locationData : [])
      setMovements(Array.isArray(movementData) ? movementData : [])
    } catch (err) {
      setError(err.message || 'Unable to load data.')
    } finally {
      setLoading(false)
    }
  }

  function updateForm(field, value) {
    setForm(previous => ({ ...previous, [field]: value }))
  }

  function resetForm() {
    setForm({
      productId: '',
      quantity: '',
      storageLocationId: '',
      sourceStorageLocationId: '',
      destinationStorageLocationId: '',
      actualQuantity: '',
    })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setMessage('')
    setError('')

    if (!form.productId) {
      setError('Please select a product.')
      return
    }

    let endpoint = '/stock-movements'
    let payload = { productId: Number(form.productId) }

    if (activeTab === 'STOCK_IN' || activeTab === 'STOCK_OUT') {
      if (!form.quantity || Number(form.quantity) <= 0) {
        setError('Enter a quantity greater than zero.')
        return
      }

      if (!form.storageLocationId) {
        setError('Please select a storage location.')
        return
      }

      payload = {
        ...payload,
        movementType: activeTab,
        quantity: Number(form.quantity),
        storageLocationId: Number(form.storageLocationId),
      }
    }

    if (activeTab === 'TRANSFER') {
      if (!form.quantity || Number(form.quantity) <= 0) {
        setError('Enter a transfer quantity greater than zero.')
        return
      }

      if (
        !form.sourceStorageLocationId ||
        !form.destinationStorageLocationId
      ) {
        setError('Select both source and destination locations.')
        return
      }

      if (
        form.sourceStorageLocationId ===
        form.destinationStorageLocationId
      ) {
        setError('Source and destination must be different.')
        return
      }

      endpoint = '/stock-movements/transfer'

      payload = {
        ...payload,
        quantity: Number(form.quantity),
        sourceStorageLocationId:
          Number(form.sourceStorageLocationId),
        destinationStorageLocationId:
          Number(form.destinationStorageLocationId),
      }
    }

    if (activeTab === 'ADJUSTMENT') {
      if (
        form.actualQuantity === '' ||
        Number(form.actualQuantity) < 0
      ) {
        setError('Enter a valid actual quantity.')
        return
      }

      if (!form.storageLocationId) {
        setError('Please select a storage location.')
        return
      }

      endpoint = '/stock-movements/adjust'

      payload = {
        ...payload,
        actualQuantity: Number(form.actualQuantity),
        storageLocationId: Number(form.storageLocationId),
      }
    }

    setSaving(true)

    try {
      await request(endpoint, {
        method: 'POST',
        body: JSON.stringify(payload),
      })

      setMessage(
        activeTab === 'TRANSFER'
          ? 'Stock transferred successfully!'
          : activeTab === 'ADJUSTMENT'
            ? 'Stock adjusted successfully!'
            : activeTab === 'STOCK_IN'
              ? 'Stock added successfully!'
              : 'Stock removed successfully!'
      )

      resetForm()
      await loadData()
    } catch (err) {
      setError(err.message || 'Unable to complete movement.')
    } finally {
      setSaving(false)
    }
  }

  const tabs = [
    { id: 'STOCK_IN', label: 'Stock In' },
    { id: 'STOCK_OUT', label: 'Stock Out' },
    { id: 'TRANSFER', label: 'Transfer' },
    { id: 'ADJUSTMENT', label: 'Adjustment' },
  ]

  const inputStyle = {
    width: '100%',
    padding: '11px',
    border: `1px solid ${colors.border}`,
    borderRadius: '7px',
    fontSize: '14px',
    background: colors.input,
    color: colors.inputText,
    outline: 'none',
  }

  const fieldStyle = {
    marginBottom: '18px',
  }

  const labelStyle = {
    display: 'block',
    fontSize: '13px',
    fontWeight: '600',
    marginBottom: '7px',
    color: colors.text,
  }

  const selectedProduct = products.find(
    product => String(product.id) === String(form.productId)
  )

  function movementLocation(movement) {
    if (movement.movementType === 'STOCK_TRANSFER') {
      return `${movement.sourceStorageLocation?.name || '—'} → ${movement.destinationStorageLocation?.name || '—'}`
    }

    return movement.storageLocation?.name || '—'
  }

  function movementColor(type) {
    if (type === 'STOCK_IN') return '#22c55e'
    if (type === 'STOCK_OUT') return '#ef4444'
    if (type === 'STOCK_TRANSFER') return '#3b82f6'
    return '#c084fc'
  }

  function locationOptions() {
    return locations.map(location => (
      <option key={location.id} value={location.id}>
        {location.name} {location.type ? `(${location.type})` : ''}
      </option>
    ))
  }

  const primaryButton = {
    padding: '11px 18px',
    border: 'none',
    borderRadius: '7px',
    cursor: 'pointer',
    fontWeight: '600',
    background: '#2563eb',
    color: '#ffffff',
  }

  const secondaryButton = {
    padding: '10px 16px',
    border: `1px solid ${colors.border}`,
    borderRadius: '7px',
    cursor: 'pointer',
    fontWeight: '600',
    background: colors.secondary,
    color: colors.text,
  }

  const cardStyle = {
    background: colors.card,
    color: colors.text,
    border: `1px solid ${colors.border}`,
    borderRadius: '12px',
    padding: '22px',
    marginBottom: '24px',
  }

  const cellStyle = {
    padding: '12px',
    borderBottom: `1px solid ${colors.border}`,
    textAlign: 'left',
    color: colors.text,
  }

  return (
    <div
      style={{
        padding: '24px',
        color: colors.text,
        background: colors.page,
        minHeight: '100%',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '24px',
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: '25px', color: colors.text }}>
            Stock Movements
          </h2>

          <p style={{ color: colors.muted, marginTop: '6px' }}>
            Manage stock in, stock out, transfers and adjustments.
          </p>
        </div>

        <button style={secondaryButton} onClick={onBack}>
          ← Back
        </button>
      </div>

      {error && (
        <div
          style={{
            padding: '12px',
            marginBottom: '16px',
            borderRadius: '8px',
            background: isDark ? '#451a1a' : '#fee2e2',
            color: isDark ? '#fecaca' : '#991b1b',
          }}
        >
          {error}
        </div>
      )}

      {message && (
        <div
          style={{
            padding: '12px',
            marginBottom: '16px',
            borderRadius: '8px',
            background: isDark ? '#123c2a' : '#dcfce7',
            color: isDark ? '#bbf7d0' : '#166534',
          }}
        >
          {message}
        </div>
      )}

      <div
        style={{
          display: 'flex',
          gap: '10px',
          flexWrap: 'wrap',
          marginBottom: '24px',
        }}
      >
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveTab(tab.id)
              resetForm()
              setError('')
              setMessage('')
            }}
            style={{
              padding: '11px 20px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '15px',
              fontWeight: '600',
              border: `1px solid ${
                activeTab === tab.id ? '#2563eb' : colors.border
              }`,
              background:
                activeTab === tab.id ? '#2563eb' : colors.card,
              color: activeTab === tab.id ? '#ffffff' : colors.text,
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div style={cardStyle}>
        <h3 style={{ marginTop: 0, color: colors.text }}>
          {tabs.find(tab => tab.id === activeTab)?.label}
        </h3>

        {loading && products.length === 0 ? (
          <p style={{ color: colors.muted }}>Loading data...</p>
        ) : (
          <form onSubmit={handleSubmit}>
            <div style={fieldStyle}>
              <label style={labelStyle}>Select Product</label>

              <select
                value={form.productId}
                onChange={e => updateForm('productId', e.target.value)}
                style={inputStyle}
                required
              >
                <option value="">Choose a product</option>

                {products.map(product => (
                  <option key={product.id} value={product.id}>
                    {product.name}
                  </option>
                ))}
              </select>
            </div>

            {selectedProduct && (
              <p style={{ color: colors.muted, fontSize: '13px' }}>
                Selected: {selectedProduct.name}
                {selectedProduct.quantity !== undefined
                  ? ` | Current stock: ${selectedProduct.quantity}`
                  : ''}
              </p>
            )}

            {(activeTab === 'STOCK_IN' ||
              activeTab === 'STOCK_OUT' ||
              activeTab === 'ADJUSTMENT') && (
              <div style={fieldStyle}>
                <label style={labelStyle}>Storage Location</label>

                <select
                  value={form.storageLocationId}
                  onChange={e =>
                    updateForm('storageLocationId', e.target.value)
                  }
                  style={inputStyle}
                  required
                >
                  <option value="">Choose a location</option>
                  {locationOptions()}
                </select>
              </div>
            )}

            {(activeTab === 'STOCK_IN' ||
              activeTab === 'STOCK_OUT') && (
              <div style={fieldStyle}>
                <label style={labelStyle}>
                  {activeTab === 'STOCK_IN'
                    ? 'Quantity to Add'
                    : 'Quantity to Remove'}
                </label>

                <input
                  type="number"
                  min="1"
                  value={form.quantity}
                  onChange={e => updateForm('quantity', e.target.value)}
                  style={inputStyle}
                  required
                />
              </div>
            )}

            {activeTab === 'TRANSFER' && (
              <>
                <div style={fieldStyle}>
                  <label style={labelStyle}>Source Location</label>

                  <select
                    value={form.sourceStorageLocationId}
                    onChange={e =>
                      updateForm('sourceStorageLocationId', e.target.value)
                    }
                    style={inputStyle}
                    required
                  >
                    <option value="">Choose source location</option>
                    {locationOptions()}
                  </select>
                </div>

                <div style={fieldStyle}>
                  <label style={labelStyle}>Destination Location</label>

                  <select
                    value={form.destinationStorageLocationId}
                    onChange={e =>
                      updateForm(
                        'destinationStorageLocationId',
                        e.target.value
                      )
                    }
                    style={inputStyle}
                    required
                  >
                    <option value="">Choose destination location</option>
                    {locationOptions()}
                  </select>
                </div>

                <div style={fieldStyle}>
                  <label style={labelStyle}>Transfer Quantity</label>

                  <input
                    type="number"
                    min="1"
                    value={form.quantity}
                    onChange={e => updateForm('quantity', e.target.value)}
                    style={inputStyle}
                    required
                  />
                </div>
              </>
            )}

            {activeTab === 'ADJUSTMENT' && (
              <div style={fieldStyle}>
                <label style={labelStyle}>
                  Actual Physical Quantity
                </label>

                <input
                  type="number"
                  min="0"
                  value={form.actualQuantity}
                  onChange={e =>
                    updateForm('actualQuantity', e.target.value)
                  }
                  style={inputStyle}
                  required
                />
              </div>
            )}

            <button
              type="submit"
              disabled={saving || loading}
              style={{
                ...primaryButton,
                opacity: saving || loading ? 0.6 : 1,
                cursor: saving || loading ? 'not-allowed' : 'pointer',
              }}
            >
              {saving ? 'Processing...' : 'Submit Movement'}
            </button>
          </form>
        )}
      </div>

      <div style={cardStyle}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <h3 style={{ color: colors.text }}>Movement History</h3>

          <button style={secondaryButton} onClick={loadData}>
            Refresh
          </button>
        </div>

        {loading ? (
          <p style={{ color: colors.muted }}>
            Loading movement history...
          </p>
        ) : movements.length === 0 ? (
          <p style={{ color: colors.muted }}>
            No stock movements recorded yet.
          </p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                minWidth: '650px',
                fontSize: '13px',
                background: colors.card,
              }}
            >
              <thead>
                <tr style={{ background: colors.tableHeader }}>
                  {[
                    'Product',
                    'Movement',
                    'Quantity',
                    'Location',
                    'Date',
                  ].map(heading => (
                    <th key={heading} style={cellStyle}>
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {movements.map(movement => (
                  <tr key={movement.id}>
                    <td style={cellStyle}>
                      {movement.product?.name ||
                        `Product #${movement.product?.id || '—'}`}
                    </td>

                    <td
                      style={{
                        ...cellStyle,
                        color: movementColor(movement.movementType),
                        fontWeight: '600',
                      }}
                    >
                      {movement.movementType?.replaceAll('_', ' ')}
                    </td>

                    <td style={cellStyle}>{movement.quantity}</td>

                    <td style={cellStyle}>
                      {movementLocation(movement)}
                    </td>

                    <td style={cellStyle}>
                      {movement.createdAt
                        ? new Date(movement.createdAt).toLocaleString()
                        : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default StockMovements
