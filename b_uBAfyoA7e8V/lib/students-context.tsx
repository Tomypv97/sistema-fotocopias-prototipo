"use client"

import { createContext, useContext, useState, useCallback, type ReactNode } from "react"
import { mockStudents, type Student, type Movement } from "./mock-data"

interface StudentsContextType {
  students: Student[]
  findStudent: (dni: string) => Student | undefined
  registerCopies: (dni: string, quantity: number, operatorName: string) => { success: boolean; error?: string }
  addCredits: (dni: string, quantity: number) => { success: boolean; error?: string }
  getTotalStats: () => { totalUsed: number; totalStudents: number; studentsWithLowQuota: number }
}

const StudentsContext = createContext<StudentsContextType | undefined>(undefined)

export function StudentsProvider({ children }: { children: ReactNode }) {
  const [students, setStudents] = useState<Student[]>(mockStudents)

  const findStudent = useCallback((dni: string) => {
    return students.find((s) => s.dni === dni)
  }, [students])

  const registerCopies = useCallback((dni: string, quantity: number, operatorName: string) => {
    const student = students.find((s) => s.dni === dni)
    
    if (!student) {
      return { success: false, error: "Estudiante no encontrado" }
    }
    
    const remaining = student.quota - student.used
    if (quantity > remaining) {
      return { success: false, error: `Cupo insuficiente. Disponible: ${remaining} copias` }
    }
    
    const newMovement: Movement = {
      id: Date.now().toString(),
      date: new Date().toISOString().split("T")[0],
      quantity,
      type: "uso",
      operator: operatorName,
    }
    
    setStudents((prev) =>
      prev.map((s) =>
        s.dni === dni
          ? {
              ...s,
              used: s.used + quantity,
              movements: [newMovement, ...s.movements],
            }
          : s
      )
    )
    
    return { success: true }
  }, [students])

  const addCredits = useCallback((dni: string, quantity: number) => {
    const student = students.find((s) => s.dni === dni)
    
    if (!student) {
      return { success: false, error: "Estudiante no encontrado" }
    }
    
    const newMovement: Movement = {
      id: Date.now().toString(),
      date: new Date().toISOString().split("T")[0],
      quantity,
      type: "recarga",
    }
    
    setStudents((prev) =>
      prev.map((s) =>
        s.dni === dni
          ? {
              ...s,
              quota: s.quota + quantity,
              movements: [newMovement, ...s.movements],
            }
          : s
      )
    )
    
    return { success: true }
  }, [students])

  const getTotalStats = useCallback(() => {
    const totalUsed = students.reduce((acc, s) => acc + s.used, 0)
    const totalStudents = students.length
    const studentsWithLowQuota = students.filter((s) => (s.quota - s.used) < 20).length
    
    return { totalUsed, totalStudents, studentsWithLowQuota }
  }, [students])

  return (
    <StudentsContext.Provider
      value={{
        students,
        findStudent,
        registerCopies,
        addCredits,
        getTotalStats,
      }}
    >
      {children}
    </StudentsContext.Provider>
  )
}

export function useStudents() {
  const context = useContext(StudentsContext)
  if (context === undefined) {
    throw new Error("useStudents must be used within a StudentsProvider")
  }
  return context
}
