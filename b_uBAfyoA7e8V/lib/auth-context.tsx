"use client"

import { createContext, useContext, useState, useCallback, type ReactNode } from "react"
import { mockUsers, type User, type UserRole } from "./mock-data"

interface AuthContextType {
  user: User | null
  login: (dni: string, password: string) => { success: boolean; error?: string }
  logout: () => void
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)

  const login = useCallback((dni: string, password: string) => {
    const foundUser = mockUsers.find((u) => u.dni === dni)
    
    if (!foundUser) {
      return { success: false, error: "DNI no encontrado" }
    }
    
    if (foundUser.password !== password) {
      return { success: false, error: "Contraseña incorrecta" }
    }
    
    setUser(foundUser)
    return { success: true }
  }, [])

  const logout = useCallback(() => {
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
