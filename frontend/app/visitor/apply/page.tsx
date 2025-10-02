'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function ApplyPage() {
  const router = useRouter()
  const [pgs, setPgs] = useState<any[]>([])
  const [formData, setFormData] = useState({
    pg_id: '',
    room_id: '',
    checkin_date: ''
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchPGs()
  }, [])

  const fetchPGs = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/v1/pgs`)
      if (response.ok) {
        const data = await response.json()
        setPgs(data.pgs || [])
      }
    } catch (error) {
      console.error('Error fetching PGs:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    const token = localStorage.getItem('token')
    if (!token) {
      router.push('/auth/login')
      return
    }

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/v1/guests/apply`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          pg_id: parseInt(formData.pg_id),
          room_id: formData.room_id ? parseInt(formData.room_id) : null,
          checkin_date: formData.checkin_date
        })
      })

      if (response.ok) {
        alert('Application submitted successfully! Wait for owner approval.')
        router.push('/dashboard')
      } else {
        const data = await response.json()
        alert(data.detail || 'Application failed')
      }
    } catch (error) {
      console.error('Error submitting application:', error)
      alert('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/dashboard" className="text-2xl font-bold text-blue-600">PG Manager</Link>
          <Link href="/dashboard" className="text-gray-600 hover:underline">Back to Dashboard</Link>
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">Apply as Guest</h1>

        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6">
          <div className="mb-4">
            <label className="block text-gray-700 mb-2">Select PG *</label>
            <select
              value={formData.pg_id}
              onChange={(e) => setFormData({...formData, pg_id: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
              required
            >
              <option value="">-- Choose a PG --</option>
              {pgs.filter(pg => pg.is_approved).map(pg => (
                <option key={pg.id} value={pg.id}>{pg.title} - {pg.city}</option>
              ))}
            </select>
          </div>

          <div className="mb-4">
            <label className="block text-gray-700 mb-2">Preferred Check-in Date *</label>
            <input
              type="date"
              value={formData.checkin_date}
              onChange={(e) => setFormData({...formData, checkin_date: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:bg-gray-400"
          >
            {loading ? 'Submitting...' : 'Submit Application'}
          </button>
        </form>
      </div>
    </div>
  )
}
