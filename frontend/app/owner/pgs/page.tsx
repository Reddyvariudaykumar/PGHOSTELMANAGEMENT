'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function OwnerPGsPage() {
  const router = useRouter()
  const [pgs, setPgs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      router.push('/auth/login')
      return
    }

    fetchPGs(token)
  }, [router])

  const fetchPGs = async (token: string) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/v1/owners/pgs`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      if (response.ok) {
        const data = await response.json()
        setPgs(data.pgs || [])
      }
    } catch (error) {
      console.error('Error fetching PGs:', error)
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

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">My PGs</h1>
          <Link href="/owner/pgs/create" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            Create New PG
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-12">Loading...</div>
        ) : pgs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pgs.map((pg) => (
              <div key={pg.id} className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-bold">{pg.title}</h3>
                  <span className={`px-2 py-1 rounded text-sm ${pg.is_approved ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                    {pg.is_approved ? 'Approved' : 'Pending'}
                  </span>
                </div>
                <p className="text-gray-600 mb-2">{pg.city}, {pg.state}</p>
                <p className="text-sm text-gray-500 mb-4">{pg.address}</p>
                <div className="flex space-x-2">
                  <Link href={`/owner/pgs/${pg.id}/edit`} className="text-blue-600 hover:underline">Edit</Link>
                  <Link href={`/owner/pgs/${pg.id}/rooms`} className="text-green-600 hover:underline">Rooms</Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <p className="text-gray-500 mb-4">You haven't created any PGs yet</p>
            <Link href="/owner/pgs/create" className="inline-block bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700">
              Create Your First PG
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
