'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    const userData = localStorage.getItem('user')
    if (!userData) {
      router.push('/auth/login')
    } else {
      setUser(JSON.parse(userData))
    }
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    router.push('/')
  }

  if (!user) return <div>Loading...</div>

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-blue-600">PG Manager</h1>
          <div className="flex items-center space-x-4">
            <span className="text-gray-700">{user.display_name}</span>
            <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">{user.role}</span>
            <button onClick={handleLogout} className="text-red-600 hover:underline">
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <h2 className="text-3xl font-bold mb-6">Welcome, {user.display_name}!</h2>

        {user.role === 'Admin' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Link href="/admin/pgs" className="bg-white p-6 rounded-lg shadow hover:shadow-lg">
              <h3 className="text-xl font-bold text-blue-600 mb-2">Pending PG Approvals</h3>
              <p className="text-gray-600">Review and approve new PG listings</p>
            </Link>
            <Link href="/admin/users" className="bg-white p-6 rounded-lg shadow hover:shadow-lg">
              <h3 className="text-xl font-bold text-green-600 mb-2">User Management</h3>
              <p className="text-gray-600">Manage all users in the system</p>
            </Link>
          </div>
        )}

        {user.role === 'Owner' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Link href="/owner/pgs" className="bg-white p-6 rounded-lg shadow hover:shadow-lg">
              <h3 className="text-xl font-bold text-blue-600 mb-2">My PGs</h3>
              <p className="text-gray-600">Manage your PG listings and rooms</p>
            </Link>
            <Link href="/owner/guests" className="bg-white p-6 rounded-lg shadow hover:shadow-lg">
              <h3 className="text-xl font-bold text-green-600 mb-2">Guest Approvals</h3>
              <p className="text-gray-600">Approve or reject guest applications</p>
            </Link>
            <Link href="/owner/analytics" className="bg-white p-6 rounded-lg shadow hover:shadow-lg">
              <h3 className="text-xl font-bold text-purple-600 mb-2">Analytics</h3>
              <p className="text-gray-600">View occupancy and revenue stats</p>
            </Link>
          </div>
        )}

        {user.role === 'Guest' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Link href="/guest/stay" className="bg-white p-6 rounded-lg shadow hover:shadow-lg">
              <h3 className="text-xl font-bold text-blue-600 mb-2">My Stay</h3>
              <p className="text-gray-600">View your current stay details</p>
            </Link>
            <Link href="/guest/washing" className="bg-white p-6 rounded-lg shadow hover:shadow-lg">
              <h3 className="text-xl font-bold text-green-600 mb-2">Washing Slots</h3>
              <p className="text-gray-600">Book washing machine slots</p>
            </Link>
            <Link href="/guest/complaints" className="bg-white p-6 rounded-lg shadow hover:shadow-lg">
              <h3 className="text-xl font-bold text-orange-600 mb-2">Complaints</h3>
              <p className="text-gray-600">Raise and track complaints</p>
            </Link>
            <Link href="/guest/payments" className="bg-white p-6 rounded-lg shadow hover:shadow-lg">
              <h3 className="text-xl font-bold text-purple-600 mb-2">Payments</h3>
              <p className="text-gray-600">Pay rent, advance, and fines</p>
            </Link>
          </div>
        )}

        {user.role === 'Visitor' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Link href="/pgs/search" className="bg-white p-6 rounded-lg shadow hover:shadow-lg">
              <h3 className="text-xl font-bold text-blue-600 mb-2">Search PGs</h3>
              <p className="text-gray-600">Find PGs by location and amenities</p>
            </Link>
            <Link href="/visitor/apply" className="bg-white p-6 rounded-lg shadow hover:shadow-lg">
              <h3 className="text-xl font-bold text-green-600 mb-2">Apply as Guest</h3>
              <p className="text-gray-600">Submit application to join a PG</p>
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
