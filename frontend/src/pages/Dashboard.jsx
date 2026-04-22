import { useEffect, useState } from 'react'
import { io } from 'socket.io-client'
import { useAuth } from '../context/AuthContext'
import MetricCard    from '../components/MetricCard'
import AlertPanel    from '../components/AlertPanel'
import RequestChart  from '../components/RequestChart'
import LatencyChart  from '../components/LatencyChart'
import ErrorPieChart from '../components/ErrorPieChart'

const API = import.meta.env.VITE_API_URL

export default function Dashboard() {
  const { token, user, logout } = useAuth()
  const [metrics,   setMetrics]   = useState([])
  const [alerts,    setAlerts]    = useState([])
  const [stats,     setStats]     = useState({ total: 0, avgLatency: 0, errorRate: 0 })
  const [connected, setConnected] = useState(false)

  // Initial data fetch
  useEffect(() => {
    const headers = { Authorization: `Bearer ${token}` }
    Promise.all([
      fetch(`${API}/api/metrics`,        { headers }).then(r => r.json()),
      fetch(`${API}/api/metrics/stats`,  { headers }).then(r => r.json()),
      fetch(`${API}/api/metrics/alerts`, { headers }).then(r => r.json()),
    ])
      .then(([m, s, a]) => {
        setMetrics(Array.isArray(m) ? m : [])
        setStats(s || { total: 0, avgLatency: 0, errorRate: 0 })
        setAlerts(Array.isArray(a) ? a : [])
      })
      .catch(err => console.error('Fetch error:', err))
  }, [token])

  // Socket.IO live updates
  useEffect(() => {
    const socket = io(API)

    socket.on('connect',    () => setConnected(true))
    socket.on('disconnect', () => setConnected(false))

    socket.on('new_metric', (metric) => {
      setMetrics(prev => [metric, ...prev].slice(0, 100))
      setStats(prev => {
        const newTotal  = prev.total + 1
        const newAvgLat = ((parseFloat(prev.avgLatency) * prev.total + metric.responseTime) / newTotal).toFixed(2)
        const errors    = prev.total * (parseFloat(prev.errorRate) / 100) + (metric.success ? 0 : 1)
        return { total: newTotal, avgLatency: newAvgLat, errorRate: ((errors / newTotal) * 100).toFixed(1) }
      })
    })

    socket.on('new_alert', (alert) => {
      setAlerts(prev => [alert, ...prev].slice(0, 20))
    })

    return () => socket.disconnect()
  }, [])

  return (
    <div className='min-h-screen bg-gray-950 text-white'>
      {/* Navbar */}
      <nav className='border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-10'>
        <div className='max-w-7xl mx-auto px-6 py-4 flex justify-between items-center'>
          <div className='flex items-center gap-3'>
            <div className='w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center'>
              <svg className='w-5 h-5 text-white' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2}
                  d='M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' />
              </svg>
            </div>
            <span className='font-bold text-lg'>API Health Monitor</span>
            {/* Live indicator */}
            <span className={`flex items-center gap-1.5 text-xs px-2 py-1 rounded-full ${connected ? 'bg-green-900/40 text-green-400' : 'bg-gray-800 text-gray-500'}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-green-400 animate-pulse' : 'bg-gray-500'}`}></span>
              {connected ? 'Live' : 'Connecting...'}
            </span>
          </div>
          <div className='flex items-center gap-4'>
            <span className='text-gray-400 text-sm hidden sm:block'>
              👋 {user?.name}
            </span>
            <button
              onClick={logout}
              className='bg-gray-800 hover:bg-gray-700 text-gray-300 px-4 py-2 rounded-lg text-sm transition'
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className='max-w-7xl mx-auto px-6 py-8'>
        {/* Page Header */}
        <div className='mb-8'>
          <h1 className='text-2xl font-bold text-white'>Dashboard</h1>
          <p className='text-gray-400 text-sm mt-1'>Real-time API performance metrics</p>
        </div>

        {/* KPI Cards */}
        <div className='grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8'>
          <MetricCard title='Total Requests' value={stats.total}      unit=''   color='blue'  icon='requests' />
          <MetricCard title='Avg Latency'    value={stats.avgLatency} unit='ms' color='green' icon='latency'  />
          <MetricCard title='Error Rate'     value={stats.errorRate}  unit='%'  color='red'   icon='error'    />
        </div>

        {/* Charts Row 1 */}
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6'>
          <RequestChart metrics={metrics} />
          <LatencyChart metrics={metrics} />
        </div>

        {/* Charts Row 2 */}
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
          <ErrorPieChart metrics={metrics} />
          <AlertPanel    alerts={alerts}   />
        </div>
      </div>
    </div>
  )
}
