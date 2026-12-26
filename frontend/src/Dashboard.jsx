
import { useEffect, useState } from 'react'
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts'

import Products from './Products'
import Categories from './Categories'
import StorageLocations from './components/StorageLocations'
import StockMovements from './components/StockMovements'
import Employees from './components/Employees'
import Reports from './components/Reports'
import Settings from './components/Settings'

function Dashboard({ user, onLogout }) {
  const [activePage, setActivePage] = useState('Dashboard')

  const [stats, setStats] = useState({
    totalProducts: '—',
    totalStock: '—',
    lowStock: '—',
    outOfStock: '—',
    storageLocations: '—',
  })

  const [healthData, setHealthData] = useState([])
  const [categoryData, setCategoryData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const healthColors = ['#16a34a', '#f59e0b', '#dc2626']

  useEffect(() => {
    const fetchDashboardData = async () => {
      const token = localStorage.getItem('stockflowToken')

      try {
        const headers = {
          Authorization: `Bearer ${token}`,
        }

        const responses = await Promise.all([
          fetch('http://localhost:8080/api/products', { headers }),
          fetch('http://localhost:8080/api/products/low-stock', { headers }),
          fetch('http://localhost:8080/api/products/out-of-stock', { headers }),
          fetch('http://localhost:8080/api/storage-locations', { headers }),
        ])

        if (responses.some(response => !response.ok)) {
          throw new Error('Unable to load dashboard information.')
        }

        const [products, lowStock, outOfStock, locations] =
          await Promise.all(
            responses.map(response => response.json())
          )

        const totalStock = products.reduce(
          (total, product) => total + Number(product.quantity || 0),
          0
        )

        const outOfStockIds = new Set(
          outOfStock.map(product => product.id)
        )

        const lowStockIds = new Set(
          lowStock
            .filter(product => !outOfStockIds.has(product.id))
            .map(product => product.id)
        )

        const healthyCount =
          products.length - outOfStockIds.size - lowStockIds.size

        setStats({
          totalProducts: products.length,
          totalStock,
          lowStock: lowStock.length,
          outOfStock: outOfStock.length,
          storageLocations: locations.length,
        })

        setHealthData([
          { name: 'Healthy Stock', value: healthyCount },
          { name: 'Low Stock', value: lowStockIds.size },
          { name: 'Out of Stock', value: outOfStockIds.size },
        ])

        const categoryTotals = {}

        products.forEach(product => {
          const categoryName = product.category?.name || 'Uncategorized'

          categoryTotals[categoryName] =
            (categoryTotals[categoryName] || 0) +
            Number(product.quantity || 0)
        })

        setCategoryData(
          Object.entries(categoryTotals).map(([name, quantity]) => ({
            name,
            quantity,
          }))
        )

        setError('')
      } catch (err) {
        setError(err.message || 'Could not load dashboard data.')
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  const navItems = [
    'Dashboard',
    'Products',
    'Categories',
    'Stock Movements',
    'Storage Locations',
    'Reports',
    'Settings',
  ]

  function renderPage() {
    if (activePage === 'Dashboard') {
      return (
        <>
          <header className="dashboard-header">
            <div>
              <h1>Dashboard</h1>
              <p>Welcome to your inventory workspace.</p>
            </div>

            <div className="user-info">
              <strong>{user.fullName}</strong>
              <span>{user.role}</span>
            </div>
          </header>

          <section className="welcome-section">
            <h2>Welcome, {user.fullName}!</h2>
            <p>Business: {user.businessName}</p>
            <p>Manage your inventory from one place.</p>
          </section>

          <section className="summary-section">
            <h2>Inventory Overview</h2>

            {error && <p role="alert">{error}</p>}

            <div className="summary-grid">
              <div className="summary-card">
                <h3>Total Products</h3>
                <p>{loading ? 'Loading...' : stats.totalProducts}</p>
              </div>

              <div className="summary-card">
                <h3>Total Stock Quantity</h3>
                <p>{loading ? 'Loading...' : stats.totalStock}</p>
              </div>

              <div className="summary-card">
                <h3>Low Stock</h3>
                <p>{loading ? 'Loading...' : stats.lowStock}</p>
              </div>

              <div className="summary-card">
                <h3>Out of Stock</h3>
                <p>{loading ? 'Loading...' : stats.outOfStock}</p>
              </div>

              <div className="summary-card">
                <h3>Storage Locations</h3>
                <p>{loading ? 'Loading...' : stats.storageLocations}</p>
              </div>
            </div>
          </section>

          <section className="dashboard-charts">
            <div className="chart-card">
              <h2>Inventory Health</h2>
              <p>Product availability overview</p>

              {loading ? (
                <p>Loading chart...</p>
              ) : healthData.every(item => item.value === 0) ? (
                <p>No inventory data available.</p>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={healthData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={95}
                      label
                    >
                      {healthData.map((entry, index) => (
                        <Cell
                          key={entry.name}
                          fill={healthColors[index]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="chart-card">
              <h2>Category-wise Stock</h2>
              <p>Total stock quantity in each category</p>

              {loading ? (
                <p>Loading chart...</p>
              ) : categoryData.length === 0 ? (
                <p>No category data available.</p>
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={categoryData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar
                      dataKey="quantity"
                      name="Stock Quantity"
                      fill="#2563eb"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </section>
        </>
      )
    }

    if (activePage === 'Products') {
      return <Products onBack={() => setActivePage('Dashboard')} />
    }

    if (activePage === 'Categories') {
      return <Categories onBack={() => setActivePage('Dashboard')} />
    }

    if (activePage === 'Storage Locations') {
      return <StorageLocations onBack={() => setActivePage('Dashboard')} />
    }

    if (activePage === 'Stock Movements') {
      return <StockMovements onBack={() => setActivePage('Dashboard')} />
    }

    if (activePage === 'Reports') {
      return <Reports onBack={() => setActivePage('Dashboard')} />
    }

    if (activePage === 'Employees' && user.role === 'OWNER') {
      return <Employees onBack={() => setActivePage('Dashboard')} />
    }

    if (activePage === 'Settings') {
      return (
        <Settings
          user={user}
          onBack={() => setActivePage('Dashboard')}
        />
      )
    }

    return (
      <section className="page-placeholder">
        <h2>{activePage}</h2>
        <p>This section is coming soon.</p>
        <button onClick={() => setActivePage('Dashboard')}>
          Back to Dashboard
        </button>
      </section>
    )
  }

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <h2 className="brand">StockFlow</h2>

        <nav className="sidebar-nav">
          {navItems.map(item => (
            <button
              key={item}
              className={`nav-item ${
                activePage === item ? 'active' : ''
              }`}
              onClick={() => setActivePage(item)}
            >
              {item}
            </button>
          ))}

          {user.role === 'OWNER' && (
            <button
              className={`nav-item ${
                activePage === 'Employees' ? 'active' : ''
              }`}
              onClick={() => setActivePage('Employees')}
            >
              Employees
            </button>
          )}
        </nav>

        <button className="logout-button" onClick={onLogout}>
          Logout
        </button>
      </aside>

      <main className="dashboard-main">
        {renderPage()}
      </main>
    </div>
  )
}

export default Dashboard
