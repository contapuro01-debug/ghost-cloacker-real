"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Crown, Infinity, Zap, CheckCircle2, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function SetupAdminPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const checkAuthorization = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      // VERIFICAÇÃO CRÍTICA: Apenas rafaelmacedoads@gmail.com pode acessar
      if (!user || user.email !== 'rafaelmacedoads@gmail.com') {
        router.replace('/dashboard');
        return;
      }

      setIsCheckingAuth(false);
    };

    checkAuthorization();
  }, [router]);

  const handleMakeAdmin = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/admin/force-admin', {
        method: 'POST',
        credentials: 'include'
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setSuccess(true);
        setTimeout(() => {
          router.push('/dashboard');
        }, 3000);
      } else {
        setError(data.error || 'Erro ao atualizar conta');
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Erro de conexão');
    } finally {
      setIsLoading(false);
    }
  };

  // Não renderizar nada enquanto verifica autorização
  if (isCheckingAuth) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center p-6 bg-gradient-to-br from-background via-background to-muted/20">
      <Card className="w-full max-w-md border-primary/20 shadow-2xl">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto w-16 h-16 rounded-full bg-yellow-500/10 flex items-center justify-center mb-2">
            <Shield className="h-8 w-8 text-yellow-500" />
          </div>
          <CardTitle className="text-2xl font-black">
            Ativar Conta <span className="text-yellow-500">ADMIN</span>
          </CardTitle>
          <CardDescription>
            Clique no botão abaixo para ativar privilégios de administrador
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Benefícios */}
          <div className="space-y-3">
            <div className="flex items-center gap-3 text-sm">
              <Infinity className="h-5 w-5 text-primary flex-shrink-0" />
              <span>Campanhas <strong>ilimitadas</strong></span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Infinity className="h-5 w-5 text-primary flex-shrink-0" />
              <span>Cliques <strong>ilimitados</strong></span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Crown className="h-5 w-5 text-yellow-500 flex-shrink-0" />
              <span>Badge <strong className="text-yellow-500">ADMIN</strong></span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Zap className="h-5 w-5 text-primary flex-shrink-0" />
              <span>Acesso <strong>permanente</strong></span>
            </div>
          </div>

          {/* Success Message */}
          {success && (
            <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20 animate-in fade-in slide-in-from-top-2">
              <div className="flex items-center gap-2 text-green-600 dark:text-green-400 mb-2">
                <CheckCircle2 className="h-5 w-5" />
                <p className="font-bold">Você agora é ADMIN!</p>
              </div>
              <p className="text-sm text-muted-foreground">
                Faça logout e login novamente para aplicar as mudanças.
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                Redirecionando para o dashboard em 3 segundos...
              </p>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 animate-in fade-in slide-in-from-top-2">
              <p className="text-sm text-destructive font-semibold">❌ {error}</p>
            </div>
          )}

          {/* Action Button */}
          <Button
            onClick={handleMakeAdmin}
            disabled={isLoading || success}
            className="w-full h-12 bg-yellow-500 hover:bg-yellow-600 text-black font-bold text-base shadow-lg shadow-yellow-500/25"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Processando...
              </>
            ) : success ? (
              <>
                <CheckCircle2 className="mr-2 h-5 w-5" />
                ADMIN Ativado!
              </>
            ) : (
              <>
                <Crown className="mr-2 h-5 w-5" />
                Tornar-me ADMIN
              </>
            )}
          </Button>

          <p className="text-xs text-center text-muted-foreground">
            Esta ação atualizará sua conta para ter privilégios de administrador com acesso ilimitado
          </p>
        </CardContent>
      </Card>
    </div>
  );
}