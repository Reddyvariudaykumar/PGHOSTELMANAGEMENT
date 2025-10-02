'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

export default function SearchPGsPage() {
  const [pgs, setPgs] = useState<any[]>([])
  const [filters, setFilters] = useState({
    city: '',
    state: '',
    min_rent: '',
    max_rent: ''
  })
  const [loading, setLoading] = useState(false)

  const searchPGs = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (filters.city) params.append('city', filters.city)
      if (filters.state) params.append('state', filters.state)
      if (filters.min_rent) params.append('min_rent', filters.min_rent)
      if (filters.max_rent) params.append('max_rent', filters.max_rent)

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/v1/pgs?${params}`)
      if (response.ok) {
        const data = await response.json()
        setPgs(data.pgs || [])
      }
    } catch (error) {
      console.error('Error searching PGs:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    searchPGs()
  }, [])

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold text-blue-600">PG Manager</Link>
          <Link href="/auth/login" className="text-blue-600 hover:underline">Login</Link>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold mb-8">Search PGs</h1>

        <div className="bg-white p-6 rounded-lg shadow mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input
              type="text"
              placeholder="City"
              value={filters.city}
              onChange={(e) => setFilters({...filters, city: e.target.value})}
              className="px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
            />
            <input
              type="text"
              placeholder="State"
              value={filters.state}
              onChange={(e) => setFilters({...filters, state: e.target.value})}
              className="px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
            />
            <input
              type="number"
              placeholder="Min Rent"
              value={filters.min_rent}
              onChange={(e) => setFilters({...filters, min_rent: e.target.value})}
              className="px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
            />
            <input
              type="number"
              placeholder="Max Rent"
              value={filters.max_rent}
              onChange={(e) => setFilters({...filters, max_rent: e.target.value})}
              className="px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
            />
          </div>
          <button
            onClick={searchPGs}
            className="mt-4 bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
          >
            Search
          </button>
        </div>

        {loading ? (
          <div className="text-center py-12">Loading...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pgs.length > 0 ? (
              pgs.map((pg) => (
                <Link key={pg.id} href={`/pgs/${pg.id}`} className="bg-white rounded-lg shadow hover:shadow-lg overflow-hidden">
                  <div className="p-6">
                    <h3 className="text-xl font-bold mb-2">{pg.title}</h3>
                    <p className="text-gray-600 mb-2">{pg.city}, {pg.state}</p>
                    <p className="text-sm text-gray-500 mb-4">{pg.address}</p>
                    {pg.description && (
                      <p className="text-gray-700 line-clamp-2">{pg.description}</p>
                    )}
                  </div>
                </Link>
              ))
            ) : (
              <div className="col-span-full text-center py-12 text-gray-500">
                No PGs found. Try adjusting your search filters.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
