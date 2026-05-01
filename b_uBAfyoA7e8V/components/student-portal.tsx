"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { LogOut, Copy, Calendar, TrendingDown, AlertTriangle, CheckCircle2 } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { useStudents } from "@/lib/students-context"
import { getCurrentMonth, formatDate } from "@/lib/mock-data"

export function StudentPortal() {
  const { user, logout } = useAuth()
  const { findStudent } = useStudents()
  
  const student = user ? findStudent(user.dni) : null
  
  if (!student) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="p-8 text-center">
          <p className="text-muted-foreground">No se encontró información del estudiante</p>
          <Button onClick={logout} className="mt-4">Cerrar Sesión</Button>
        </Card>
      </div>
    )
  }

  const remaining = student.quota - student.used
  const usedPercentage = (student.used / student.quota) * 100
  const remainingPercentage = (remaining / student.quota) * 100

  const getStatus = () => {
    if (remainingPercentage <= 10) return { 
      color: "bg-destructive text-destructive-foreground", 
      bgColor: "bg-destructive/10",
      borderColor: "border-destructive/20",
      icon: AlertTriangle,
      text: "Cupo Crítico",
      message: "Tu cupo está casi agotado"
    }
    if (remainingPercentage <= 30) return { 
      color: "bg-warning text-warning-foreground", 
      bgColor: "bg-warning/10",
      borderColor: "border-warning/20",
      icon: TrendingDown,
      text: "Cupo Bajo",
      message: "Administra tus copias con cuidado"
    }
    return { 
      color: "bg-success text-success-foreground", 
      bgColor: "bg-success/10",
      borderColor: "border-success/20",
      icon: CheckCircle2,
      text: "Cupo Disponible",
      message: "Tienes suficientes copias disponibles"
    }
  }

  const status = getStatus()
  const StatusIcon = status.icon

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12">
              <AvatarImage src={student.avatar} alt={student.name} />
              <AvatarFallback className="text-lg">{student.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-lg font-semibold">{student.name}</h1>
              <p className="text-sm text-muted-foreground">{student.career}</p>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Calendar className="h-3 w-3" />
                <span>{getCurrentMonth()}</span>
              </div>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={logout}>
            <LogOut className="h-5 w-5" />
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 space-y-6 max-w-2xl">
        {/* Main Quota Card */}
        <Card className={`${status.bgColor} ${status.borderColor} border-2`}>
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${status.color}`}>
                <StatusIcon className="h-4 w-4" />
                <span className="font-medium">{status.text}</span>
              </div>
              
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Copias Disponibles</p>
                <p className="text-6xl font-bold tracking-tight">{remaining}</p>
                <p className="text-sm text-muted-foreground">de {student.quota} copias mensuales</p>
              </div>

              <Progress 
                value={usedPercentage} 
                className="h-4 w-full max-w-xs mx-auto"
              />

              <p className="text-sm text-muted-foreground">{status.message}</p>
            </div>
          </CardContent>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Copy className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{student.quota}</p>
                  <p className="text-sm text-muted-foreground">Cupo Total</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-destructive/10 flex items-center justify-center">
                  <TrendingDown className="h-5 w-5 text-destructive" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{student.used}</p>
                  <p className="text-sm text-muted-foreground">Utilizadas</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Movement History */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Historial de Movimientos
            </CardTitle>
            <CardDescription>Registro de tus copias utilizadas</CardDescription>
          </CardHeader>
          <CardContent>
            {student.movements.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Copy className="h-12 w-12 mx-auto mb-4 opacity-30" />
                <p>No hay movimientos registrados</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Fecha</TableHead>
                    <TableHead className="text-right">Cantidad</TableHead>
                    <TableHead>Tipo</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {student.movements.map((movement) => (
                    <TableRow key={movement.id}>
                      <TableCell className="font-medium">
                        {formatDate(movement.date)}
                      </TableCell>
                      <TableCell className="text-right">
                        <span className={movement.type === "uso" ? "text-destructive" : "text-success"}>
                          {movement.type === "uso" ? "-" : "+"}{movement.quantity}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge variant={movement.type === "uso" ? "secondary" : "default"}>
                          {movement.type === "uso" ? "Uso" : "Recarga"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Info Card */}
        <Card className="bg-muted/50">
          <CardContent className="pt-6">
            <div className="text-center space-y-2">
              <p className="text-sm text-muted-foreground">
                Tu cupo se renueva el primer día de cada mes.
              </p>
              <p className="text-xs text-muted-foreground">
                DNI: {student.dni} • UNSJ
              </p>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
