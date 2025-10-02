'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function PaymentsPage() {
  const router = useRouter()
  const [stayData, setStayData] = useState<any>(null)
  const [amount, setAmount] = useState('')
  const [paymentType, setPaymentType] = useState('rent')
  const [loading, setLoading] = useState(false)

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
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (response.ok) {
        const data = await response.json()
        setStayData(data)
        if (data.room) {
          setAmount(data.room.monthly_rent)
        }
      }
    } catch (error) {
      console.error('Error fetching stay details:', error)
    }
  }

  const handlePayment = async () => {
    if (!stayData?.guest) return

    setLoading(true)
    const token = localStorage.getItem('token')

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/v1/payments/checkout`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          pg_id: stayData.guest.pg_id,
          amount: parseFloat(amount),
          payment_type: paymentType,
          currency: 'USD'
        })
      })

      if (response.ok) {
        const data = await response.json()
        if (data.checkout_url) {
          window.location.href = data.checkout_url
        }
      } else {
        alert('Payment initiation failed. Please configure Stripe.')
      }
    } catch (error) {
      console.error('Error initiating payment:', error)
      alert('Payment error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (!stayData?.guest) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">You need an active stay to make payments</p>
          <Link href="/dashboard" className="text-blue-600 hover:underline">Back to Dashboard</Link>
        </div>
      </div>
    )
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
        <h1 className="text-3xl font-bold mb-6">Make Payment</h1>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-2">PG: {stayData.pg?.title}</h3>
            {stayData.room && (
              <p className="text-gray-600">Monthly Rent: ${stayData.room.monthly_rent}</p>
            )}
          </div>

          <div className="mb-4">
            <label className="block text-gray-700 mb-2">Payment Type</label>
            <select
              value={paymentType}
              onChange={(e) => setPaymentType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
            >
              <option value="rent">Rent</option>
              <option value="advance">Advance</option>
              <option value="fine">Fine</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="mb-6">
            <label className="block text-gray-700 mb-2">Amount (USD)</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:border-blue-500"
              min="0"
              step="0.01"
            />
          </div>

          <button
            onClick={handlePayment}
            disabled={loading || !amount}
            className="w-full bg-purple-600 text-white py-3 rounded hover:bg-purple-700 disabled:bg-gray-400"
          >
            {loading ? 'Processing...' : `Pay $${amount || '0'}`}
          </button>

          <p className="text-sm text-gray-500 mt-4">
            Note: This will redirect you to Stripe checkout. Make sure Stripe is configured.
          </p>
        </div>
      </div>
    </div>
  )
}
