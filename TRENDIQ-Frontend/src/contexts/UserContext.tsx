import React, { createContext, useContext, useState } from 'react'

export type UserRole = 'admin' | 'user'

interface User {
  name: string
  initials: string
  plan: string
  role: UserRole
}

interface UserContextValue {
  user: User
  setRole: (role: UserRole) => void
}

const DEFAULT_USER: User = {
  name: 'Alex Rivera',
  initials: 'AR',
  plan: 'Pro Plan',
  role: 'admin',
}

const UserContext = createContext<UserContextValue>({
  user: DEFAULT_USER,
  setRole: () => {},
})

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User>(DEFAULT_USER)

  const setRole = (role: UserRole) => {
    setUser(prev => ({ ...prev, role }))
  }

  return (
    <UserContext.Provider value={{ user, setRole }}>
      {children}
    </UserContext.Provider>
  )
}

export const useUser = () => useContext(UserContext)
