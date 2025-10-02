'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function GuestStayPage() {
  const router = useRouter()
  const [stayData, setStayData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      router.push('/auth/login')
      return
    }

    fetchStayDetails(token)
  }, [router])

  const fetchStayDetails = async (token: string) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/v1/guests/me`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      if (response.ok) {
        const data = await response.json()
        setStayData(data)
      }
    } catch (error) {
      console.error('Error fetching stay details:', error)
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

      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">My Stay Details</h1>

        {loading ? (
          <div className="text-center py-12">Loading...</div>
        ) : stayData?.guest ? (
          <div className="bg-white rounded-lg shadow p-6">
            <div className="mb-6">
              <h2 className="text-2xl font-bold mb-4">{stayData.pg?.title}</h2>
              <p className="text-gray-600">{stayData.pg?.address}</p>
              <p className="text-gray-600">{stayData.pg?.city}, {stayData.pg?.state}</p>
            </div>

            <div className="border-t pt-6">
              <h3 className="text-lg font-semibold mb-4">Stay Information</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-500 text-sm">Check-in Date</p>
                  <p className="font-semibold">{stayData.guest.checkin_date || 'Not set'}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm">Status</p>
                  <p className="font-semibold capitalize">{stayData.guest.status}</p>
                </div>
                {stayData.room && (
                  <>
                    <div>
                      <p className="text-gray-500 text-sm">Room Type</p>
                      <p className="font-semibold">{stayData.room.room_type}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 text-sm">Monthly Rent</p>
                      <p className="font-semibold">${stayData.room.monthly_rent}</p>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <p className="text-gray-500 mb-4">You don't have an active stay</p>
            <Link href="/visitor/apply" className="inline-block bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700">
              Apply for a PG
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
