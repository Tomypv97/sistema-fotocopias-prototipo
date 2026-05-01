"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Search, Printer, LogOut, AlertCircle, Check, X, Copy, User } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { useStudents } from "@/lib/students-context"
import { formatDate, type Student } from "@/lib/mock-data"
import { toast } from "sonner"

export function OperatorPanel() {
  const { user, logout } = useAuth()
  const { findStudent, registerCopies } = useStudents()
  
  const [searchDni, setSearchDni] = useState("")
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)
  const [copyQuantity, setCopyQuantity] = useState("")
  const [searchError, setSearchError] = useState("")
  const [showConfirmDialog, setShowConfirmDialog] = useState(false)

  const handleSearch = () => {
    setSearchError("")
    setSelectedStudent(null)
    
    if (!searchDni.trim()) {
      setSearchError("Ingrese un DNI")
      return
    }
    
    const student = findStudent(searchDni.trim())
    
    if (!student) {
      setSearchError("DNI no encontrado en el sistema")
      return
    }
    
    setSelectedStudent(student)
    setCopyQuantity("")
  }

  const handleQuickAdd = (amount: number) => {
    const current = parseInt(copyQuantity) || 0
    setCopyQuantity((current + amount).toString())
  }

  const handleConfirmCopies = () => {
    if (!selectedStudent || !copyQuantity) return
    
    const quantity = parseInt(copyQuantity)
    if (isNaN(quantity) || quantity <= 0) {
      toast.error("Ingrese una cantidad válida")
      return
    }
    
    const remaining = selectedStudent.quota - selectedStudent.used
    if (quantity > remaining) {
      toast.error(`Cupo insuficiente. Disponible: ${remaining} copias`)
      return
    }
    
    setShowConfirmDialog(true)
  }

  const handleRegister = () => {
    if (!selectedStudent || !user) return
    
    const quantity = parseInt(copyQuantity)
    const result = registerCopies(selectedStudent.dni, quantity, user.name)
    
    if (result.success) {
      toast.success(`Se registraron ${quantity} copias correctamente`)
      // Refresh student data
      const updatedStudent = findStudent(selectedStudent.dni)
      setSelectedStudent(updatedStudent || null)
      setCopyQuantity("")
    } else {
      toast.error(result.error || "Error al registrar copias")
    }
    
    setShowConfirmDialog(false)
  }

  const getQuotaStatus = (student: Student) => {
    const remaining = student.quota - student.used
    const percentage = (remaining / student.quota) * 100
    
    if (percentage <= 10) return { color: "bg-destructive", text: "text-destructive", status: "Crítico" }
    if (percentage <= 30) return { color: "bg-warning", text: "text-warning-foreground", status: "Bajo" }
    return { color: "bg-success", text: "text-success", status: "Disponible" }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
              <Printer className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-semibold">Panel del Fotocopiador</h1>
              <p className="text-sm text-muted-foreground">UNSJ - Sistema de Fotocopias</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Avatar className="h-8 w-8">
                <AvatarImage src={user?.avatar} alt={user?.name} />
                <AvatarFallback>{user?.name?.charAt(0)}</AvatarFallback>
              </Avatar>
              <span className="text-sm font-medium hidden sm:inline">{user?.name}</span>
            </div>
            <Button variant="ghost" size="icon" onClick={logout}>
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 space-y-6">
        {/* Search Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              Buscar Estudiante
            </CardTitle>
            <CardDescription>Ingrese el DNI del estudiante para consultar su cupo</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-3">
              <Input
                type="text"
                placeholder="DNI del estudiante"
                value={searchDni}
                onChange={(e) => setSearchDni(e.target.value.replace(/\D/g, ""))}
                maxLength={8}
                className="h-12 text-lg max-w-xs"
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              />
              <Button onClick={handleSearch} className="h-12 px-6">
                <Search className="h-5 w-5 mr-2" />
                Buscar
              </Button>
            </div>
            
            {searchError && (
              <Alert variant="destructive" className="mt-4">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{searchError}</AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* Student Info and Registration */}
        {selectedStudent && (
          <div className="grid gap-6 md:grid-cols-2">
            {/* Student Card */}
            <Card>
              <CardHeader>
                <CardTitle>Información del Estudiante</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center gap-4">
                  <Avatar className="h-20 w-20">
                    <AvatarImage src={selectedStudent.avatar} alt={selectedStudent.name} />
                    <AvatarFallback className="text-2xl">
                      {selectedStudent.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="text-xl font-semibold">{selectedStudent.name}</h3>
                    <p className="text-sm text-muted-foreground">{selectedStudent.career}</p>
                    <p className="text-muted-foreground">DNI: {selectedStudent.dni}</p>
                    <Badge
                      className={`mt-2 ${getQuotaStatus(selectedStudent).color}`}
                    >
                      {getQuotaStatus(selectedStudent).status}
                    </Badge>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Cupo mensual</span>
                    <span className="font-medium">{selectedStudent.quota} copias</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Utilizadas</span>
                    <span className="font-medium">{selectedStudent.used} copias</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold">
                    <span>Disponibles</span>
                    <span className={getQuotaStatus(selectedStudent).text}>
                      {selectedStudent.quota - selectedStudent.used} copias
                    </span>
                  </div>
                  <Progress
                    value={(selectedStudent.used / selectedStudent.quota) * 100}
                    className="h-3"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Copy Registration */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Copy className="h-5 w-5" />
                  Registrar Copias
                </CardTitle>
                <CardDescription>Ingrese la cantidad de copias a descontar</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="quantity">Cantidad de copias</Label>
                  <Input
                    id="quantity"
                    type="number"
                    placeholder="0"
                    value={copyQuantity}
                    onChange={(e) => setCopyQuantity(e.target.value)}
                    min="1"
                    max={selectedStudent.quota - selectedStudent.used}
                    className="h-14 text-2xl text-center font-bold"
                  />
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {[1, 5, 10, 20].map((amount) => (
                    <Button
                      key={amount}
                      variant="outline"
                      onClick={() => handleQuickAdd(amount)}
                      className="h-12"
                    >
                      +{amount}
                    </Button>
                  ))}
                </div>

                <Button
                  onClick={handleConfirmCopies}
                  className="w-full h-14 text-lg font-medium"
                  disabled={!copyQuantity || parseInt(copyQuantity) <= 0}
                >
                  <Check className="h-5 w-5 mr-2" />
                  Registrar Copias
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Recent Movements */}
        {selectedStudent && selectedStudent.movements.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Historial Reciente</CardTitle>
              <CardDescription>Últimos movimientos del estudiante</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Fecha</TableHead>
                    <TableHead>Cantidad</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead className="hidden sm:table-cell">Operador</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {selectedStudent.movements.slice(0, 5).map((movement) => (
                    <TableRow key={movement.id}>
                      <TableCell>{formatDate(movement.date)}</TableCell>
                      <TableCell className="font-medium">
                        {movement.type === "uso" ? "-" : "+"}{movement.quantity}
                      </TableCell>
                      <TableCell>
                        <Badge variant={movement.type === "uso" ? "secondary" : "default"}>
                          {movement.type === "uso" ? "Uso" : "Recarga"}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell text-muted-foreground">
                        {movement.operator || "-"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </main>

      {/* Confirmation Dialog */}
      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar Registro</DialogTitle>
            <DialogDescription>
              ¿Está seguro que desea registrar las siguientes copias?
            </DialogDescription>
          </DialogHeader>
          
          {selectedStudent && (
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarImage src={selectedStudent.avatar} alt={selectedStudent.name} />
                  <AvatarFallback>{selectedStudent.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">{selectedStudent.name}</p>
                  <p className="text-sm text-muted-foreground">DNI: {selectedStudent.dni}</p>
                </div>
              </div>
              
              <div className="rounded-lg bg-muted p-4 space-y-2">
                <div className="flex justify-between">
                  <span>Copias a descontar</span>
                  <span className="font-bold text-lg">-{copyQuantity}</span>
                </div>
                <div className="flex justify-between">
                  <span>Saldo actual</span>
                  <span>{selectedStudent.quota - selectedStudent.used}</span>
                </div>
                <hr className="border-border" />
                <div className="flex justify-between font-bold">
                  <span>Saldo final</span>
                  <span className="text-success">
                    {selectedStudent.quota - selectedStudent.used - parseInt(copyQuantity || "0")}
                  </span>
                </div>
              </div>
            </div>
          )}
          
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowConfirmDialog(false)}>
              <X className="h-4 w-4 mr-2" />
              Cancelar
            </Button>
            <Button onClick={handleRegister}>
              <Check className="h-4 w-4 mr-2" />
              Confirmar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
