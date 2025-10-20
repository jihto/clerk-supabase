'use client'

import { ClerkProvider as ClerkProviderBase } from '@clerk/nextjs'
import { ReactNode } from 'react'

interface ClerkProviderProps {
  children: ReactNode
}

export function ClerkProvider({ children }: ClerkProviderProps) {
  return (
    <ClerkProviderBase
      appearance={{
        elements: {
          // Suppress hydration warnings for Clerk elements
          root: 'clerk-suppress-hydration',
        },
      }}
    >
      {children}
    </ClerkProviderBase>
  )
}
