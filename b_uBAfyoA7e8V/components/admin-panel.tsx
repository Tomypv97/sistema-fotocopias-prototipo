"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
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
import { 
  Users, 
  Copy, 
  BarChart3, 
  LogOut, 
  Search, 
  Plus,
  Settings,
  TrendingUp,
  AlertTriangle,
  Printer,
  GraduationCap
} from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { useStudents } from "@/lib/students-context"
import { getCurrentMonth, careers, type Student } from "@/lib/mock-data"
import { toast } from "sonner"

export function AdminPanel() {
  const { user, logout } = useAuth()
  const { students, addCredits, getTotalStats } = useStudents()
  
  const [searchTerm, setSearchTerm] = useState("")
  const [careerFilter, setCareerFilter] = useState<string>("all")
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)
  const [creditAmount, setCreditAmount] = useState("")
  const [showCreditDialog, setShowCreditDialog] = useState(false)

  const stats = getTotalStats()

  const filteredStudents = students.filter((s) => {
    const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.dni.includes(searchTerm)
    const matchesCareer = careerFilter === "all" || s.career === careerFilter
    return matchesSearch && matchesCareer
  })

  // Calculate consumption by career
  const consumptionByCareer = careers.map((career) => {
    const careerStudents = students.filter((s) => s.career === career)
    const totalUsed = careerStudents.reduce((acc, s) => acc + s.used, 0)
    const studentCount = careerStudents.length
    return { career, totalUsed, studentCount }
  }).filter((c) => c.studentCount > 0).sort((a, b) => b.totalUsed - a.totalUsed)

  const handleOpenCreditDialog = (student: Student) => {
    setSelectedStudent(student)
    setCreditAmount("")
    setShowCreditDialog(true)
  }

  const handleAddCredits = () => {
    if (!selectedStudent) return
    
    const amount = parseInt(creditAmount)
    if (isNaN(amount) || amount <= 0) {
      toast.error("Ingrese una cantidad válida")
      return
    }
    
    const result = addCredits(selectedStudent.dni, amount)
    
    if (result.success) {
      toast.success(`Se agregaron ${amount} créditos a ${selectedStudent.name}`)
      setShowCreditDialog(false)
    } else {
      toast.error(result.error || "Error al agregar créditos")
    }
  }

  const getQuotaStatus = (student: Student) => {
    const remaining = student.quota - student.used
    const percentage = (remaining / student.quota) * 100
    
    if (percentage <= 10) return "destructive"
    if (percentage <= 30) return "secondary"
    return "default"
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
              <Settings className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-semibold">Panel de Administración</h1>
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
        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.totalStudents}</p>
                  <p className="text-sm text-muted-foreground">Estudiantes</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-lg bg-accent/10 flex items-center justify-center">
                  <Copy className="h-6 w-6 text-accent" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.totalUsed}</p>
                  <p className="text-sm text-muted-foreground">Copias Usadas</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-lg bg-success/10 flex items-center justify-center">
                  <TrendingUp className="h-6 w-6 text-success" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.totalStudents * 200}</p>
                  <p className="text-sm text-muted-foreground">Cupo Total</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-lg bg-warning/10 flex items-center justify-center">
                  <AlertTriangle className="h-6 w-6 text-warning" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.studentsWithLowQuota}</p>
                  <p className="text-sm text-muted-foreground">Cupo Bajo</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="students" className="space-y-4">
          <TabsList className="grid w-full grid-cols-2 max-w-md">
            <TabsTrigger value="students" className="gap-2">
              <Users className="h-4 w-4" />
              Estudiantes
            </TabsTrigger>
            <TabsTrigger value="reports" className="gap-2">
              <BarChart3 className="h-4 w-4" />
              Reportes
            </TabsTrigger>
          </TabsList>

          {/* Students Tab */}
          <TabsContent value="students" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Gestión de Estudiantes</CardTitle>
                <CardDescription>Administra los cupos y créditos de los estudiantes</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Buscar por nombre o DNI..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                  <Select value={careerFilter} onValueChange={setCareerFilter}>
                    <SelectTrigger className="w-full sm:w-[220px]">
                      <GraduationCap className="h-4 w-4 mr-2 text-muted-foreground" />
                      <SelectValue placeholder="Filtrar por carrera" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todas las carreras</SelectItem>
                      {careers.map((career) => (
                        <SelectItem key={career} value={career}>
                          {career}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Estudiante</TableHead>
                        <TableHead>DNI</TableHead>
                        <TableHead className="hidden md:table-cell">Carrera</TableHead>
                        <TableHead>Usadas</TableHead>
                        <TableHead>Disponibles</TableHead>
                        <TableHead>Estado</TableHead>
                        <TableHead className="text-right">Acciones</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredStudents.map((student) => (
                        <TableRow key={student.dni}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="h-8 w-8">
                                <AvatarImage src={student.avatar} alt={student.name} />
                                <AvatarFallback>{student.name.charAt(0)}</AvatarFallback>
                              </Avatar>
                              <span className="font-medium">{student.name}</span>
                            </div>
                          </TableCell>
                          <TableCell className="font-mono">{student.dni}</TableCell>
                          <TableCell className="hidden md:table-cell text-sm text-muted-foreground max-w-[180px] truncate">
                            {student.career}
                          </TableCell>
                          <TableCell>{student.used}</TableCell>
                          <TableCell className="font-semibold">
                            {student.quota - student.used}
                          </TableCell>
                          <TableCell>
                            <Badge variant={getQuotaStatus(student)}>
                              {Math.round(((student.quota - student.used) / student.quota) * 100)}%
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleOpenCreditDialog(student)}
                            >
                              <Plus className="h-4 w-4 mr-1" />
                              Créditos
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Reports Tab */}
          <TabsContent value="reports" className="space-y-4">
            {/* Career Consumption Report */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <GraduationCap className="h-5 w-5" />
                  Consumo por Carrera
                </CardTitle>
                <CardDescription>Total de copias utilizadas agrupadas por carrera</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {consumptionByCareer.map((item) => (
                    <div
                      key={item.career}
                      className="rounded-lg border p-4 space-y-2"
                    >
                      <p className="text-sm font-medium text-muted-foreground truncate" title={item.career}>
                        {item.career}
                      </p>
                      <p className="text-2xl font-bold">{item.totalUsed}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.studentCount} {item.studentCount === 1 ? "estudiante" : "estudiantes"}
                      </p>
                      <Progress 
                        value={(item.totalUsed / (item.studentCount * 200)) * 100} 
                        className="h-2" 
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Consumo por Estudiante</CardTitle>
                  <CardDescription>{getCurrentMonth()}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {students
                    .sort((a, b) => b.used - a.used)
                    .slice(0, 5)
                    .map((student) => (
                      <div key={student.dni} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Avatar className="h-6 w-6">
                              <AvatarImage src={student.avatar} alt={student.name} />
                              <AvatarFallback className="text-xs">
                                {student.name.charAt(0)}
                              </AvatarFallback>
                            </Avatar>
                            <span className="text-sm font-medium">{student.name}</span>
                          </div>
                          <span className="text-sm font-bold">{student.used} copias</span>
                        </div>
                        <Progress value={(student.used / student.quota) * 100} className="h-2" />
                      </div>
                    ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Resumen Mensual</CardTitle>
                  <CardDescription>{getCurrentMonth()}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Copias utilizadas</span>
                      <span className="font-medium">{stats.totalUsed}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Cupo total asignado</span>
                      <span className="font-medium">{stats.totalStudents * 200}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Porcentaje utilizado</span>
                      <span className="font-medium">
                        {Math.round((stats.totalUsed / (stats.totalStudents * 200)) * 100)}%
                      </span>
                    </div>
                  </div>

                  <div className="pt-4 border-t">
                    <div className="flex items-center gap-2 mb-3">
                      <Printer className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Distribución</span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="flex items-center gap-2">
                          <div className="h-3 w-3 rounded-full bg-success" />
                          Cupo disponible (+50%)
                        </span>
                        <span>{students.filter(s => ((s.quota - s.used) / s.quota) > 0.5).length}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="flex items-center gap-2">
                          <div className="h-3 w-3 rounded-full bg-warning" />
                          Cupo medio (30-50%)
                        </span>
                        <span>
                          {students.filter(s => {
                            const p = ((s.quota - s.used) / s.quota)
                            return p >= 0.3 && p <= 0.5
                          }).length}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="flex items-center gap-2">
                          <div className="h-3 w-3 rounded-full bg-destructive" />
                          Cupo bajo ({"<"}30%)
                        </span>
                        <span>{students.filter(s => ((s.quota - s.used) / s.quota) < 0.3).length}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>

      {/* Add Credits Dialog */}
      <Dialog open={showCreditDialog} onOpenChange={setShowCreditDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Agregar Créditos</DialogTitle>
            <DialogDescription>
              Asignar créditos adicionales al estudiante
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
                  <p className="text-sm text-muted-foreground">
                    Cupo actual: {selectedStudent.quota} | Disponible: {selectedStudent.quota - selectedStudent.used}
                  </p>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="credits">Cantidad de créditos</Label>
                <Input
                  id="credits"
                  type="number"
                  placeholder="Ej: 50"
                  value={creditAmount}
                  onChange={(e) => setCreditAmount(e.target.value)}
                  min="1"
                  className="h-12 text-lg"
                />
              </div>

              <div className="grid grid-cols-4 gap-2">
                {[10, 25, 50, 100].map((amount) => (
                  <Button
                    key={amount}
                    variant="outline"
                    onClick={() => setCreditAmount(amount.toString())}
                    className="h-10"
                  >
                    +{amount}
                  </Button>
                ))}
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreditDialog(false)}>
              Cancelar
            </Button>
            <Button onClick={handleAddCredits}>
              <Plus className="h-4 w-4 mr-2" />
              Agregar Créditos
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
