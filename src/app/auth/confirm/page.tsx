'use client'

import { Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

function ConfirmContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    const verifyEmail = async () => {
      const token_hash = searchParams.get('token_hash')
      const type = searchParams.get('type')

      if (!token_hash || !type) {
        setStatus('error')
        setErrorMessage('Link de verificação inválido')
        return
      }

      try {
        const supabase = createClient()
        const { error } = await supabase.auth.verifyOtp({
          type: type as any,
          token_hash,
        })

        if (error) {
          console.error('Verification error:', error)
          setStatus('error')
          setErrorMessage(error.message || 'Falha na verificação')
        } else {
          setStatus('success')
          // Redirect to dashboard after 2 seconds
          setTimeout(() => {
            router.push('/dashboard')
          }, 2000)
        }
      } catch (err) {
        console.error('Verification exception:', err)
        setStatus('error')
        setErrorMessage('Erro ao processar verificação')
      }
    }

    verifyEmail()
  }, [searchParams, router])

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background p-6">
      <div className="max-w-md w-full space-y-6 text-center">
        {status === 'loading' && (
          <>
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-foreground">Verificando seu email</h2>
              <p className="text-muted-foreground">Aguarde um momento...</p>
            </div>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="flex items-center justify-center">
              <div className="rounded-full bg-green-500/10 p-4">
                <CheckCircle2 className="h-12 w-12 text-green-500" />
              </div>
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-foreground">Email verificado!</h2>
              <p className="text-muted-foreground">
                Sua conta foi ativada com sucesso. Redirecionando...
              </p>
            </div>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="flex items-center justify-center">
              <div className="rounded-full bg-destructive/10 p-4">
                <XCircle className="h-12 w-12 text-destructive" />
              </div>
            </div>
            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-foreground">Erro na verificação</h2>
              <p className="text-muted-foreground">{errorMessage}</p>
              <Button 
                onClick={() => router.push('/auth/login')}
                className="w-full"
              >
                Ir para Login
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default function ConfirmPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen w-full items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    }>
      <ConfirmContent />
    </Suspense>
  )
}