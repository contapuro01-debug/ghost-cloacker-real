"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Switch } from "@/components/ui/switch"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { UserPlus, Trash2, AlertCircle, CheckCircle2, Loader2, Crown, Edit } from "lucide-react"

interface User {
  id: string
  email: string
  cpf?: string
  plan_type: string
  plan_expires_at: string | null
  is_admin: boolean
  created_at: string
  max_campaigns?: number
  max_clicks_per_month?: number
}

// Função para formatar CPF com máscara
const formatCPF = (value: string) => {
  const numbers = value.replace(/\D/g, "").slice(0, 11)
  if (numbers.length <= 3) return numbers
  if (numbers.length <= 6) return `${numbers.slice(0, 3)}.${numbers.slice(3)}`
  if (numbers.length <= 9) return `${numbers.slice(0, 3)}.${numbers.slice(3, 6)}.${numbers.slice(6)}`
  return `${numbers.slice(0, 3)}.${numbers.slice(3, 6)}.${numbers.slice(6, 9)}-${numbers.slice(9)}`
}

// Função para validar CPF
const isValidCPF = (cpf: string) => {
  const numbers = cpf.replace(/\D/g, "")
  if (numbers.length !== 11) return false
  
  // Verificar se todos os dígitos são iguais
  if (/^(\d)\1{10}$/.test(numbers)) return false
  
  // Validar dígitos verificadores
  let sum = 0
  for (let i = 0; i < 9; i++) {
    sum += parseInt(numbers.charAt(i)) * (10 - i)
  }
  let digit = 11 - (sum % 11)
  if (digit >= 10) digit = 0
  if (digit !== parseInt(numbers.charAt(9))) return false
  
  sum = 0
  for (let i = 0; i < 10; i++) {
    sum += parseInt(numbers.charAt(i)) * (11 - i)
  }
  digit = 11 - (sum % 11)
  if (digit >= 10) digit = 0
  if (digit !== parseInt(numbers.charAt(10))) return false
  
  return true
}

// Função para ocultar parcialmente o CPF (privacidade)
const maskCPF = (cpf: string) => {
  if (!cpf) return "N/A"
  const numbers = cpf.replace(/\D/g, "")
  if (numbers.length !== 11) return cpf
  return `${numbers.slice(0, 3)}.***.***.${numbers.slice(9)}`
}

export function AdminUsersList() {
  const router = useRouter()
  const [users, setUsers] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isCreating, setIsCreating] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)

  const [newUser, setNewUser] = useState({
    email: "",
    password: "",
    cpf: "",
    planType: "mensal",
    durationDays: 30,
    isAdmin: false,
  })

  const [editUser, setEditUser] = useState({
    email: "",
    password: "",
    cpf: "",
    planType: "mensal",
    durationDays: 30,
    maxCampaigns: 10,
    maxClicksPerMonth: 50000,
    isAdmin: false,
  })

  const [cpfValidation, setCpfValidation] = useState<{
    isValid: boolean
    message: string
    isChecking: boolean
  }>({ isValid: false, message: "", isChecking: false })

  const [editCpfValidation, setEditCpfValidation] = useState<{
    isValid: boolean
    message: string
    isChecking: boolean
  }>({ isValid: false, message: "", isChecking: false })

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      const response = await fetch("/api/admin/users")
      
      // Se retornar 401, redirecionar para login
      if (response.status === 401) {
        console.error("[AdminUsersList] Unauthorized - redirecting to login")
        setMessage({ 
          type: "error", 
          text: "Sessão expirada. Redirecionando para login..." 
        })
        setTimeout(() => router.push("/auth/login"), 2000)
        return
      }
      
      // Se retornar 403, usuário não é admin
      if (response.status === 403) {
        console.error("[AdminUsersList] Forbidden - not admin")
        setMessage({ 
          type: "error", 
          text: "Acesso negado. Você não tem permissão de administrador." 
        })
        setTimeout(() => router.push("/dashboard"), 2000)
        return
      }
      
      const data = await response.json()
      setUsers(data.users || [])
    } catch (error) {
      console.error("[AdminUsersList] Error fetching users:", error)
      setMessage({ 
        type: "error", 
        text: "Erro ao carregar usuários. Tente novamente." 
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleCPFChange = async (value: string) => {
    const formatted = formatCPF(value)
    setNewUser({ ...newUser, cpf: formatted })
    
    const numbers = formatted.replace(/\D/g, "")
    
    if (numbers.length < 11) {
      setCpfValidation({ isValid: false, message: "", isChecking: false })
      return
    }
    
    if (!isValidCPF(numbers)) {
      setCpfValidation({ 
        isValid: false, 
        message: "CPF inválido", 
        isChecking: false 
      })
      return
    }
    
    setCpfValidation({ isValid: false, message: "", isChecking: true })
    
    try {
      const response = await fetch("/api/auth/check-cpf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cpf: numbers }),
      })
      
      const data = await response.json()
      
      if (data.exists) {
        setCpfValidation({ 
          isValid: false, 
          message: "CPF já cadastrado no sistema", 
          isChecking: false 
        })
      } else {
        setCpfValidation({ 
          isValid: true, 
          message: "CPF válido e disponível", 
          isChecking: false 
        })
      }
    } catch (err) {
      console.error("Erro ao verificar CPF:", err)
      setCpfValidation({ 
        isValid: false, 
        message: "Erro ao verificar CPF. Tente novamente.", 
        isChecking: false 
      })
    }
  }

  const handleEditCPFChange = async (value: string, originalUserId: string) => {
    const formatted = formatCPF(value)
    setEditUser({ ...editUser, cpf: formatted })
    
    const numbers = formatted.replace(/\D/g, "")
    
    if (numbers.length < 11) {
      setEditCpfValidation({ isValid: false, message: "", isChecking: false })
      return
    }
    
    if (!isValidCPF(numbers)) {
      setEditCpfValidation({ 
        isValid: false, 
        message: "CPF inválido", 
        isChecking: false 
      })
      return
    }
    
    setEditCpfValidation({ isValid: false, message: "", isChecking: true })
    
    try {
      const response = await fetch("/api/auth/check-cpf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cpf: numbers }),
      })
      
      const data = await response.json()
      
      // Verificar se o CPF pertence ao próprio usuário sendo editado
      if (data.exists) {
        const userWithCpf = users.find(u => u.cpf?.replace(/\D/g, '') === numbers)
        if (userWithCpf && userWithCpf.id === originalUserId) {
          setEditCpfValidation({ 
            isValid: true, 
            message: "CPF válido (mesmo usuário)", 
            isChecking: false 
          })
        } else {
          setEditCpfValidation({ 
            isValid: false, 
            message: "CPF já cadastrado em outro usuário", 
            isChecking: false 
          })
        }
      } else {
        setEditCpfValidation({ 
          isValid: true, 
          message: "CPF válido e disponível", 
          isChecking: false 
        })
      }
    } catch (err) {
      console.error("Erro ao verificar CPF:", err)
      setEditCpfValidation({ 
        isValid: false, 
        message: "Erro ao verificar CPF. Tente novamente.", 
        isChecking: false 
      })
    }
  }

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsCreating(true)
    setMessage(null)

    const cpfNumbers = newUser.cpf.replace(/\D/g, "")
    if (!isValidCPF(cpfNumbers)) {
      setMessage({ type: "error", text: "CPF inválido" })
      setIsCreating(false)
      return
    }
    
    if (!cpfValidation.isValid) {
      setMessage({ type: "error", text: "Aguarde a validação do CPF ou corrija os erros" })
      setIsCreating(false)
      return
    }

    try {
      const response = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newUser,
          cpf: cpfNumbers,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Falha ao criar usuário")
      }

      setMessage({ type: "success", text: "Usuário criado com sucesso!" })
      setNewUser({ email: "", password: "", cpf: "", planType: "mensal", durationDays: 30, isAdmin: false })
      setCpfValidation({ isValid: false, message: "", isChecking: false })
      setDialogOpen(false)
      fetchUsers()
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Erro ao criar usuário" })
    } finally {
      setIsCreating(false)
    }
  }

  const handleOpenEdit = (user: User) => {
    setEditingUser(user)
    
    // Calcular dias restantes
    let daysRemaining = 30
    if (user.plan_expires_at) {
      const expiryDate = new Date(user.plan_expires_at)
      const today = new Date()
      const diffTime = expiryDate.getTime() - today.getTime()
      daysRemaining = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)))
    }

    setEditUser({
      email: user.email,
      password: "",
      cpf: formatCPF(user.cpf || ""),
      planType: user.plan_type,
      durationDays: daysRemaining,
      maxCampaigns: user.max_campaigns || 10,
      maxClicksPerMonth: user.max_clicks_per_month || 50000,
      isAdmin: user.is_admin,
    })
    
    // Se já tem CPF válido, marcar como válido
    if (user.cpf && isValidCPF(user.cpf)) {
      setEditCpfValidation({ 
        isValid: true, 
        message: "CPF atual do usuário", 
        isChecking: false 
      })
    } else {
      setEditCpfValidation({ isValid: false, message: "", isChecking: false })
    }
    
    setEditDialogOpen(true)
  }

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingUser) return
    
    setIsEditing(true)
    setMessage(null)

    const cpfNumbers = editUser.cpf.replace(/\D/g, "")
    if (cpfNumbers.length === 11 && !isValidCPF(cpfNumbers)) {
      setMessage({ type: "error", text: "CPF inválido" })
      setIsEditing(false)
      return
    }
    
    if (cpfNumbers.length === 11 && !editCpfValidation.isValid) {
      setMessage({ type: "error", text: "Aguarde a validação do CPF ou corrija os erros" })
      setIsEditing(false)
      return
    }

    try {
      const updateData: any = {
        planType: editUser.planType,
        durationDays: editUser.durationDays,
        maxCampaigns: editUser.maxCampaigns,
        maxClicksPerMonth: editUser.maxClicksPerMonth,
        isAdmin: editUser.isAdmin,
      }

      // Só enviar email se foi alterado
      if (editUser.email !== editingUser.email) {
        updateData.email = editUser.email
      }

      // Só enviar senha se foi preenchida
      if (editUser.password) {
        updateData.password = editUser.password
      }

      // Só enviar CPF se foi alterado
      if (cpfNumbers && cpfNumbers !== editingUser.cpf?.replace(/\D/g, "")) {
        updateData.cpf = cpfNumbers
      }

      const response = await fetch(`/api/admin/users/${editingUser.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updateData),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Falha ao atualizar usuário")
      }

      setMessage({ type: "success", text: "Usuário atualizado com sucesso!" })
      setEditDialogOpen(false)
      setEditingUser(null)
      setEditCpfValidation({ isValid: false, message: "", isChecking: false })
      fetchUsers()
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Erro ao atualizar usuário" })
    } finally {
      setIsEditing(false)
    }
  }

  const handleDeleteUser = async (userId: string) => {
    if (!confirm("Tem certeza que deseja deletar este usuário?")) return

    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: "DELETE",
      })

      if (!response.ok) throw new Error("Falha ao deletar usuário")

      setMessage({ type: "success", text: "Usuário deletado com sucesso!" })
      fetchUsers()
    } catch (error) {
      setMessage({ type: "error", text: "Erro ao deletar usuário" })
    }
  }

  const formatDate = (date: string | null) => {
    if (!date) return "N/A"
    return new Date(date).toLocaleDateString("pt-BR")
  }

  const isExpired = (date: string | null) => {
    if (!date) return true
    return new Date(date) < new Date()
  }

  const isCPFComplete = newUser.cpf.replace(/\D/g, "").length === 11
  const isEditCPFComplete = editUser.cpf.replace(/\D/g, "").length === 11

  if (isLoading) {
    return <div className="text-white">Carregando...</div>
  }

  return (
    <div className="space-y-6">
      {message && (
        <Alert
          className={message.type === "success" ? "border-green-700 bg-green-900/20" : "border-red-700 bg-red-900/20"}
        >
          <AlertDescription className={message.type === "success" ? "text-green-400" : "text-red-400"}>
            {message.text}
          </AlertDescription>
        </Alert>
      )}

      <Card className="border-slate-700 bg-slate-800/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-white">Usuários do Sistema</CardTitle>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-[#00ff9d] text-slate-900 hover:bg-[#00ff9d]/90">
                  <UserPlus className="h-4 w-4 mr-2" />
                  Criar Usuário
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-slate-800 border-slate-700 max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="text-white">Criar Novo Usuário</DialogTitle>
                  <DialogDescription className="text-slate-400">
                    Preencha os dados abaixo para criar um novo usuário no sistema.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleCreateUser} className="space-y-4">
                  <div className="grid gap-2">
                    <Label htmlFor="email" className="text-slate-200">
                      Email
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={newUser.email}
                      onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                      className="bg-slate-900/50 border-slate-600 text-white"
                      required
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="cpf" className="text-slate-200">
                      CPF
                    </Label>
                    <div className="relative">
                      <Input
                        id="cpf"
                        type="text"
                        placeholder="000.000.000-00"
                        value={newUser.cpf}
                        onChange={(e) => handleCPFChange(e.target.value)}
                        className="bg-slate-900/50 border-slate-600 text-white pr-10"
                        maxLength={14}
                        required
                      />
                      {cpfValidation.isChecking && (
                        <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-blue-400" />
                      )}
                      {!cpfValidation.isChecking && isCPFComplete && cpfValidation.isValid && (
                        <CheckCircle2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-green-400" />
                      )}
                      {!cpfValidation.isChecking && isCPFComplete && !cpfValidation.isValid && cpfValidation.message && (
                        <AlertCircle className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-red-400" />
                      )}
                    </div>
                    {cpfValidation.message && (
                      <p className={`text-xs ${cpfValidation.isValid ? "text-green-400" : "text-red-400"}`}>
                        {cpfValidation.message}
                      </p>
                    )}
                    <p className="text-xs text-slate-400">
                      Cada CPF pode ter apenas uma conta no sistema
                    </p>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="password" className="text-slate-200">
                      Senha
                    </Label>
                    <Input
                      id="password"
                      type="password"
                      value={newUser.password}
                      onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                      className="bg-slate-900/50 border-slate-600 text-white"
                      required
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="planType" className="text-slate-200">
                      Tipo de Plano
                    </Label>
                    <Select
                      value={newUser.planType}
                      onValueChange={(value) => setNewUser({ ...newUser, planType: value })}
                    >
                      <SelectTrigger className="bg-slate-900/50 border-slate-600 text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-800 border-slate-700">
                        <SelectItem value="free">Free Trial (3 dias)</SelectItem>
                        <SelectItem value="mensal">Mensal</SelectItem>
                        <SelectItem value="trimestral">Trimestral</SelectItem>
                        <SelectItem value="anual">Anual</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="durationDays" className="text-slate-200">
                      Duração (dias)
                    </Label>
                    <Input
                      id="durationDays"
                      type="number"
                      value={newUser.durationDays}
                      onChange={(e) => setNewUser({ ...newUser, durationDays: Number.parseInt(e.target.value) })}
                      className="bg-slate-900/50 border-slate-600 text-white"
                      required
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-lg border border-yellow-700 bg-yellow-900/20">
                    <div className="flex items-center gap-3">
                      <Crown className="h-5 w-5 text-yellow-400" />
                      <div>
                        <Label htmlFor="isAdmin" className="text-slate-200 cursor-pointer">
                          Usuário Administrador
                        </Label>
                        <p className="text-xs text-slate-400">Concede acesso total e ilimitado ao sistema</p>
                      </div>
                    </div>
                    <Switch
                      id="isAdmin"
                      checked={newUser.isAdmin}
                      onCheckedChange={(checked) => setNewUser({ ...newUser, isAdmin: checked })}
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={isCreating || !cpfValidation.isValid || cpfValidation.isChecking}
                    className="w-full bg-[#00ff9d] text-slate-900 hover:bg-[#00ff9d]/90 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isCreating ? "Criando..." : "Criar Usuário"}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="border-slate-700">
                <TableHead className="text-slate-300">Email</TableHead>
                <TableHead className="text-slate-300">CPF</TableHead>
                <TableHead className="text-slate-300">Plano</TableHead>
                <TableHead className="text-slate-300">Expira em</TableHead>
                <TableHead className="text-slate-300">Tipo</TableHead>
                <TableHead className="text-slate-300">Status</TableHead>
                <TableHead className="text-slate-300">Criado em</TableHead>
                <TableHead className="text-slate-300">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id} className="border-slate-700">
                  <TableCell className="text-white">{user.email}</TableCell>
                  <TableCell className="text-slate-300 font-mono text-sm">{maskCPF(user.cpf || "")}</TableCell>
                  <TableCell className="text-slate-300">{user.plan_type}</TableCell>
                  <TableCell className="text-slate-300">{formatDate(user.plan_expires_at)}</TableCell>
                  <TableCell>
                    {user.is_admin ? (
                      <span className="px-2 py-1 rounded-full text-xs bg-yellow-900/30 text-yellow-400 border border-yellow-700 flex items-center gap-1 w-fit">
                        <Crown className="h-3 w-3" />
                        Admin
                      </span>
                    ) : (
                      <span className="px-2 py-1 rounded-full text-xs bg-blue-900/30 text-blue-400 border border-blue-700">
                        Normal
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    {user.is_admin ? (
                      <span className="px-2 py-1 rounded-full text-xs bg-green-900/30 text-green-400 border border-green-700">
                        Ativo
                      </span>
                    ) : isExpired(user.plan_expires_at) ? (
                      <span className="px-2 py-1 rounded-full text-xs bg-red-900/30 text-red-400 border border-red-700">
                        Expirado
                      </span>
                    ) : (
                      <span className="px-2 py-1 rounded-full text-xs bg-green-900/30 text-green-400 border border-green-700">
                        Ativo
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-slate-300">{formatDate(user.created_at)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleOpenEdit(user)}
                        className="text-blue-400 hover:text-blue-300 hover:bg-blue-900/20"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteUser(user.id)}
                        className="text-red-400 hover:text-red-300 hover:bg-red-900/20"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Edit User Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="bg-slate-800 border-slate-700 max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white">Editar Usuário</DialogTitle>
            <DialogDescription className="text-slate-400">
              Altere os dados do usuário abaixo. Campos vazios não serão alterados.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUpdateUser} className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-email" className="text-slate-200">
                Email
              </Label>
              <Input
                id="edit-email"
                type="email"
                value={editUser.email}
                onChange={(e) => setEditUser({ ...editUser, email: e.target.value })}
                className="bg-slate-900/50 border-slate-600 text-white"
                required
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="edit-cpf" className="text-slate-200">
                CPF
              </Label>
              <div className="relative">
                <Input
                  id="edit-cpf"
                  type="text"
                  placeholder="000.000.000-00"
                  value={editUser.cpf}
                  onChange={(e) => handleEditCPFChange(e.target.value, editingUser?.id || "")}
                  className="bg-slate-900/50 border-slate-600 text-white pr-10"
                  maxLength={14}
                  required
                />
                {editCpfValidation.isChecking && (
                  <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-blue-400" />
                )}
                {!editCpfValidation.isChecking && isEditCPFComplete && editCpfValidation.isValid && (
                  <CheckCircle2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-green-400" />
                )}
                {!editCpfValidation.isChecking && isEditCPFComplete && !editCpfValidation.isValid && editCpfValidation.message && (
                  <AlertCircle className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-red-400" />
                )}
              </div>
              {editCpfValidation.message && (
                <p className={`text-xs ${editCpfValidation.isValid ? "text-green-400" : "text-red-400"}`}>
                  {editCpfValidation.message}
                </p>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="edit-password" className="text-slate-200">
                Nova Senha (opcional)
              </Label>
              <Input
                id="edit-password"
                type="password"
                placeholder="Deixe vazio para não alterar"
                value={editUser.password}
                onChange={(e) => setEditUser({ ...editUser, password: e.target.value })}
                className="bg-slate-900/50 border-slate-600 text-white"
              />
              <p className="text-xs text-slate-400">
                Deixe em branco se não quiser alterar a senha
              </p>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="edit-planType" className="text-slate-200">
                Tipo de Plano
              </Label>
              <Select
                value={editUser.planType}
                onValueChange={(value) => setEditUser({ ...editUser, planType: value })}
              >
                <SelectTrigger className="bg-slate-900/50 border-slate-600 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  <SelectItem value="free">Free Trial</SelectItem>
                  <SelectItem value="mensal">Mensal</SelectItem>
                  <SelectItem value="trimestral">Trimestral</SelectItem>
                  <SelectItem value="anual">Anual</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="edit-durationDays" className="text-slate-200">
                Duração (dias restantes)
              </Label>
              <Input
                id="edit-durationDays"
                type="number"
                value={editUser.durationDays}
                onChange={(e) => setEditUser({ ...editUser, durationDays: Number.parseInt(e.target.value) })}
                className="bg-slate-900/50 border-slate-600 text-white"
                required
                min="0"
              />
              <p className="text-xs text-slate-400">
                Quantidade de dias que serão adicionados a partir de hoje
              </p>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="edit-maxCampaigns" className="text-slate-200">
                Limite de Campanhas
              </Label>
              <Input
                id="edit-maxCampaigns"
                type="number"
                value={editUser.maxCampaigns}
                onChange={(e) => setEditUser({ ...editUser, maxCampaigns: Number.parseInt(e.target.value) })}
                className="bg-slate-900/50 border-slate-600 text-white"
                required
                min="-1"
              />
              <p className="text-xs text-slate-400">
                Use -1 para ilimitado
              </p>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="edit-maxClicks" className="text-slate-200">
                Limite de Cliques por Mês
              </Label>
              <Input
                id="edit-maxClicks"
                type="number"
                value={editUser.maxClicksPerMonth}
                onChange={(e) => setEditUser({ ...editUser, maxClicksPerMonth: Number.parseInt(e.target.value) })}
                className="bg-slate-900/50 border-slate-600 text-white"
                required
                min="-1"
              />
              <p className="text-xs text-slate-400">
                Use -1 para ilimitado
              </p>
            </div>

            <div className="flex items-center justify-between p-4 rounded-lg border border-yellow-700 bg-yellow-900/20">
              <div className="flex items-center gap-3">
                <Crown className="h-5 w-5 text-yellow-400" />
                <div>
                  <Label htmlFor="edit-isAdmin" className="text-slate-200 cursor-pointer">
                    Usuário Administrador
                  </Label>
                  <p className="text-xs text-slate-400">Concede acesso total e ilimitado ao sistema</p>
                </div>
              </div>
              <Switch
                id="edit-isAdmin"
                checked={editUser.isAdmin}
                onCheckedChange={(checked) => setEditUser({ ...editUser, isAdmin: checked })}
              />
            </div>

            <Button
              type="submit"
              disabled={isEditing || (isEditCPFComplete && !editCpfValidation.isValid) || editCpfValidation.isChecking}
              className="w-full bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isEditing ? "Salvando..." : "Salvar Alterações"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}