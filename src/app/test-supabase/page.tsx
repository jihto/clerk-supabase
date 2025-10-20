'use client'

import { useUser, useSession } from '@clerk/nextjs'
import { createClerkSupabaseClient } from '@/lib/supabase-client'
import { useEffect, useState } from 'react'

export default function SupabaseTest() {
  const { user, isLoaded: userLoaded } = useUser()
  const { session } = useSession()
  const [testResult, setTestResult] = useState<string>('')
  const [loading, setLoading] = useState(false)

  const testSupabaseConnection = async () => {
    if (!session || !user) {
      setTestResult('Please sign in first')
      return
    }

    setLoading(true)
    try {
      // Get Clerk session token
      const token = await session.getToken()
      
      if (!token) {
        setTestResult('❌ Failed to get Clerk session token')
        return
      }

      // Create Supabase client with Clerk token
      const supabase = createClerkSupabaseClient(token)
      
      // Test database connection
      const { data, error } = await supabase
        .from('profiles')
        .select('id, email, first_name')
        .limit(1)

      if (error) {
        setTestResult(`❌ Supabase Error: ${error.message}`)
      } else {
        setTestResult(`✅ Success! Clerk + Supabase integration working. Found ${data?.length || 0} profile(s)`)
      }
    } catch (error) {
      setTestResult(`❌ Error: ${error}`)
    } finally {
      setLoading(false)
    }
  }

  if (!userLoaded) {
    return <div>Loading...</div>
  }

  if (!user) {
    return <div>Please sign in to test the integration</div>
  }

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow">
      <h2 className="text-xl font-bold mb-4">Clerk + Supabase Integration Test</h2>
      
      <div className="mb-4">
        <p><strong>User ID:</strong> {user.id}</p>
        <p><strong>Email:</strong> {user.emailAddresses[0]?.emailAddress}</p>
        <p><strong>Session Status:</strong> {session ? '✅ Active' : '❌ No session'}</p>
      </div>

      <button
        onClick={testSupabaseConnection}
        disabled={loading}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded disabled:opacity-50"
      >
        {loading ? 'Testing...' : 'Test Supabase Connection'}
      </button>

      {testResult && (
        <div className="mt-4 p-3 bg-gray-100 rounded">
          <p className="text-sm">{testResult}</p>
        </div>
      )}

      <div className="mt-4 text-xs text-gray-600">
        <p><strong>What this test does:</strong></p>
        <ul className="list-disc list-inside mt-1">
          <li>Gets Clerk session token</li>
          <li>Creates Supabase client with Clerk token</li>
          <li>Tests database access with RLS policies</li>
        </ul>
      </div>
    </div>
  )
}
