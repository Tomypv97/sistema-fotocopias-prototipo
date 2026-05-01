export type UserRole = "operator" | "student" | "admin"

export interface User {
  dni: string
  password: string
  name: string
  role: UserRole
  avatar: string
}

export interface Student {
  dni: string
  name: string
  career: string
  avatar: string
  quota: number
  used: number
  movements: Movement[]
}

export const careers = [
  "Ingeniería en Sistemas",
  "Derecho",
  "Medicina",
  "Arquitectura",
  "Contador Público",
] as const

export interface Movement {
  id: string
  date: string
  quantity: number
  type: "uso" | "recarga"
  operator?: string
}

// Mock users for authentication
export const mockUsers: User[] = [
  {
    dni: "11111111",
    password: "1234",
    name: "Carlos Rodríguez",
    role: "operator",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Carlos",
  },
  {
    dni: "12345678",
    password: "1234",
    name: "Juan Pérez",
    role: "student",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Juan",
  },
  {
    dni: "99999999",
    password: "1234",
    name: "Ana García",
    role: "admin",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Ana",
  },
]

// Mock students database
export const mockStudents: Student[] = [
  {
    dni: "12345678",
    name: "Juan Pérez",
    career: "Ingeniería en Sistemas",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Juan",
    quota: 200,
    used: 52,
    movements: [
      { id: "1", date: "2024-01-15", quantity: 20, type: "uso", operator: "Carlos Rodríguez" },
      { id: "2", date: "2024-01-12", quantity: 15, type: "uso", operator: "Carlos Rodríguez" },
      { id: "3", date: "2024-01-10", quantity: 10, type: "uso", operator: "Carlos Rodríguez" },
      { id: "4", date: "2024-01-05", quantity: 7, type: "uso", operator: "Carlos Rodríguez" },
    ],
  },
  {
    dni: "87654321",
    name: "María Gómez",
    career: "Derecho",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Maria",
    quota: 200,
    used: 180,
    movements: [
      { id: "1", date: "2024-01-16", quantity: 50, type: "uso", operator: "Carlos Rodríguez" },
      { id: "2", date: "2024-01-14", quantity: 45, type: "uso", operator: "Carlos Rodríguez" },
      { id: "3", date: "2024-01-11", quantity: 40, type: "uso", operator: "Carlos Rodríguez" },
      { id: "4", date: "2024-01-08", quantity: 45, type: "uso", operator: "Carlos Rodríguez" },
    ],
  },
  {
    dni: "11223344",
    name: "Pedro López",
    career: "Medicina",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Pedro",
    quota: 200,
    used: 120,
    movements: [
      { id: "1", date: "2024-01-15", quantity: 30, type: "uso", operator: "Carlos Rodríguez" },
      { id: "2", date: "2024-01-13", quantity: 40, type: "uso", operator: "Carlos Rodríguez" },
      { id: "3", date: "2024-01-09", quantity: 50, type: "uso", operator: "Carlos Rodríguez" },
    ],
  },
  {
    dni: "55667788",
    name: "Laura Fernández",
    career: "Arquitectura",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Laura",
    quota: 200,
    used: 0,
    movements: [],
  },
  {
    dni: "99887766",
    name: "Diego Martínez",
    career: "Ingeniería en Sistemas",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Diego",
    quota: 200,
    used: 200,
    movements: [
      { id: "1", date: "2024-01-16", quantity: 80, type: "uso", operator: "Carlos Rodríguez" },
      { id: "2", date: "2024-01-12", quantity: 70, type: "uso", operator: "Carlos Rodríguez" },
      { id: "3", date: "2024-01-08", quantity: 50, type: "uso", operator: "Carlos Rodríguez" },
    ],
  },
]

export function getCurrentMonth(): string {
  const months = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
  ]
  const now = new Date()
  return `${months[now.getMonth()]} ${now.getFullYear()}`
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })
}
