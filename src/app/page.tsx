'use client'

import { useUser, useSession } from '@clerk/nextjs'
import { createClerkSupabaseClient } from '@/lib/supabase-client'
import { useEffect, useState, useCallback } from 'react'
import { SignInButton, SignUpButton, UserButton } from '@clerk/nextjs'
import NoSSR from '@/components/NoSSR'

export default function Home() {
  const [tasks, setTasks] = useState<any[]>([]) // eslint-disable-line @typescript-eslint/no-explicit-any
  const [loading, setLoading] = useState(true)
  const [taskName, setTaskName] = useState('')
  const [clerkError, setClerkError] = useState<string | null>(null)
  const { user, isLoaded: userLoaded } = useUser()
  const { session } = useSession()

  // Create Supabase client with Clerk session token
  const [sessionToken, setSessionToken] = useState<string | null>(null)
  
  useEffect(() => {
    if (session) {
      session.getToken().then(token => {
        setSessionToken(token)
        setClerkError(null)
      }).catch(error => {
        console.error('Error getting session token:', error)
        setClerkError('Failed to get session token')
      })
    } else {
      setSessionToken(null)
    }
  }, [session])

  const loadTasks = useCallback(async () => {
    if (!userLoaded || !user || !sessionToken) {
      setLoading(false)
      return
    }

    setLoading(true)
    try {
      const supabaseClient = createClerkSupabaseClient(sessionToken)
      const { data, error } = await supabaseClient.from('tasks').select()
      if (error) {
        console.error('Error loading tasks:', error)
      } else {
        setTasks(data || [])
      }
    } catch (error) {
      console.error('Error loading tasks:', error)
    } finally {
      setLoading(false)
    }
  }, [user, userLoaded, sessionToken])

  useEffect(() => {
    loadTasks()
  }, [loadTasks])

  const createTask = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    if (!taskName.trim() || !sessionToken) return

    try {
      const supabaseClient = createClerkSupabaseClient(sessionToken)
      const { error } = await supabaseClient.from('tasks').insert({
        name: taskName,
      })

      if (error) {
        console.error('Error creating task:', error)
        alert(`Error creating task: ${error.message}. Please check the Supabase configuration.`)
      } else {
        setTaskName('')
        // Reload tasks
        await loadTasks()
      }
    } catch (error) {
      console.error('Error creating task:', error)
      alert(`Error creating task: ${error}. Please check the Supabase configuration.`)
    }
  }, [taskName, sessionToken, loadTasks])

  // Show error state if Clerk is not working properly
  if (clerkError) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md w-full space-y-8">
          <div>
            <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
              Authentication Error
            </h2>
            <p className="mt-2 text-center text-sm text-gray-600">
              {clerkError}
            </p>
          </div>
          <div className="mt-8 space-y-4">
            <div className="bg-red-50 border border-red-200 rounded-md p-4">
              <h3 className="text-sm font-medium text-red-800">Troubleshooting:</h3>
              <ul className="mt-2 text-sm text-red-700 list-disc list-inside">
                <li>Check your Clerk environment variables</li>
                <li>Ensure your Clerk application is properly configured</li>
                <li>Try refreshing the page</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!userLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-12">
            <div className="text-center">
              <h1 className="text-4xl font-bold text-gray-900 sm:text-5xl md:text-6xl">
                Welcome to Next.js + Clerk + Supabase
              </h1>
              <p className="mt-3 max-w-md mx-auto text-base text-gray-500 sm:text-lg md:mt-5 md:text-xl md:max-w-3xl">
                A modern full-stack application with Next.js, Clerk authentication, and Supabase database
              </p>
            </div>

            <div className="mt-10 flex justify-center space-x-4">
              <NoSSR>
                <SignInButton mode="modal">
                  <button className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded">
                    Sign In
                  </button>
                </SignInButton>
                <SignUpButton mode="modal">
                  <button className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded">
                    Sign Up
                  </button>
                </SignUpButton>
              </NoSSR>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-12">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-4xl font-bold text-gray-900">
                Welcome, {user.firstName || user.emailAddresses[0].emailAddress}!
              </h1>
              <p className="mt-2 text-gray-600">
                Manage your tasks with Clerk authentication and Supabase database
              </p>
            </div>
            <NoSSR>
              <UserButton afterSignOutUrl="/" />
            </NoSSR>
          </div>

          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">
              Your Tasks
            </h2>

            {loading && <p className="text-gray-500">Loading tasks...</p>}

            {!loading && tasks.length > 0 && (
              <div className="space-y-2">
                {tasks.map((task: any) => ( // eslint-disable-line @typescript-eslint/no-explicit-any
                  <div key={task.id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                    <span>{task.name}</span>
                    <span className="text-sm text-gray-500">ID: {task.id}</span>
                  </div>
                ))}
              </div>
            )}

            {!loading && tasks.length === 0 && (
              <p className="text-gray-500">No tasks found. Create your first task below!</p>
            )}

            <form onSubmit={createTask} className="mt-6">
              <div className="flex space-x-2">
                <input
                  type="text"
                  placeholder="Enter new task"
                  value={taskName}
                  onChange={(e) => setTaskName(e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded"
                >
                  Add Task
                </button>
              </div>
            </form>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-indigo-500 rounded-md flex items-center justify-center">
                      <span className="text-white font-bold">N</span>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Next.js
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        React Framework
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-purple-500 rounded-md flex items-center justify-center">
                      <span className="text-white font-bold">C</span>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Clerk
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        Authentication
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-green-500 rounded-md flex items-center justify-center">
                      <span className="text-white font-bold">S</span>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Supabase
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        Database
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}