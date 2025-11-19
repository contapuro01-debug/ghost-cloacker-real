"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { User, Lock, Mail, Crown, Calendar, TrendingUp } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import Link from "next/link"

interface ProfileFormProps {
  user: {
    id: string
    email?: string
  }
}

export function ProfileForm({ user }: ProfileFormProps) {
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  
  // Estados da subscription
  const [subscription, setSubscription] = useState<{
    planType: string
    planExpiresAt: string
    isAdmin: boolean
    createdAt: string
  } | null>(null)
  const [subLoading, setSubLoading] = useState(true)

  // Buscar dados da subscription
  useEffect(() => {
    const loadSubscription = async () => {
      const supabase = createClient()
      const { data } = await supabase
        .from("user_subscriptions")
        .select("plan_type, plan_expires_at, is_admin, created_at")
        .eq("user_id", user.id)
        .single()

      if (data) {
        setSubscription({
          planType: data.plan_type || 'free',
          planExpiresAt: data.plan_expires_at,
          isAdmin: data.is_admin || false,
          createdAt: data.created_at
        })
      }
      setSubLoading(false)
    }
    loadSubscription()
  }, [user.id])

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setMessage(null)

    if (newPassword !== confirmPassword) {
      setMessage({ type: "error", text: "As senhas não coincidem" })
      setIsLoading(false)
      return
    }

    if (newPassword.length < 6) {
      setMessage({ type: "error", text: "A senha deve ter no mínimo 6 caracteres" })
      setIsLoading(false)
      return
    }

    try {
      const supabase = createClient()
      
      // Primeiro, verificar a senha atual
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: user.email!,
        password: currentPassword,
      })

      if (signInError) {
        throw new Error("Senha atual incorreta")
      }

      // Atualizar a senha
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      })

      if (updateError) throw updateError

      setMessage({ type: "success", text: "Senha atualizada com sucesso!" })
      setCurrentPassword("")
      setNewPassword("")
      setConfirmPassword("")
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Erro ao atualizar senha",
      })
    } finally {
      setIsLoading(false)
    }
  }

  // Funções auxiliares
  const getPlanName = () => {
    if (!subscription) return 'Carregando...'
    if (subscription.isAdmin) return 'Admin'
    
    const planNames: Record<string, string> = {
      free: 'Free Trial',
      mensal: 'Mensal',
      trimestral: 'Trimestral',
      anual: 'Anual',
    }
    
    return planNames[subscription.planType] || 'Free Trial'
  }

  const getExpirationDate = () => {
    if (!subscription?.planExpiresAt) return 'Não definido'
    
    const date = new Date(subscription.planExpiresAt)
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    })
  }

  const getDaysRemaining = () => {
    if (!subscription?.planExpiresAt) return 0
    
    const expiresAt = new Date(subscription.planExpiresAt)
    const now = new Date()
    const diffTime = expiresAt.getTime() - now.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    return diffDays > 0 ? diffDays : 0
  }

  const getMemberSince = () => {
    if (!subscription?.createdAt) return 'Recente'
    
    const date = new Date(subscription.createdAt)
    return date.toLocaleDateString('pt-BR', {
      month: 'long',
      year: 'numeric'
    })
  }

  const getPlanColor = () => {
    if (subscription?.isAdmin) return 'text-red-400 border-red-700 bg-red-900/20'
    
    switch (subscription?.planType) {
      case 'anual': return 'text-purple-400 border-purple-700 bg-purple-900/20'
      case 'trimestral': return 'text-blue-400 border-blue-700 bg-blue-900/20'
      case 'mensal': return 'text-green-400 border-green-700 bg-green-900/20'
      default: return 'text-slate-400 border-slate-700 bg-slate-900/20'
    }
  }

  return (
    <div className="space-y-6">
      {/* Card de Informações do Plano */}
      {!subLoading && subscription && (
        <Card className="border-slate-700 bg-slate-800/50">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Crown className="h-5 w-5 text-yellow-500" />
              Informações do Plano
            </CardTitle>
            <CardDescription>Detalhes da sua assinatura e benefícios</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Plano Atual */}
            <div className="space-y-2">
              <Label className="text-slate-200 text-sm">Plano Atual</Label>
              <div className={`px-4 py-3 rounded-lg border ${getPlanColor()} font-semibold text-lg`}>
                {getPlanName()}
              </div>
            </div>

            {/* Grid de Informações */}
            {!subscription.isAdmin && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {/* Data de Expiração */}
                <div className="space-y-2">
                  <Label className="text-slate-200 text-sm flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Data de Expiração
                  </Label>
                  <div className="px-4 py-2 bg-slate-900/50 border border-slate-600 rounded-lg text-white">
                    {getExpirationDate()}
                  </div>
                </div>

                {/* Dias Restantes */}
                <div className="space-y-2">
                  <Label className="text-slate-200 text-sm flex items-center gap-2">
                    <TrendingUp className="h-4 w-4" />
                    Dias Restantes
                  </Label>
                  <div className={`px-4 py-2 border rounded-lg font-semibold ${
                    getDaysRemaining() > 7 
                      ? 'bg-green-900/20 border-green-700 text-green-400' 
                      : getDaysRemaining() > 0 
                        ? 'bg-yellow-900/20 border-yellow-700 text-yellow-400'
                        : 'bg-red-900/20 border-red-700 text-red-400'
                  }`}>
                    {getDaysRemaining()} dias
                  </div>
                </div>
              </div>
            )}

            {/* Membro Desde */}
            <div className="space-y-2">
              <Label className="text-slate-200 text-sm">Membro desde</Label>
              <div className="px-4 py-2 bg-slate-900/50 border border-slate-600 rounded-lg text-white">
                {getMemberSince()}
              </div>
            </div>

            {/* Botão de Upgrade */}
            {!subscription.isAdmin && subscription.planType === 'free' && (
              <div className="pt-2">
                <Link href="/#pricing">
                  <Button className="w-full bg-purple-600 hover:bg-purple-700">
                    <Crown className="h-4 w-4 mr-2" />
                    Fazer Upgrade Agora
                  </Button>
                </Link>
              </div>
            )}

            {!subscription.isAdmin && subscription.planType !== 'free' && getDaysRemaining() < 7 && (
              <Alert className="border-yellow-700 bg-yellow-900/20">
                <AlertDescription className="text-yellow-400 text-sm">
                  ⚠️ Seu plano expira em breve! <Link href="/#pricing" className="underline font-semibold">Renove agora</Link>
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      )}

      <Card className="border-slate-700 bg-slate-800/50">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <User className="h-5 w-5" />
            Informações da Conta
          </CardTitle>
          <CardDescription>Visualize suas informações de conta</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="text-slate-200 flex items-center gap-2">
              <Mail className="h-4 w-4" />
              E-mail
            </Label>
            <Input
              type="email"
              value={user.email || ""}
              disabled
              className="bg-slate-900/50 border-slate-600 text-white"
            />
            <p className="text-xs text-slate-500">O e-mail não pode ser alterado</p>
          </div>
        </CardContent>
      </Card>

      <Card className="border-slate-700 bg-slate-800/50">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Lock className="h-5 w-5" />
            Alterar Senha
          </CardTitle>
          <CardDescription>Atualize sua senha de acesso</CardDescription>
        </CardHeader>
        <CardContent>
          {message && (
            <Alert
              className={`mb-4 ${
                message.type === "success"
                  ? "border-green-700 bg-green-900/20"
                  : "border-red-700 bg-red-900/20"
              }`}
            >
              <AlertDescription
                className={message.type === "success" ? "text-green-400" : "text-red-400"}
              >
                {message.text}
              </AlertDescription>
            </Alert>
          )}

          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="current-password" className="text-slate-200">
                Senha Atual
              </Label>
              <Input
                id="current-password"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="bg-slate-900/50 border-slate-600 text-white"
                required
                autoComplete="current-password"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="new-password" className="text-slate-200">
                Nova Senha
              </Label>
              <Input
                id="new-password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="bg-slate-900/50 border-slate-600 text-white"
                required
                autoComplete="new-password"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirm-password" className="text-slate-200">
                Confirmar Nova Senha
              </Label>
              <Input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="bg-slate-900/50 border-slate-600 text-white"
                required
                autoComplete="new-password"
              />
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#00ff9d] text-slate-900 hover:bg-[#00ff9d]/90"
            >
              {isLoading ? "Atualizando..." : "Atualizar Senha"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}