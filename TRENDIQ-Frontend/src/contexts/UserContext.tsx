import React, { createContext, useContext, useState, useEffect } from 'react'
import { authApi } from '../services/api'

export type UserRole = 'ADMIN' | 'USER' | 'SUPER_ADMIN'

interface User {
  id: string
  name: string
  email: string
  role: UserRole
  initials: string
  plan: string
}

interface UserContextValue {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
  setUser: (user: User | null) => void
  setRole: (role: UserRole) => void
  logout: () => void
  refreshUser: () => Promise<void>
}

const UserContext = createContext<UserContextValue>({
  user: null,
  isLoading: true,
  isAuthenticated: false,
  setUser: () => {},
  setRole: () => {},
  logout: () => {},
  refreshUser: async () => {},
})

function getInitials(name: string): string {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUserState] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const isAuthenticated = !!user

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('token')
      const savedUser = localStorage.getItem('user')

      if (!token) {
        setIsLoading(false)
        return
      }

      try {
        if (savedUser) {
          const parsed = JSON.parse(savedUser)
          setUserState({
            ...parsed,
            initials: getInitials(parsed.name),
            plan: 'Pro Plan',
          })
        }
        await refreshUser()
      } catch {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
      } finally {
        setIsLoading(false)
      }
    }

    initAuth()
  }, [])

  const refreshUser = async () => {
    try {
      const userData = await authApi.me()
      const userWithMeta = {
        ...userData,
        initials: getInitials(userData.name),
        plan: 'Pro Plan',
      }
      setUserState(userWithMeta)
      localStorage.setItem('user', JSON.stringify(userData))
    } catch (error) {
      console.error('Failed to refresh user:', error)
      throw error
    }
  }

  const setUser = (user: User | null) => {
    setUserState(user)
    if (user) {
      localStorage.setItem('user', JSON.stringify(user))
    } else {
      localStorage.removeItem('user')
    }
  }

  const setRole = (role: UserRole) => {
    setUserState(prev => prev ? { ...prev, role } : null)
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUserState(null)
    window.location.href = '/login'
  }

  return (
    <UserContext.Provider value={{
      user,
      isLoading,
      isAuthenticated,
      setUser,
      setRole,
      logout,
      refreshUser,
    }}>
      {children}
    </UserContext.Provider>
  )
}

export const useUser = () => useContext(UserContext)
