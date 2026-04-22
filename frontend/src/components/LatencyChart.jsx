import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'

export default function LatencyChart({ metrics }) {
  const data = metrics.slice(0, 20).reverse().map((m) => ({
    api:     m.path || m.apiName,
    latency: m.responseTime,
  }))

  return (
    <div className='bg-gray-900 border border-gray-800 p-6 rounded-xl shadow-lg'>
      <div className='flex justify-between items-center mb-5'>
        <h2 className='text-sm font-semibold text-gray-300 uppercase tracking-wider'>
          Response Latency (ms)
        </h2>
        <span className='text-xs text-yellow-500 bg-yellow-900/20 px-2 py-1 rounded'>
          Threshold: 2000ms
        </span>
      </div>
      {data.length === 0 ? (
        <div className='h-[250px] flex items-center justify-center text-gray-600 text-sm'>
          No data yet
        </div>
      ) : (
        <ResponsiveContainer width='100%' height={250}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray='3 3' stroke='#1F2937' />
            <XAxis dataKey='api' tick={{ fill: '#6B7280', fontSize: 10 }} />
            <YAxis tick={{ fill: '#6B7280', fontSize: 11 }} />
            <Tooltip
              contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: '8px', color: '#F9FAFB' }}
              formatter={(val) => [`${val}ms`, 'Latency']}
            />
            <ReferenceLine y={2000} stroke='#F59E0B' strokeDasharray='4 4' />
            <Bar dataKey='latency' fill='#10B981' radius={[4, 4, 0, 0]}
              label={false}
            />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
