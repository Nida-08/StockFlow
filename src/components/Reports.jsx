
import { useEffect, useState } from 'react'

function Reports({ onBack }) {
  const [activeReport, setActiveReport] = useState('Inventory')

  const [products, setProducts] = useState([])
  const [lowStock, setLowStock] = useState([])
  const [outOfStock, setOutOfStock] = useState([])
  const [movements, setMovements] = useState([])
  const [locations, setLocations] = useState([])
  const [locationInventory, setLocationInventory] = useState([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  const [isDark, setIsDark] = useState(
    document.documentElement.dataset.theme === 'dark'
  )

  // Detect theme changes
  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.dataset.theme === 'dark')
    })

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    })

    return () => observer.disconnect()
  }, [])

  // Fetch report data
  useEffect(() => {
    async function fetchReportsData() {
      const token = localStorage.getItem('stockflowToken')

      const headers = {
        Authorization: `Bearer ${token}`,
      }

      try {
        const endpoints = [
          '/api/products',
          '/api/products/low-stock',
          '/api/products/out-of-stock',
          '/api/stock-movements',
          '/api/storage-locations',
        ]

        const responses = await Promise.all(
          endpoints.map(endpoint =>
            fetch(`http://localhost:8080${endpoint}`, { headers })
          )
        )

        if (responses.some(response => !response.ok)) {
          throw new Error('Unable to load report data.')
        }

        const data = await Promise.all(
          responses.map(response => response.json())
        )

        setProducts(data[0])
        setLowStock(data[1])
        setOutOfStock(data[2])
        setMovements(data[3])
        setLocations(data[4])

        const inventoryResponses = await Promise.all(
          data[4].map(location =>
            fetch(
              `http://localhost:8080/api/storage-locations/${location.id}/inventory`,
              { headers }
            )
          )
        )

        if (inventoryResponses.some(response => !response.ok)) {
          throw new Error('Unable to load location-wise inventory.')
        }

        const inventoryData = await Promise.all(
          inventoryResponses.map(response => response.json())
        )

        setLocationInventory(inventoryData.flat())
      } catch (err) {
        setError(err.message || 'Something went wrong.')
      } finally {
        setLoading(false)
      }
    }

    fetchReportsData()
  }, [])

  const filteredMovements = movements.filter(movement => {
    const date = movement.createdAt?.substring(0, 10)

    if (!date) return false
    if (startDate && date < startDate) return false
    if (endDate && date > endDate) return false

    return true
  })

  function exportCSV(filename, rows) {
    if (!rows.length) {
      alert('No data available to export.')
      return
    }

    const headers = Object.keys(rows[0])

    const csv = [
      headers.join(','),
      ...rows.map(row =>
        headers.map(header => {
          const value = String(row[header] ?? '')
          return `"${value.replace(/"/g, '""')}"`
        }).join(',')
      ),
    ].join('\n')

    const blob = new Blob([csv], {
      type: 'text/csv;charset=utf-8;',
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = filename
    link.click()

    URL.revokeObjectURL(url)
  }

  const inventoryRows = products.map(product => ({
    Product: product.name,
    Category: product.category?.name || 'Unassigned',
    Total_Quantity: product.quantity,
    Price: product.price,
    Low_Stock_Threshold: product.lowStockThreshold,
    Stock_Status: product.quantity === 0
      ? 'OUT_OF_STOCK'
      : product.quantity <= product.lowStockThreshold
        ? 'LOW_STOCK'
        : 'IN_STOCK',
  }))

  const lowStockRows = lowStock.map(product => ({
    Product: product.name,
    Quantity: product.quantity,
    Low_Stock_Threshold: product.lowStockThreshold,
  }))

  const outOfStockRows = outOfStock.map(product => ({
    Product: product.name,
    Quantity: product.quantity,
    Low_Stock_Threshold: product.lowStockThreshold,
  }))

  const movementRows = filteredMovements.map(movement => ({
    Product: movement.product?.name || 'Unknown',
    Movement_Type: movement.movementType,
    Quantity: movement.quantity,
    Storage_Location: movement.storageLocation?.name || '',
    Source_Location: movement.sourceStorageLocation?.name || '',
    Destination_Location: movement.destinationStorageLocation?.name || '',
    Date: movement.createdAt || '',
  }))

  const locationInventoryRows = locationInventory.map(item => ({
    Product: item.productName,
    Location: item.locationName,
    Quantity: item.quantity,
  }))

  const tabs = [
    'Inventory',
    'Low Stock',
    'Out of Stock',
    'Stock Movements',
    'Location-wise Inventory',
  ]

  function renderTable(rows) {
    if (!rows.length) {
      return <p className="report-empty">No records found.</p>
    }

    const headers = Object.keys(rows[0])

    return (
      <div className="report-table-wrapper">
        <table className="report-table">
          <thead>
            <tr>
              {headers.map(header => (
                <th key={header}>
                  {header.replaceAll('_', ' ')}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {rows.map((row, index) => (
              <tr key={index}>
                {headers.map(header => (
                  <td key={header}>{row[header] ?? ''}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  if (loading) {
    return (
      <section className={`reports-page ${isDark ? 'dark-theme' : 'light-theme'}`}>
        <p>Loading reports...</p>
      </section>
    )
  }

  return (
    <section className={`reports-page ${isDark ? 'dark-theme' : 'light-theme'}`}>

      <header className="reports-header">
        <div>
          <h1>Reports</h1>
          <p>View and export your inventory reports.</p>
        </div>

        <button onClick={onBack}>
          Back to Dashboard
        </button>
      </header>

      {error && <p className="reports-error" role="alert">{error}</p>}

      <div className="report-tabs">
        {tabs.map(tab => (
          <button
            key={tab}
            className={activeReport === tab ? 'active' : ''}
            onClick={() => setActiveReport(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="report-content">

        {activeReport === 'Inventory' && (
          <>
            <h2>Inventory Report</h2>
            <p>Total Products: {products.length}</p>
            {renderTable(inventoryRows)}

            <button onClick={() =>
              exportCSV('inventory-report.csv', inventoryRows)
            }>
              Export Inventory CSV
            </button>
          </>
        )}

        {activeReport === 'Low Stock' && (
          <>
            <h2>Low Stock Report</h2>
            <p>Products at or below their stock threshold.</p>
            {renderTable(lowStockRows)}

            <button onClick={() =>
              exportCSV('low-stock-report.csv', lowStockRows)
            }>
              Export Low Stock CSV
            </button>
          </>
        )}

        {activeReport === 'Out of Stock' && (
          <>
            <h2>Out of Stock Report</h2>
            {renderTable(outOfStockRows)}

            <button onClick={() =>
              exportCSV('out-of-stock-report.csv', outOfStockRows)
            }>
              Export Out of Stock CSV
            </button>
          </>
        )}

        {activeReport === 'Stock Movements' && (
          <>
            <h2>Stock Movement Report</h2>

            <div className="report-filters">
              <label>
                Start Date
                <input
                  type="date"
                  value={startDate}
                  onChange={event => setStartDate(event.target.value)}
                />
              </label>

              <label>
                End Date
                <input
                  type="date"
                  value={endDate}
                  onChange={event => setEndDate(event.target.value)}
                />
              </label>
            </div>

            {renderTable(movementRows)}

            <button onClick={() =>
              exportCSV('stock-movement-report.csv', movementRows)
            }>
              Export Movement CSV
            </button>
          </>
        )}

        {activeReport === 'Location-wise Inventory' && (
          <>
            <h2>Location-wise Inventory Report</h2>
            <p>Total Storage Locations: {locations.length}</p>
            {renderTable(locationInventoryRows)}

            <button onClick={() =>
              exportCSV(
                'location-wise-inventory-report.csv',
                locationInventoryRows
              )
            }>
              Export Location Inventory CSV
            </button>
          </>
        )}

      </div>
    </section>
  )
}

export default Reports
