"use client"

import { useAuth } from "@/lib/auth-context"
import { LoginForm } from "@/components/login-form"
import { OperatorPanel } from "@/components/operator-panel"
import { StudentPortal } from "@/components/student-portal"
import { AdminPanel } from "@/components/admin-panel"

export default function Home() {
  const { user, isAuthenticated } = useAuth()

  if (!isAuthenticated) {
    return <LoginForm />
  }

  switch (user?.role) {
    case "operator":
      return <OperatorPanel />
    case "student":
      return <StudentPortal />
    case "admin":
      return <AdminPanel />
    default:
      return <LoginForm />
  }
}
