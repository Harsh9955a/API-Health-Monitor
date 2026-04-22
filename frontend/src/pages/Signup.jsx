import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Signup() {
  const [form,  setForm]  = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login }   = useAuth()
  const navigate    = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res  = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/signup`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(form)
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.msg)
      login(data.token, data.user)
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='min-h-screen bg-gray-950 flex items-center justify-center px-4'>
      <div className='bg-gray-900 p-8 rounded-2xl shadow-xl w-full max-w-md border border-gray-800'>
        {/* Logo */}
        <div className='flex items-center gap-3 mb-6'>
          <div className='w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center'>
            <svg className='w-6 h-6 text-white' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
              <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2}
                d='M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' />
            </svg>
          </div>
          <div>
            <h1 className='text-xl font-bold text-white'>API Monitor</h1>
            <p className='text-gray-500 text-xs'>Real-time Health Dashboard</p>
          </div>
        </div>

        <h2 className='text-2xl font-semibold text-white mb-1'>Create account</h2>
        <p className='text-gray-400 mb-6 text-sm'>Start monitoring your APIs today</p>

        {error && (
          <div className='bg-red-900/30 border border-red-700 text-red-400 p-3 rounded-lg mb-4 text-sm'>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className='space-y-4'>
          <div>
            <label className='block text-gray-400 text-sm mb-1'>Full Name</label>
            <input
              type='text'
              placeholder='John Doe'
              className='w-full bg-gray-800 text-white px-4 py-3 rounded-lg border border-gray-700 focus:outline-none focus:border-blue-500 transition'
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div>
            <label className='block text-gray-400 text-sm mb-1'>Email</label>
            <input
              type='email'
              placeholder='you@example.com'
              className='w-full bg-gray-800 text-white px-4 py-3 rounded-lg border border-gray-700 focus:outline-none focus:border-blue-500 transition'
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
          <div>
            <label className='block text-gray-400 text-sm mb-1'>Password</label>
            <input
              type='password'
              placeholder='Min. 6 characters'
              className='w-full bg-gray-800 text-white px-4 py-3 rounded-lg border border-gray-700 focus:outline-none focus:border-blue-500 transition'
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              minLength={6}
              required
            />
          </div>
          <button
            type='submit'
            disabled={loading}
            className='w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold py-3 rounded-lg transition'
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className='text-gray-500 mt-5 text-center text-sm'>
          Already have an account?{' '}
          <Link to='/login' className='text-blue-400 hover:underline'>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
