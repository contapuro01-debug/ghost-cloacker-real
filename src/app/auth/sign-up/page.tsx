"use client"

import type React from "react"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { AlertCircle, CheckCircle2, Loader2, Shield, CreditCard, Sparkles, User, Mail, Lock, FileText } from "lucide-react"
import Image from "next/image"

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

export default function SignUpPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [fullName, setFullName] = useState("")
  const [cpf, setCpf] = useState("")
  const [cpfValidation, setCpfValidation] = useState<{
    isValid: boolean
    message: string
    isChecking: boolean
  }>({ isValid: false, message: "", isChecking: false })
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleCPFChange = async (value: string) => {
    const formatted = formatCPF(value)
    setCpf(formatted)
    
    const numbers = formatted.replace(/\D/g, "")
    
    // Reset validation se CPF incompleto
    if (numbers.length < 11) {
      setCpfValidation({ isValid: false, message: "", isChecking: false })
      return
    }
    
    // Validar formato
    if (!isValidCPF(numbers)) {
      setCpfValidation({ 
        isValid: false, 
        message: "CPF inválido", 
        isChecking: false 
      })
      return
    }
    
    // Verificar se CPF já existe no banco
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
          message: "CPF já cadastrado. Use outro CPF ou faça login.", 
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

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)
    setError(null)

    // Validações finais
    const cpfNumbers = cpf.replace(/\D/g, "")
    if (!isValidCPF(cpfNumbers)) {
      setError("CPF inválido")
      setIsLoading(false)
      return
    }
    
    if (!cpfValidation.isValid) {
      setError("Aguarde a validação do CPF ou corrija os erros")
      setIsLoading(false)
      return
    }

    try {
      // 1. Criar conta no Supabase Auth
      const { error: signUpError, data } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/confirm`,
          data: {
            full_name: fullName,
            cpf: cpfNumbers,
          },
        },
      })
      
      if (signUpError) throw signUpError
      
      // 2. Criar registro em user_subscriptions com CPF
      if (data.user) {
        const response = await fetch("/api/auth/create-subscription", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            user_id: data.user.id,
            cpf: cpfNumbers,
          }),
        })
        
        if (!response.ok) {
          const errorData = await response.json()
          throw new Error(errorData.error || "Erro ao criar assinatura")
        }
      }
      
      // ✅ 3. Fazer login automático após criar conta (sem confirmação de email)
      const { error: loginError } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      
      if (loginError) {
        console.error("Erro ao fazer login automático:", loginError)
        // Se falhar o login automático, redireciona para verificar email
        router.push("/auth/check-email")
        return
      }
      
      // ✅ 4. Redirecionar direto para dashboard (usuário já está autenticado)
      router.push("/dashboard")
      
    } catch (error: unknown) {
      console.error("Erro no cadastro:", error)
      setError(error instanceof Error ? error.message : "Ocorreu um erro ao criar a conta")
    } finally {
      setIsLoading(false)
    }
  }

  const isCPFComplete = cpf.replace(/\D/g, "").length === 11

  return (
    <div className="flex min-h-screen w-full items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      {/* Background OTIMIZADO - Igual ao Login */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-15"
        style={{
          backgroundImage: "url('https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/render/image/public/document-uploads/FUNDO-SITE-CLOAKER-1762361644494.webp?width=800&height=800&resize=contain')"
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-br from-background via-background/98 to-background" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff06_1px,transparent_1px),linear-gradient(to_bottom,#ffffff06_1px,transparent_1px)] bg-[size:24px_24px]" />

      <div className="relative w-full max-w-md z-10">
        {/* Logo - Melhorado */}
        <Link href="/" className="flex flex-col items-center justify-center mb-6 group">
          <div className="relative mb-3">
            <div className="absolute inset-0 rounded-full bg-primary/20 blur-xl" />
            <Image 
              src="https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/render/image/public/document-uploads/Black-and-Red-Panda-Mascot-E-Sports-Gaming-Logo-2-1762361639970.png?width=80&height=80&resize=contain"
              alt="Ghost Logo"
              width={64}
              height={64}
              className="w-16 h-16 object-contain relative z-10 transition-transform group-hover:scale-105"
              priority
            />
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-black tracking-tight text-foreground">GHOST</h1>
            <p className="text-xs text-primary font-bold">Cloaking & Tracking</p>
          </div>
        </Link>

        <Card className="border-primary/20 bg-card/95 backdrop-blur-xl shadow-2xl shadow-primary/10">
          <CardHeader className="space-y-3 text-center pb-6">
            <div className="space-y-1">
              <CardTitle className="text-3xl font-black tracking-tight">Criar Conta</CardTitle>
              <CardDescription className="text-base">
                Comece a proteger suas campanhas hoje
              </CardDescription>
            </div>
            
            {/* Aviso de 3 dias grátis - DESTAQUE MELHORADO */}
            <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-green-500/10 via-emerald-500/10 to-green-500/10 border border-green-500/30 p-4 shadow-lg">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-green-500/5 to-transparent" />
              <div className="relative space-y-2">
                <div className="flex items-center justify-center gap-2">
                  <div className="flex items-center justify-center h-8 w-8 rounded-full bg-green-500/20">
                    <CreditCard className="h-4 w-4 text-green-600 dark:text-green-400" />
                  </div>
                  <span className="text-base font-bold text-green-600 dark:text-green-400">
                    3 Dias Grátis
                  </span>
                </div>
                <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                  <span>Sem cartão de crédito</span>
                </div>
                <p className="text-xs text-center text-muted-foreground">
                  Teste todas as funcionalidades sem compromisso
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pb-6">
            <form onSubmit={handleSignUp}>
              <div className="flex flex-col gap-4">
                {/* Nome Completo */}
                <div className="grid gap-2">
                  <Label htmlFor="fullName" className="text-sm font-semibold flex items-center gap-2">
                    <User className="h-4 w-4 text-primary" />
                    Nome Completo
                  </Label>
                  <Input
                    id="fullName"
                    type="text"
                    placeholder="João Silva"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="bg-secondary/50 border-border h-11 transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                    disabled={isLoading}
                    autoComplete="name"
                  />
                </div>
                
                {/* CPF */}
                <div className="grid gap-2">
                  <Label htmlFor="cpf" className="text-sm font-semibold flex items-center gap-2">
                    <FileText className="h-4 w-4 text-primary" />
                    CPF
                  </Label>
                  <div className="relative">
                    <Input
                      id="cpf"
                      type="text"
                      placeholder="000.000.000-00"
                      required
                      value={cpf}
                      onChange={(e) => handleCPFChange(e.target.value)}
                      className="bg-secondary/50 border-border h-11 pr-10 transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                      maxLength={14}
                      disabled={isLoading}
                      autoComplete="off"
                    />
                    {cpfValidation.isChecking && (
                      <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-primary" />
                    )}
                    {!cpfValidation.isChecking && isCPFComplete && cpfValidation.isValid && (
                      <CheckCircle2 className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-green-500" />
                    )}
                    {!cpfValidation.isChecking && isCPFComplete && !cpfValidation.isValid && cpfValidation.message && (
                      <AlertCircle className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-destructive" />
                    )}
                  </div>
                  {cpfValidation.message && (
                    <div className={`flex items-center gap-2 text-xs font-medium ${cpfValidation.isValid ? "text-green-500" : "text-destructive"}`}>
                      {cpfValidation.isValid ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <AlertCircle className="h-3.5 w-3.5" />
                      )}
                      {cpfValidation.message}
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <Shield className="h-3 w-3" />
                    Cada CPF pode ter apenas uma conta ativa
                  </p>
                </div>
                
                {/* E-mail */}
                <div className="grid gap-2">
                  <Label htmlFor="email" className="text-sm font-semibold flex items-center gap-2">
                    <Mail className="h-4 w-4 text-primary" />
                    E-mail
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="seu@email.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="bg-secondary/50 border-border h-11 transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                    disabled={isLoading}
                    autoComplete="email"
                  />
                </div>
                
                {/* Senha */}
                <div className="grid gap-2">
                  <Label htmlFor="password" className="text-sm font-semibold flex items-center gap-2">
                    <Lock className="h-4 w-4 text-primary" />
                    Senha
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="bg-secondary/50 border-border h-11 transition-all focus:border-primary focus:ring-2 focus:ring-primary/20"
                    minLength={6}
                    disabled={isLoading}
                    autoComplete="new-password"
                  />
                  <p className="text-xs text-muted-foreground">Mínimo 6 caracteres</p>
                </div>
                
                {/* Termos */}
                <div className="flex items-start gap-3 p-3 rounded-lg bg-secondary/30 border border-border/50">
                  <input
                    type="checkbox"
                    id="terms"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-border bg-secondary text-primary focus:ring-2 focus:ring-primary focus:ring-offset-0 cursor-pointer"
                    disabled={isLoading}
                  />
                  <Label htmlFor="terms" className="text-sm font-normal cursor-pointer text-muted-foreground leading-relaxed">
                    Li e aceito os{" "}
                    <Link href="/terms" className="text-primary hover:underline font-medium">
                      termos e condições
                    </Link>
                  </Label>
                </div>
                
                {/* Erro */}
                {error && (
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-destructive/10 border border-destructive/30 animate-in fade-in slide-in-from-top-1">
                    <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-destructive flex-1">{error}</p>
                  </div>
                )}
                
                {/* Botão de Submit */}
                <Button
                  type="submit"
                  className="w-full bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary/80 text-primary-foreground font-bold h-12 shadow-lg shadow-primary/30 transition-all hover:shadow-xl hover:shadow-primary/40 text-base mt-2"
                  disabled={isLoading || !acceptedTerms || !cpfValidation.isValid || cpfValidation.isChecking}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Criando conta...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-5 w-5" />
                      Criar Conta Grátis
                    </>
                  )}
                </Button>

                {/* Badge de Segurança */}
                <div className="flex items-center gap-2 justify-center text-sm text-muted-foreground pt-1">
                  <Shield className="h-4 w-4 text-green-500" />
                  <span className="text-xs">Dados protegidos e criptografados</span>
                </div>
              </div>
              
              {/* Link para Login */}
              <div className="mt-6 text-center">
                <p className="text-sm text-muted-foreground">
                  Já tem uma conta?{" "}
                  <Link href="/auth/login" className="text-primary hover:underline font-semibold transition-colors">
                    Fazer Login
                  </Link>
                </p>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Footer Text */}
        <p className="mt-6 text-center text-xs text-muted-foreground">
          🔒 Tecnologia Enterprise de Cloaking & Tracking
        </p>
      </div>
    </div>
  )
}