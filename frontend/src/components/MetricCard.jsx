const COLORS = {
  blue:  { border: 'border-blue-500',  text: 'text-blue-400',  bg: 'bg-blue-500/10'  },
  green: { border: 'border-green-500', text: 'text-green-400', bg: 'bg-green-500/10' },
  red:   { border: 'border-red-500',   text: 'text-red-400',   bg: 'bg-red-500/10'   },
}

const ICONS = {
  requests: (
    <svg className='w-5 h-5' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
      <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2}
        d='M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z' />
    </svg>
  ),
  latency: (
    <svg className='w-5 h-5' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
      <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2}
        d='M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' />
    </svg>
  ),
  error: (
    <svg className='w-5 h-5' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
      <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2}
        d='M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z' />
    </svg>
  ),
}

export default function MetricCard({ title, value, unit, color, icon }) {
  const c = COLORS[color]
  return (
    <div className={`bg-gray-900 border border-gray-800 border-l-4 ${c.border} p-6 rounded-xl shadow-lg`}>
      <div className='flex justify-between items-start mb-3'>
        <p className='text-gray-400 text-xs uppercase tracking-widest font-medium'>{title}</p>
        <div className={`${c.bg} ${c.text} p-2 rounded-lg`}>
          {ICONS[icon]}
        </div>
      </div>
      <p className={`text-4xl font-bold ${c.text}`}>
        {value}
        <span className='text-base font-normal text-gray-500 ml-1'>{unit}</span>
      </p>
    </div>
  )
}
