export default function AlertPanel({ alerts }) {
  const getStyle = (type) =>
    type === 'HIGH_LATENCY'
      ? 'border-yellow-500 bg-yellow-900/10 text-yellow-300'
      : 'border-red-500 bg-red-900/10 text-red-300'

  const getIcon = (type) =>
    type === 'HIGH_LATENCY' ? '⚡' : '🔴'

  return (
    <div className='bg-gray-900 border border-gray-800 p-6 rounded-xl shadow-lg'>
      <div className='flex justify-between items-center mb-5'>
        <h2 className='text-sm font-semibold text-gray-300 uppercase tracking-wider'>
          Alert Log
        </h2>
        {alerts.length > 0 && (
          <span className='text-xs bg-red-900/30 text-red-400 border border-red-800 px-2 py-0.5 rounded-full'>
            {alerts.length} alert{alerts.length !== 1 ? 's' : ''}
          </span>
        )}
      </div>

      <div className='space-y-3 max-h-[250px] overflow-y-auto pr-1'>
        {alerts.length === 0 ? (
          <div className='flex flex-col items-center justify-center py-8 text-center'>
            <span className='text-3xl mb-2'>✅</span>
            <p className='text-green-400 text-sm font-medium'>All systems healthy</p>
            <p className='text-gray-600 text-xs mt-1'>No alerts triggered</p>
          </div>
        ) : (
          alerts.map((a, i) => (
            <div key={i} className={`border-l-4 p-3 rounded-lg ${getStyle(a.type)}`}>
              <div className='flex items-center gap-2'>
                <span>{getIcon(a.type)}</span>
                <p className='font-semibold text-xs uppercase tracking-wide'>
                  {a.type.replace('_', ' ')}
                </p>
              </div>
              <p className='text-xs mt-1 opacity-90'>{a.message}</p>
              <p className='text-xs opacity-50 mt-1'>
                {new Date(a.triggeredAt).toLocaleString()}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
