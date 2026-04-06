'use client'

import { useAuth } from './use-auth'
import { useCallback } from 'react'

export function useLoginGate() {
  const { isAuthenticated } = useAuth()

  const withAuth = useCallback(
    (action: () => void) => {
      if (isAuthenticated) {
        action()
      } else {
        window.dispatchEvent(new CustomEvent('open-login-modal'))
      }
    },
    [isAuthenticated],
  )

  return { withAuth, isAuthenticated }
}
