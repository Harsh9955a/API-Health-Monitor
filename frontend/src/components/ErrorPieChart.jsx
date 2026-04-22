import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'

const COLORS = ['#10B981', '#EF4444']

export default function ErrorPieChart({ metrics }) {
  const success = metrics.filter(m => m.success).length
  const errors  = metrics.length - success

  const data = [
    { name: 'Success', value: success },
    { name: 'Errors',  value: errors  },
  ]

  return (
    <div className='bg-gray-900 border border-gray-800 p-6 rounded-xl shadow-lg'>
      <h2 className='text-sm font-semibold text-gray-300 uppercase tracking-wider mb-5'>
        Success vs Errors
      </h2>
      {metrics.length === 0 ? (
        <div className='h-[250px] flex items-center justify-center text-gray-600 text-sm'>
          No data yet
        </div>
      ) : (
        <ResponsiveContainer width='100%' height={250}>
          <PieChart>
            <Pie
              data={data}
              cx='50%'
              cy='50%'
              innerRadius={60}
              outerRadius={100}
              dataKey='value'
              paddingAngle={3}
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              labelLine={false}
            >
              {data.map((_, i) => (
                <Cell key={i} fill={COLORS[i]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{ background: '#111827', border: '1px solid #374151', borderRadius: '8px' }}
              itemStyle={{ color: '#F9FAFB' }}
            />
            <Legend wrapperStyle={{ color: '#9CA3AF', fontSize: '13px' }} />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
