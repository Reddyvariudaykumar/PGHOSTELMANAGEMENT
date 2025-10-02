'use client'

import Link from 'next/link'

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center text-white mb-12">
          <h1 className="text-5xl font-bold mb-4">PG Manager</h1>
          <p className="text-xl">Multi-tenant PG/Hostel Management System</p>
        </div>

        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-2xl font-bold text-blue-600 mb-3">Admin</h3>
            <p className="text-gray-600 mb-4">Manage PG approvals, users, and system settings</p>
            <Link href="/auth/login?role=Admin" className="inline-block bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
              Admin Login
            </Link>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-2xl font-bold text-green-600 mb-3">PG Owner</h3>
            <p className="text-gray-600 mb-4">Manage your PG listings, rooms, and guests</p>
            <Link href="/auth/login?role=Owner" className="inline-block bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
              Owner Login
            </Link>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-2xl font-bold text-purple-600 mb-3">Guest</h3>
            <p className="text-gray-600 mb-4">Book washing slots, pay rent, raise complaints</p>
            <Link href="/auth/login?role=Guest" className="inline-block bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700">
              Guest Login
            </Link>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-2xl font-bold text-orange-600 mb-3">Visitor</h3>
            <p className="text-gray-600 mb-4">Search PGs, view details, send inquiries</p>
            <Link href="/pgs/search" className="inline-block bg-orange-600 text-white px-4 py-2 rounded hover:bg-orange-700">
              Search PGs
            </Link>
          </div>
        </div>

        <div className="text-center">
          <Link href="/auth/register" className="inline-block bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100">
            Create Account
          </Link>
        </div>
      </div>
    </div>
  )
}
