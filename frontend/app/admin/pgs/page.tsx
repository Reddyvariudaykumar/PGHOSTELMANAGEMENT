'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function AdminPGsPage() {
  const router = useRouter()
  const [pgs, setPgs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      router.push('/auth/login')
      return
    }

    fetchPendingPGs(token)
  }, [router])

  const fetchPendingPGs = async (token: string) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/v1/admin/pgs/pending`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      if (response.ok) {
        const data = await response.json()
        setPgs(data.pgs || [])
      }
    } catch (error) {
      console.error('Error fetching pending PGs:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (pgId: number, approved: boolean) => {
    const token = localStorage.getItem('token')
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/v1/admin/pgs/approve`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ pg_id: pgId, approved })
      })

      if (response.ok) {
        setPgs(pgs.filter(pg => pg.id !== pgId))
      }
    } catch (error) {
      console.error('Error approving PG:', error)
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
        <h1 className="text-3xl font-bold mb-6">Pending PG Approvals</h1>

        {loading ? (
          <div className="text-center py-12">Loading...</div>
        ) : pgs.length > 0 ? (
          <div className="space-y-4">
            {pgs.map((pg) => (
              <div key={pg.id} className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-xl font-bold mb-2">{pg.title}</h3>
                    <p className="text-gray-600 mb-1">{pg.city}, {pg.state}</p>
                    <p className="text-sm text-gray-500">{pg.address}</p>
                    {pg.description && (
                      <p className="text-gray-700 mt-2">{pg.description}</p>
                    )}
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleApprove(pg.id, true)}
                      className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleApprove(pg.id, false)}
                      className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <p className="text-gray-500">No pending PG approvals</p>
          </div>
        )}
      </div>
    </div>
  )
}
