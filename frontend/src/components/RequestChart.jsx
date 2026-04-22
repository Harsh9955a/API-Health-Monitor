import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function RequestChart({ metrics }) {
  // Group metrics by minute and count
  const grouped = {}
  metrics.slice(0, 60).forEach(m => {
    const key = new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    grouped[key] = (grouped[key] || 0) + 1
  })

  const data = Object.entries(grouped)
    .reverse()
    .map(([time, count]) => ({ time, requests: count }))

  return (
    <div className='bg-gray-900 border border-gray-800 p-6 rounded-xl shadow-lg'>
      <h2 className='text-sm font-semibold text-gray-300 uppercase tracking-wider mb-5'>
        Requests Over Time
      </h2>
      {data.length === 0 ? (
        <div className='h-[250px] flex items-center justify-center text-gray-600 text-sm'>
          No data yet — make some API requests
        </div>
      ) : (
        <ResponsiveContainer width='100%' height={250}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray='3 3' stroke='#1F2937' />
            <XAxis dataKey='time' tick={{ fill: '#6B7280', fontSize: 11 }} />
            <YAxis tick={{ fill: '#6B7280', fontSize: 11 }} />
            <Tooltip
              contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: '8px', color: '#F9FAFB' }}
              labelStyle={{ color: '#9CA3AF' }}
            />
            <Line type='monotone' dataKey='requests' stroke='#3B82F6' strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
