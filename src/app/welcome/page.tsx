import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, CheckCircle2, Mail, Lock, ArrowRight, Sparkles } from "lucide-react";

export default function WelcomePage() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center p-6 relative overflow-hidden">
      {/* Background OTIMIZADO */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-20"
        style={{
          backgroundImage: "url('https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/render/image/public/document-uploads/FUNDO-SITE-CLOAKER-1762361644494.webp?width=800&height=800&resize=contain')"
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-br from-background via-background/98 to-background" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff06_1px,transparent_1px),linear-gradient(to_bottom,#ffffff06_1px,transparent_1px)] bg-[size:24px_24px]" />

      <div className="relative w-full max-w-2xl z-10">
        {/* Logo */}
        <Link href="/" className="flex items-center justify-center gap-3 mb-8">
          <Image 
            src="https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/render/image/public/document-uploads/Black-and-Red-Panda-Mascot-E-Sports-Gaming-Logo-2-1762361639970.png?width=80&height=80&resize=contain"
            alt="Ghost Logo"
            width={48}
            height={48}
            className="w-12 h-12 object-contain"
            priority
          />
          <div>
            <h1 className="text-2xl font-black tracking-tight text-foreground">GHOST</h1>
            <p className="text-xs text-primary font-bold">Cloaking & Tracking</p>
          </div>
        </Link>

        <Card className="border-primary/20 bg-card/95 backdrop-blur-xl shadow-2xl shadow-primary/10">
          <CardHeader className="space-y-3 text-center pb-4">
            <div className="flex justify-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 ring-4 ring-primary/20">
                <Sparkles className="h-8 w-8 text-primary" />
              </div>
            </div>
            <CardTitle className="text-3xl font-black">
              🎉 Pagamento Confirmado!
            </CardTitle>
            <CardDescription className="text-base">
              Sua conta foi criada automaticamente com sucesso
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* Status do pagamento */}
            <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-foreground">
                    ✅ Pagamento processado com sucesso
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Você receberá uma confirmação por email em instantes
                  </p>
                </div>
              </div>
            </div>

            {/* Instruções */}
            <div className="space-y-4">
              <h3 className="font-bold text-foreground flex items-center gap-2">
                <Lock className="h-5 w-5 text-primary" />
                Como acessar sua conta:
              </h3>

              <div className="space-y-3 pl-7">
                <div className="flex items-start gap-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary flex-shrink-0">
                    1
                  </span>
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      Verificar seu email
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Uma conta foi criada automaticamente com o email usado no pagamento. 
                      Verifique sua caixa de entrada (e spam) para o email de confirmação.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary flex-shrink-0">
                    2
                  </span>
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      Definir sua senha
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Na página de login, clique em <strong>"Esqueci minha senha"</strong> e 
                      use o email do pagamento para receber o link de redefinição.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary flex-shrink-0">
                    3
                  </span>
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      Acessar o dashboard
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Após definir sua senha, faça login e comece a proteger suas campanhas!
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Email de suporte */}
            <div className="rounded-xl border border-border bg-muted/30 p-4">
              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-sm font-medium text-foreground">
                    Precisa de ajuda?
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Entre em contato pelo WhatsApp ou aguarde o email de boas-vindas 
                    com todas as instruções detalhadas.
                  </p>
                </div>
              </div>
            </div>

            {/* Botões de ação */}
            <div className="space-y-3 pt-2">
              <Link href="/auth/login" className="block">
                <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold h-11 shadow-lg shadow-primary/25">
                  <Shield className="mr-2 h-4 w-4" />
                  Ir para Login
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>

              <a
                href="https://wa.me/5567998661159?text=Ol%C3%A1!%20Acabei%20de%20assinar%20e%20preciso%20de%20ajuda%20para%20acessar"
                target="_blank"
                rel="noopener noreferrer"
                className="block"
              >
                <Button variant="outline" className="w-full h-11">
                  <Mail className="mr-2 h-4 w-4" />
                  Falar com Suporte
                </Button>
              </a>
            </div>
          </CardContent>
        </Card>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          Sua assinatura está ativa e você pode começar a usar imediatamente após definir sua senha
        </p>
      </div>
    </div>
  );
}
