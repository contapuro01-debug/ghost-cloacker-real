"use client";

import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
  Shield,
  Zap,
  BarChart3,
  Eye,
  Target,
  CheckCircle2,
  ArrowRight,
  Lock,
  MessageCircle,
  Globe,
  Cpu,
  Sigma,
  Trophy,
  Sparkles,
  ChevronDown,
  Menu,
  X,
  Check,
  CreditCard,
  QrCode,
  Mail,
  User,
} from "lucide-react";
import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AsaasPixModal } from "@/components/asaas-pix-modal";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";

/**
 * =============================================
 * GHOST • Cloaking & Tracking — HomePage Pro
 * Versão otimizada com design responsivo profissional
 * Mobile-first approach com progressive enhancement
 * =============================================
 */

/* ---------- Badge/Chip Component ---------- */
function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary backdrop-blur-sm sm:text-sm">
      {children}
    </span>
  );
}

/* ---------- Feature Card Component ---------- */
function FeatureCard({
  icon,
  title,
  desc,
  bullets,
}: {
  icon: React.ReactNode;
  title: string;
  desc: React.ReactNode;
  bullets?: string[];
}) {
  return (
    <div className="group h-full rounded-2xl border border-border bg-card/80 p-6 shadow-sm backdrop-blur-sm transition-all duration-300 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/10 md:p-7 lg:p-8 animate-fade-up">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 ring-1 ring-primary/20 transition-transform duration-300 group-hover:scale-110">
          {icon}
        </div>
        <h3 className="text-xl font-bold tracking-tight text-foreground md:text-2xl">
          {title}
        </h3>
      </div>
      <p className="text-base leading-relaxed text-muted-foreground mb-4">
        {desc}
      </p>
      {bullets?.length ? (
        <ul className="space-y-2.5">
          {bullets.map((b) => (
            <li
              key={b}
              className="flex items-start gap-2.5 text-sm text-muted-foreground"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span>{b}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

// 🆕 ATUALIZADO: Componente de Pricing Card com coleta de Email + CPF para não logados
function PricingCard({
  name,
  price,
  period,
  description,
  features,
  popular,
  priceId,
  planType,
  ctaText,
}: {
  name: string;
  price: string;
  period?: string;
  description: string;
  features: string[];
  popular?: boolean;
  priceId: string;
  planType: string;
  ctaText?: string;
}) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [showPaymentOptions, setShowPaymentOptions] = useState(false);
  const [showGuestForm, setShowGuestForm] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<'card' | 'pix'>('card');
  
  // Estados do formulário para não logados
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestCpf, setGuestCpf] = useState('');
  
  // Estado de autenticação
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  
  // Estados do PIX Asaas
  const [pixModalOpen, setPixModalOpen] = useState(false);
  const [pixPaymentData, setPixPaymentData] = useState<{
    paymentId: string;
    pixQrCode: string;
    pixCopyPaste: string;
    amount: number;
    expirationDate: string;
  } | null>(null);

  // Verificar autenticação ao montar
  useEffect(() => {
    const checkAuth = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      setIsAuthenticated(!!user);
      if (user?.email) {
        setUserEmail(user.email);
      }
    };
    checkAuth();
  }, []);

  // Função para formatar CPF
  const formatCpf = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 11) {
      return numbers
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    }
    return numbers.slice(0, 11);
  };

  // Validar email
  const isValidEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const handleCheckout = async (paymentMethod: 'card' | 'pix' = 'card') => {
    console.log('[CHECKOUT] Iniciando checkout:', { paymentMethod, isAuthenticated, hasGuestData: !!guestEmail });
    
    // Para plano Free Trial, redirecionar para registro
    if (planType === 'free') {
      router.push('/auth/sign-up');
      setIsLoading(false);
      return;
    }

    // ✅ CORREÇÃO: Se for PIX, SEMPRE pedir CPF (mesmo para usuários logados)
    if (paymentMethod === 'pix') {
      console.log('[CHECKOUT-PIX] PIX selecionado - verificando CPF...');
      
      // Se não tem CPF, mostrar formulário
      if (!guestCpf || guestCpf.replace(/\D/g, '').length !== 11) {
        console.log('[CHECKOUT-PIX] CPF não fornecido - abrindo formulário');
        setSelectedPaymentMethod('pix');
        setShowGuestForm(true);
        setShowPaymentOptions(false);
        setIsLoading(false);
        return;
      }
      
      console.log('[CHECKOUT-PIX] CPF válido - processando...');
    }

    // ✅ Para cartão: Se NÃO estiver autenticado, verificar dados completos
    if (paymentMethod === 'card' && !isAuthenticated) {
      console.log('[CHECKOUT] Usuário não autenticado - verificando dados...');
      
      const hasAllData = guestEmail && guestName && 
                         isValidEmail(guestEmail) && 
                         guestName.trim().length >= 3;
      
      if (!hasAllData) {
        console.log('[CHECKOUT] Dados incompletos - abrindo formulário');
        setSelectedPaymentMethod('card');
        setShowGuestForm(true);
        setShowPaymentOptions(false);
        setIsLoading(false);
        return;
      }
      
      console.log('[CHECKOUT] Dados completos - processando pagamento...');
    }

    // A partir daqui, processamos o pagamento
    setIsLoading(true);

    try {
      // Determinar dados do cliente
      const customerEmail = isAuthenticated ? userEmail : guestEmail;
      const customerName = isAuthenticated ? 'Cliente Ghost' : guestName;
      const customerCpf = guestCpf.replace(/\D/g, '');

      console.log('[CHECKOUT] Processando com dados:', { 
        customerEmail, 
        customerName, 
        hasCpf: !!customerCpf,
        paymentMethod 
      });

      // Se for PIX, usar Asaas
      if (paymentMethod === 'pix') {
        const amount = parseFloat(price.replace(/[^0-9,]/g, '').replace(',', '.'));
        
        console.log('[CHECKOUT-PIX] Enviando requisição para Asaas...');
        const response = await fetch('/api/payments/asaas/checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: customerName,
            email: customerEmail,
            cpfCnpj: customerCpf,
            amount,
            planType,
            description: `Assinatura Ghost - ${name}`,
          }),
        });

        const data = await response.json();
        console.log('[CHECKOUT-PIX] Resposta da API:', { success: data.success, error: data.error });

        if (!response.ok || data.error) {
          toast.error(data.error || 'Erro ao processar pagamento PIX');
          setIsLoading(false);
          return;
        }

        // Abrir modal com QR Code
        setPixPaymentData({
          paymentId: data.paymentId,
          pixQrCode: data.pixQrCode,
          pixCopyPaste: data.pixCopyPaste,
          amount: data.amount,
          expirationDate: data.expirationDate,
        });
        setPixModalOpen(true);
        setShowPaymentOptions(false);
        setShowGuestForm(false);
        
        // Limpar formulário após sucesso
        setGuestName('');
        setGuestEmail('');
        setGuestCpf('');
        
        toast.success('QR Code PIX gerado com sucesso!');
      } 
      // Se for cartão, usar Stripe
      else {
        if (!priceId || priceId.startsWith('PRICE_ID_')) {
          toast.error('❌ Stripe não configurado. Configure as price IDs no código ou entre em contato com o suporte.');
          setIsLoading(false);
          return;
        }

        console.log('[CHECKOUT-CARD] Enviando requisição para Stripe...');
        const response = await fetch('/api/stripe/checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            priceId, 
            planType,
            guestCheckout: !isAuthenticated,
            guestEmail: !isAuthenticated ? customerEmail : undefined,
            guestName: !isAuthenticated ? customerName : undefined,
            paymentMethod: 'card',
          }),
        });

        const data = await response.json();
        console.log('[CHECKOUT-CARD] Resposta da API:', { success: !!data.url, error: data.error });

        if (!response.ok || data.error) {
          toast.error(data.error || 'Erro ao processar pagamento');
          setIsLoading(false);
          return;
        }

        if (data.url) {
          window.location.href = data.url;
        }
      }
    } catch (error) {
      console.error('[CHECKOUT] Erro:', error);
      toast.error('Erro ao processar pagamento. Tente novamente.');
      setIsLoading(false);
    } finally {
      setIsLoading(false);
    }
  };

  // Verificar se formulário está válido
  const isGuestFormValid = () => {
    return (
      guestName.trim().length >= 3 &&
      isValidEmail(guestEmail) &&
      guestCpf.replace(/\D/g, '').length === 11
    );
  };

  return (
    <>
      <div
        className={`relative h-full rounded-xl border p-5 backdrop-blur-sm transition-all duration-300 hover:scale-[1.02] ${
          popular
            ? 'border-primary bg-gradient-to-b from-primary/10 to-card/80 shadow-lg shadow-primary/20'
            : 'border-border bg-card/80 shadow-sm hover:border-primary/40 hover:shadow-lg hover:shadow-primary/10'
        }`}
      >
        {popular && (
          <div className="absolute -top-3 left-1/2 -translate-x-1/2">
            <span className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground shadow-lg">
              <Sparkles className="h-3 w-3" />
              POPULAR
            </span>
          </div>
        )}

        <div className="space-y-3">
          <div>
            <h3 className="text-xl font-black text-foreground">{name}</h3>
            <p className="mt-1 text-xs text-muted-foreground">{description}</p>
          </div>

          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-black text-foreground sm:text-4xl">{price}</span>
            {period && (
              <span className="text-sm text-muted-foreground">/{period}</span>
            )}
          </div>

          {/* Formulário para usuários NÃO logados (Email + CPF + Nome) */}
          {showGuestForm ? (
            <div className="space-y-2">
              <p className="text-xs font-medium text-foreground mb-2">
                {selectedPaymentMethod === 'pix' ? '📱 Dados para pagamento PIX' : '💳 Dados para pagamento'}
              </p>
              
              {/* Nome */}
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">
                  Nome Completo
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Seu nome completo"
                    className="w-full rounded-lg border-2 border-border bg-background pl-10 pr-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">
                  E-mail
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    type="email"
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="seu@email.com"
                    className="w-full rounded-lg border-2 border-border bg-background pl-10 pr-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>

              {/* CPF */}
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">
                  CPF {selectedPaymentMethod === 'pix' && <span className="text-primary">(obrigatório para PIX)</span>}
                </label>
                <input
                  type="text"
                  value={guestCpf}
                  onChange={(e) => setGuestCpf(formatCpf(e.target.value))}
                  placeholder="000.000.000-00"
                  maxLength={14}
                  className="w-full rounded-lg border-2 border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <Button
                onClick={() => handleCheckout(selectedPaymentMethod)}
                disabled={isLoading || !isGuestFormValid()}
                className="w-full rounded-lg py-2 text-sm font-bold bg-primary hover:bg-primary/90"
              >
                {selectedPaymentMethod === 'pix' ? (
                  <><QrCode className="mr-2 h-4 w-4" /> {isLoading ? 'Processando...' : 'Gerar QR Code PIX'}</>
                ) : (
                  <><CreditCard className="mr-2 h-4 w-4" /> {isLoading ? 'Processando...' : 'Ir para Pagamento'}</>
                )}
              </Button>

              <Button
                onClick={() => {
                  setShowGuestForm(false);
                  setShowPaymentOptions(true);
                }}
                variant="ghost"
                className="w-full text-xs"
              >
                Voltar
              </Button>

              <p className="text-[10px] text-muted-foreground text-center">
                🔒 Seus dados estão seguros e serão usados apenas para processar o pagamento
              </p>
            </div>
          ) : !showPaymentOptions ? (
            <Button
              onClick={() => {
                if (planType === 'free') {
                  handleCheckout('card');
                } else {
                  setShowPaymentOptions(true);
                }
              }}
              disabled={isLoading}
              className={`w-full rounded-lg py-2.5 text-sm font-bold shadow-md transition-all ${
                popular
                  ? 'bg-primary hover:bg-primary/90 text-primary-foreground'
                  : 'bg-foreground hover:bg-foreground/90 text-background'
              }`}
            >
              {isLoading ? 'Processando...' : (ctaText || 'Assinar Agora')}
            </Button>
          ) : (
            <div className="space-y-2">
              <Button
                onClick={() => handleCheckout('card')}
                disabled={isLoading}
                className="w-full rounded-lg py-2.5 text-sm font-bold bg-primary hover:bg-primary/90"
              >
                <CreditCard className="mr-2 h-4 w-4" />
                {isLoading ? 'Processando...' : 'Cartão'}
              </Button>
              <Button
                onClick={() => handleCheckout('pix')}
                disabled={isLoading}
                variant="outline"
                className="w-full rounded-lg py-2.5 text-sm font-bold border-2"
              >
                <QrCode className="mr-2 h-4 w-4" />
                {isLoading ? 'Processando...' : 'PIX'}
              </Button>
              <Button
                onClick={() => setShowPaymentOptions(false)}
                variant="ghost"
                className="w-full text-xs"
              >
                Voltar
              </Button>
            </div>
          )}

          <ul className="space-y-2 pt-2">
            {features.map((feature, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span className="text-xs text-foreground">{feature}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Modal PIX Asaas */}
      {pixPaymentData && (
        <AsaasPixModal
          open={pixModalOpen}
          onClose={() => {
            setPixModalOpen(false);
            setPixPaymentData(null);
          }}
          paymentId={pixPaymentData.paymentId}
          pixQrCode={pixPaymentData.pixQrCode}
          pixCopyPaste={pixPaymentData.pixCopyPaste}
          planName={name}
          amount={pixPaymentData.amount}
          expirationDate={pixPaymentData.expirationDate}
        />
      )}
    </>
  );
}

function HomePageContent() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();

  // Remove auto-redirect que estava interferindo no fluxo de checkout
  // O Stripe já redireciona corretamente para /welcome

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* ===== Background Layers ===== */}
      <div
        className="fixed inset-0 -z-10 bg-cover bg-center bg-no-repeat opacity-20"
        style={{
          backgroundImage:
            "url('https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/render/image/public/document-uploads/FUNDO-SITE-CLOAKER-1762361644494.webp?width=1600&height=1600&resize=contain')",
        }}
        aria-hidden="true"
      />
      <div className="fixed inset-0 -z-10 bg-gradient-to-b from-background via-background/95 to-background" />
      <div className="fixed inset-0 -z-10 bg-[linear-gradient(to_right,rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.06)_1px,transparent_1px)] bg-[size:32px_32px]" />

      {/* ===== Header ===== */}
      <header className="sticky top-0 z-50 border-b border-border/60 bg-background/95 backdrop-blur-xl shadow-sm">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          <div className="flex h-16 items-center justify-between md:h-20">
            {/* Logo Section - Left */}
            <Link href="/" className="group flex items-center gap-3 transition-transform hover:scale-[1.02] sm:gap-4">
              <Image
                src="https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/render/image/public/document-uploads/Black-and-Red-Panda-Mascot-E-Sports-Gaming-Logo-2-1762361639970.png?width=80&height=80&resize=contain"
                alt="Ghost Logo"
                width={40}
                height={40}
                className="h-10 w-10 object-contain sm:h-12 sm:w-12"
                priority
              />
              <div className="flex flex-col items-start justify-center gap-0.5">
                <span className="text-xl font-black leading-none tracking-tight text-foreground transition-colors group-hover:text-primary sm:text-2xl">
                  GHOST
                </span>
                <span className="text-[10px] font-semibold leading-none text-muted-foreground sm:text-xs">
                  Cloaking & Tracking
                </span>
              </div>
            </Link>

            {/* Navigation Desktop - Center */}
            <nav className="hidden items-center gap-1 lg:flex">
              <a 
                href="#tech" 
                className="rounded-lg px-4 py-2 text-sm font-medium text-muted-foreground transition-all hover:bg-muted/50 hover:text-foreground"
              >
                Tecnologia
              </a>
              <a 
                href="#pricing" 
                className="rounded-lg px-4 py-2 text-sm font-medium text-muted-foreground transition-all hover:bg-muted/50 hover:text-foreground"
              >
                Planos
              </a>
              <a 
                href="#proof" 
                className="rounded-lg px-4 py-2 text-sm font-medium text-muted-foreground transition-all hover:bg-muted/50 hover:text-foreground"
              >
                Resultados
              </a>
              <a 
                href="#faq" 
                className="rounded-lg px-4 py-2 text-sm font-medium text-muted-foreground transition-all hover:bg-muted/50 hover:text-foreground"
              >
                FAQ
              </a>
            </nav>

            {/* Right Section - CTA + Mobile Menu */}
            <div className="flex items-center gap-3">
              {/* Registro Button - Desktop */}
              <Link href="/auth/sign-up" prefetch className="hidden md:block">
                <Button variant="outline" className="rounded-full border-2 px-5 py-2 text-sm font-semibold shadow-sm">
                  Criar Conta Grátis
                </Button>
              </Link>

              {/* CTA Button - Desktop */}
              <Link href="/auth/login" prefetch className="hidden sm:block">
                <Button className="group relative overflow-hidden rounded-full border border-foreground/10 bg-foreground px-5 py-2 text-sm font-semibold text-background shadow-lg transition-all hover:scale-105 hover:shadow-xl hover:shadow-foreground/25 sm:px-6">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                  <Lock className="mr-2 h-4 w-4" />
                  Entrar
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>

              {/* Mobile CTA Button (Compact) */}
              <Link href="/auth/sign-up" prefetch className="sm:hidden">
                <Button size="sm" className="rounded-full bg-foreground px-3 py-1.5 text-xs font-semibold text-background shadow-md">
                  Registrar
                </Button>
              </Link>

              {/* Mobile Menu Button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-card text-foreground transition-colors hover:bg-muted lg:hidden"
                aria-label="Menu"
              >
                {mobileMenuOpen ? (
                  <X className="h-5 w-5" />
                ) : (
                  <Menu className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>

          {/* Mobile Menu Dropdown */}
          {mobileMenuOpen && (
            <div className="border-t border-border/60 py-4 lg:hidden animate-fade-in">
              <nav className="flex flex-col gap-1">
                <a 
                  href="#tech" 
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg px-4 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
                >
                  Tecnologia
                </a>
                <a 
                  href="#pricing" 
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg px-4 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
                >
                  Planos
                </a>
                <a 
                  href="#proof" 
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg px-4 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
                >
                  Resultados
                </a>
                <a 
                  href="#faq" 
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg px-4 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
                >
                  FAQ
                </a>
                <div className="mt-2 px-4">
                  <Link href="/auth/login" prefetch className="block" onClick={() => setMobileMenuOpen(false)}>
                    <Button className="w-full rounded-lg bg-foreground py-2.5 text-sm font-semibold text-background shadow-md">
                      <Lock className="mr-2 h-4 w-4" />
                      Acessar Plataforma
                    </Button>
                  </Link>
                </div>
              </nav>
            </div>
          )}
        </div>
      </header>

      {/* ===== Hero Section ===== */}
      <section className="container mx-auto px-4 py-16 sm:px-6 sm:py-20 md:py-24 lg:py-28 max-w-7xl">
        <div className="mx-auto max-w-4xl text-center">
          {/* Logo */}
          <div className="relative mx-auto mb-8 w-32 sm:mb-10 sm:w-40 md:mb-10 md:w-44 animate-pop-in">
            <div className="pointer-events-none absolute -inset-4 rounded-full opacity-40 sm:-inset-6 bg-[radial-gradient(circle_at_center,theme(colors.primary/30),transparent_60%)]" />
            <div className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-primary/30 shadow-[0_0_40px_0_theme(colors.primary/15)]" />
            <Image
              src="https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/render/image/public/document-uploads/Black-and-Red-Panda-Mascot-E-Sports-Gaming-Logo-2-1762361639970.png?width=800&height=800&resize=contain"
              alt="Ghost Logo"
              width={800}
              height={800}
              priority
              className="relative z-10 h-auto w-full object-contain drop-shadow-2xl"
              sizes="(max-width: 640px) 8rem, (max-width: 768px) 10rem, 11rem"
            />
          </div>

          {/* Headline */}
          <h1 className="mx-auto max-w-4xl text-balance text-3xl font-black leading-tight tracking-tight text-foreground sm:text-4xl md:text-5xl lg:text-5xl">
            Proteja Seu Tráfego
            <br />
            <span className="bg-gradient-to-r from-primary via-accent to-primary bg-[length:200%_200%] bg-clip-text text-transparent animate-gradient">
              Maximize Conversões
            </span>
          </h1>

          {/* Subtitle */}
          <p className="mx-auto mt-5 max-w-2xl text-pretty text-base font-medium leading-relaxed text-muted-foreground sm:mt-6 md:text-lg md:leading-[1.7]">
            Plataforma profissional de{" "}
            <strong className="italic text-foreground">Cloaking & Tracking</strong> que
            protege campanhas de moderação e registra cada conversão com{" "}
            <strong className="text-primary">precisão milimétrica</strong>.
          </p>

          {/* Features Pills */}
          <ul className="mt-6 flex flex-wrap justify-center gap-2 sm:gap-2.5 sm:mt-7">
            {[
              "Redirecionamento < 50ms",
              "Detecção avançada de bots",
              "Analytics em tempo real",
            ].map((t) => (
              <li
                key={t}
                className="rounded-full border border-border/60 bg-card/40 px-3 py-1.5 text-xs backdrop-blur-sm sm:px-4 sm:text-sm"
              >
                {t}
              </li>
            ))}
          </ul>

          {/* CTA Buttons */}
          <div className="mt-8 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:justify-center sm:gap-4">
            <Link href="/auth/login" prefetch className="w-full sm:w-auto">
              <Button className="group relative w-full overflow-hidden rounded-2xl border border-foreground/10 bg-foreground px-6 py-3 text-sm font-bold text-background shadow-xl transition-all hover:scale-[1.02] hover:shadow-foreground/35 sm:w-auto sm:px-8 md:text-base">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                Começar Agora
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1 sm:h-5 sm:w-5" />
              </Button>
            </Link>

            <a
              href="https://wa.me/5567998661159?text=Ol%C3%A1!%20Preciso%20de%20suporte%20com%20o%20Ghost%20Cloaking"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto"
            >
              <Button
                variant="outline"
                className="group relative w-full overflow-hidden rounded-2xl border-2 border-foreground/20 px-6 py-3 text-sm font-bold shadow-sm backdrop-blur-sm transition-all hover:scale-[1.02] hover:border-foreground/40 hover:bg-foreground/5 sm:w-auto sm:px-8 md:text-base"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-[#25D366]/5 via-transparent to-[#25D366]/5 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                <MessageCircle className="mr-2 h-4 w-4 text-[#25D366] sm:h-5 sm:w-5" />
                <span className="hidden sm:inline">Suporte WhatsApp</span>
                <span className="sm:hidden">WhatsApp</span>
                <span className="ml-2 inline-block h-2 w-2 animate-pulse rounded-full bg-[#25D366] shadow-[0_0_12px_2px_rgba(37,211,102,0.5)] sm:h-2.5 sm:w-2.5" />
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* ===== Platform Logos ===== */}
      <section className="container mx-auto px-4 py-12 sm:px-6 sm:py-16 md:py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mb-10 text-center md:mb-14">
            <Badge>
              <Shield className="h-4 w-4" /> Compatível com as Principais Plataformas
            </Badge>
            <h2 className="mt-4 text-2xl font-black text-foreground sm:text-3xl md:text-4xl">
              Proteja Campanhas em{" "}
              <span className="text-primary">Todas as Plataformas</span>
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm text-muted-foreground sm:text-base md:text-lg">
              Sistema de detecção testado e otimizado para os principais tráfegos
              pagos do mercado
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {[
              {
                title: "Google Ads",
                img: "https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/render/image/public/document-uploads/google_logo_icon_147282-1762366633504.png?width=150&height=150&resize=contain",
                desc: (
                  <>
                    Detecção avançada de crawlers do Google. Proteja campanhas de
                    <strong className="text-foreground"> Search, Display e YouTube</strong>.
                  </>
                ),
              },
              {
                title: "Facebook Ads",
                img: "https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/render/image/public/document-uploads/facebook-1762366706947.png?width=150&height=150&resize=contain",
                desc: (
                  <>
                    Sistema contra bots do Facebook. Máxima proteção para
                    <strong className="text-foreground"> Facebook e Instagram Ads</strong>.
                  </>
                ),
              },
              {
                title: "TikTok Ads",
                img: "https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/render/image/public/document-uploads/vecteezy_tiktok-logo-tiktok-app-social-media-icons_31737223-1762366634109.png?width=150&height=150&resize=contain",
                desc: (
                  <>
                    Evasão dos scanners do TikTok. Escale com segurança no
                    <strong className="text-foreground"> TikTok Ads</strong>.
                  </>
                ),
              },
            ].map((p) => (
              <div
                key={p.title}
                className="group rounded-2xl border border-border bg-card/80 p-5 text-center shadow-sm backdrop-blur-sm transition-all hover:scale-[1.02] hover:border-primary/40 hover:shadow-xl hover:shadow-primary/10 sm:p-6 md:p-8 animate-fade-up"
              >
                <div className="flex justify-center">
                  <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white shadow-md transition-shadow group-hover:shadow-lg sm:h-24 sm:w-24 md:h-28 md:w-28">
                    <Image
                      src={p.img}
                      alt={p.title}
                      width={112}
                      height={112}
                      className="h-12 w-12 object-contain sm:h-14 sm:w-14 md:h-16 md:w-16"
                      loading="lazy"
                      sizes="(max-width: 640px) 48px, (max-width: 768px) 56px, 64px"
                    />
                  </div>
                </div>
                <div className="mt-5 space-y-2 sm:mt-6">
                  <h3 className="text-lg font-bold text-foreground sm:text-xl md:text-2xl">
                    {p.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                    {p.desc}
                  </p>
                </div>
                <div className="mt-4 inline-flex items-center justify-center gap-2 text-sm font-semibold text-primary">
                  <CheckCircle2 className="h-4 w-4 sm:h-5 sm:w-5" /> 100% Compatível
                </div>
              </div>
            ))}
          </div>

          <p className="mt-8 text-center text-xs text-muted-foreground sm:text-sm md:text-base">
            + Compatível com{" "}
            <strong className="text-foreground">Taboola, Outbrain, Native Ads</strong> e
            outras
          </p>
        </div>
      </section>

      {/* ===== Technology Section ===== */}
      <section id="tech" className="container mx-auto px-4 py-12 sm:px-6 sm:py-16 md:py-20 lg:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-4xl text-center mb-12 md:mb-16">
            <h2 className="text-balance text-2xl font-black tracking-tight text-foreground sm:text-3xl md:text-4xl lg:text-5xl">
              Tecnologia <span className="text-primary">Enterprise</span> de Cloaking
            </h2>
            <p className="mt-4 text-base text-muted-foreground md:text-lg lg:text-xl">
              Proteção e tracking para campanhas de alta performance
            </p>
            <div className="mx-auto mt-6 h-px w-24 bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <FeatureCard
              icon={<Shield className="h-7 w-7 text-primary" />}
              title="Detecção Multi-layer"
              desc={
                <>
                  12 camadas simultâneas para identificar bots de{" "}
                  <strong className="text-foreground">
                    Facebook, Google, TikTok, Taboola
                  </strong>
                  .
                </>
              }
              bullets={[
                "Fingerprint + Canvas/WebGL",
                "Análise comportamental",
                "Detecção de headless",
              ]}
            />

            <FeatureCard
              icon={<Zap className="h-7 w-7 text-primary" />}
              title="Velocidade Otimizada"
              desc={
                <>
                  Redirecionamento em{" "}
                  <strong className="text-primary">&lt;50ms</strong> com infraestrutura
                  de baixa latência.
                </>
              }
              bullets={["Edge global", "Cache inteligente", "Decisão server-side"]}
            />

            <FeatureCard
              icon={<BarChart3 className="h-7 w-7 text-primary" />}
              title="Tracking Avançado"
              desc={
                <>
                  Dashboard em <strong className="text-foreground">tempo real</strong> com
                  KPIs de conversão e ROI.
                </>
              }
              bullets={[
                "Analytics realtime",
                "Filtros multidimensionais",
                "Exportação & API",
              ]}
            />

            <FeatureCard
              icon={<Eye className="h-7 w-7 text-primary" />}
              title="Stealth Mode"
              desc={
                <>
                  Totalmente <strong className="text-foreground">invisível</strong> para
                  moderadores.
                </>
              }
              bullets={["Zero footprint", "Headers naturais", "Arquitetura anti-detecção"]}
            />

            <FeatureCard
              icon={<Target className="h-7 w-7 text-primary" />}
              title="Safe Pages Inteligentes"
              desc={<>Crie múltiplas safe pages de alta conversão.</>}
              bullets={["Ilimitadas", "A/B testing", "Multi-domains"]}
            />

            <FeatureCard
              icon={<MessageCircle className="h-7 w-7 text-primary" />}
              title="Pixel Integration"
              desc={
                <>
                  Integração com{" "}
                  <strong className="text-foreground">Facebook Pixel, GA4, TikTok</strong>.
                </>
              }
              bullets={["Conversions API", "GTM + GA4", "Pixels customizados"]}
            />
          </div>
        </div>
      </section>

      {/* 🆕 NOVO: Seção de Planos e Preços - COMPACTO E ORGANIZADO */}
      <section id="pricing" className="container mx-auto px-4 py-12 sm:px-6 sm:py-16 md:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-3xl text-center mb-8 md:mb-12">
            <Badge>
              <Target className="h-4 w-4" /> Planos e Preços
            </Badge>
            <h2 className="mt-4 text-balance text-2xl font-black tracking-tight text-foreground sm:text-3xl md:text-4xl">
              Escolha o Plano <span className="text-primary">Ideal</span>
            </h2>
            <p className="mt-3 text-sm text-muted-foreground md:text-base">
              Comece com 3 dias grátis e escale suas campanhas
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {/* Free Trial */}
            <PricingCard
              name="Free Trial"
              price="Grátis"
              period="3 dias"
              description="Teste todas as funcionalidades"
              features={[
                "1 campanha ativa",
                "200 cliques/mês",
                "Detecção de bots",
                "Analytics básico",
                "Suporte por email",
              ]}
              priceId=""
              planType="free"
              ctaText="Começar Grátis"
            />

            {/* Plano Mensal */}
            <PricingCard
              name="Mensal"
              price="R$ 97"
              period="mês"
              description="Ideal para começar"
              features={[
                "10 campanhas",
                "50k cliques/mês",
                "Detecção avançada",
                "Analytics em tempo real",
                "Suporte prioritário",
                "Múltiplos domínios",
              ]}
              priceId="price_1SUVJZIso2RzF7MREJ0tJulp"
              planType="mensal"
            />

            {/* Plano Trimestral - POPULAR */}
            <PricingCard
              name="Trimestral"
              price="R$ 247"
              period="3 meses"
              description="Melhor custo-benefício"
              features={[
                "25 campanhas",
                "150k cliques/mês",
                "Tudo do Mensal",
                "Suporte 24/7",
                "API dedicada",
                "Webhooks",
                "💰 Economize R$ 44",
              ]}
              popular
              priceId="price_1SUVJXIso2RzF7MR7XnWvcVp"
              planType="trimestral"
            />

            {/* Plano Anual */}
            <PricingCard
              name="Anual"
              price="R$ 847"
              period="ano"
              description="Para grandes anunciantes"
              features={[
                "✨ Ilimitado",
                "✨ Ilimitado",
                "Tudo do Trimestral",
                "Gerente dedicado",
                "Onboarding",
                "Infraestrutura dedicada",
                "💰 Economize R$ 317",
              ]}
              priceId="price_1SUVJRIso2RzF7MRhaNDsONz"
              planType="anual"
            />
          </div>

          <div className="mt-8 text-center">
            <p className="text-xs text-muted-foreground sm:text-sm">
              ✓ Pagamento seguro • ✓ Cancele a qualquer momento • ✓ Garantia de 7 dias
            </p>
          </div>
        </div>
      </section>

      {/* ===== Proof / Results ===== */}
      <section id="proof" className="container mx-auto px-4 py-12 sm:px-6 sm:py-16 md:py-20 lg:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <div className="space-y-6 lg:space-y-7">
              <Badge>
                <Trophy className="h-4 w-4" /> Resultados de Alta Performance
              </Badge>
              <h3 className="text-2xl font-black tracking-tight text-foreground sm:text-3xl md:text-4xl lg:text-5xl">
                Escala com segurança e previsibilidade
              </h3>
              <p className="text-base leading-relaxed text-muted-foreground md:text-lg lg:text-xl">
                Nosso stack combina detecção de bots, infraestrutura de baixa latência e
                analytics em tempo real para maximizar o ROI sem comprometer a vida útil
                das contas.
              </p>
              <ul className="grid grid-cols-2 gap-4">
                {[
                  { icon: <Globe className="h-5 w-5" />, k: ">120", t: "Pontos edge" },
                  { icon: <Cpu className="h-5 w-5" />, k: "12", t: "Camadas de detecção" },
                  { icon: <Sigma className="h-5 w-5" />, k: "<50ms", t: "Redirecionamento" },
                  { icon: <Sparkles className="h-5 w-5" />, k: "Realtime", t: "Analytics & KPIs" },
                ].map((s) => (
                  <li
                    key={s.t}
                    className="flex items-center gap-3 rounded-xl border border-border bg-card/60 p-4 backdrop-blur-sm transition-all hover:border-primary/30"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 ring-1 ring-primary/20">
                      {s.icon}
                    </div>
                    <div>
                      <p className="text-lg font-bold text-foreground">{s.k}</p>
                      <p className="text-xs text-muted-foreground">{s.t}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative overflow-hidden rounded-2xl border border-border bg-card/70 p-6 backdrop-blur-sm md:p-8">
              <div className="absolute inset-0 -z-10 bg-gradient-to-br from-primary/10 via-accent/10 to-primary/10" />
              <div className="grid grid-cols-3 gap-4">
                {[98, 92, 87, 76, 64, 58].map((val, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-border bg-background/70 p-4 text-center backdrop-blur-sm transition-all hover:border-primary/30"
                  >
                    <p className="text-3xl font-black text-foreground lg:text-4xl">
                      {val}%
                    </p>
                    <p className="mt-2 text-xs text-muted-foreground">Bloqueio de bot</p>
                  </div>
                ))}
              </div>
              <p className="mt-6 text-center text-xs text-muted-foreground">
                * Indicadores ilustrativos com base em cenários comuns de tráfego pago.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== CTA Section ===== */}
      <section className="container mx-auto px-4 py-12 sm:px-6 sm:py-16 md:py-20">
        <div className="mx-auto max-w-4xl">
          <div className="relative overflow-hidden rounded-3xl border border-primary/30">
            <div className="absolute inset-0 bg-gradient-to-br from-primary via-accent to-primary opacity-10" />
            <div className="absolute inset-0 bg-card/85 backdrop-blur-xl" />

            <div className="relative space-y-5 p-6 text-center sm:space-y-6 sm:p-8 md:space-y-8 md:p-12">
              <Badge>
                <Shield className="h-4 w-4" /> Confiado por Profissionais de Performance
                Marketing
              </Badge>
              <h2 className="text-2xl font-black leading-tight text-foreground sm:text-3xl md:text-4xl lg:text-5xl">
                Proteja suas campanhas com{" "}
                <span className="text-primary">Tecnologia Enterprise</span>
              </h2>
              <p className="mx-auto max-w-2xl text-sm text-muted-foreground sm:text-base md:text-lg">
                Junte-se aos gestores que escalam campanhas de 6 e 7 dígitos com o
                sistema de cloaking & tracking mais avançado do mercado.
              </p>
              <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:justify-center sm:gap-4 md:pt-4">
                <Link href="/auth/login" prefetch className="w-full sm:w-auto">
                  <Button className="group relative w-full overflow-hidden rounded-2xl border border-foreground/10 bg-foreground px-8 py-3 text-base font-bold text-background shadow-2xl transition-all hover:scale-[1.03] hover:shadow-foreground/35 sm:w-auto sm:px-10 sm:py-4 md:text-lg">
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                    <Shield className="mr-2 h-5 w-5" /> Acessar Plataforma
                  </Button>
                </Link>
                <a
                  href="https://wa.me/5567998661159?text=Ol%C3%A1!%20Preciso%20de%20suporte%20com%20o%20Ghost%20Cloaking"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto"
                >
                  <Button
                    variant="outline"
                    className="w-full rounded-2xl border-2 px-8 py-3 sm:w-auto sm:px-10 sm:py-4 md:text-lg"
                  >
                    <MessageCircle className="mr-2 h-5 w-5" /> Falar com Especialista
                  </Button>
                </a>
              </div>
              <p className="text-xs text-muted-foreground sm:text-sm">
                ✓ Setup em 5 minutos • ✓ Suporte técnico especializado • ✓ Documentação
                completa
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== FAQ Section ===== */}
      <section id="faq" className="container mx-auto px-4 pb-12 sm:px-6 sm:pb-16 md:pb-20">
        <div className="mx-auto max-w-4xl">
          <h3 className="text-center text-2xl font-black text-foreground sm:text-3xl md:text-4xl">
            Perguntas Frequentes
          </h3>
          <div className="mx-auto mt-8 grid gap-4 sm:mt-10">
            {[
              {
                q: "Cloaking é seguro para minhas contas?",
                a: "Sim. Nosso sistema foi projetado para reduzir padrões de detecção e preservar a saúde das contas, mantendo headers e comportamentos naturais.",
              },
              {
                q: "Posso integrar com meus pixels?",
                a: "Sim. Oferecemos integrações nativas com Facebook Pixel, GA4 e TikTok, além de suporte a GTM e Conversions API.",
              },
              {
                q: "Qual a latência média do redirecionamento?",
                a: "Menos de 50ms em média graças à nossa arquitetura edge e cache inteligente.",
              },
              {
                q: "Há limites de safe pages?",
                a: "Não. Você pode criar quantas quiser, com suporte a A/B testing e múltiplos domínios.",
              },
            ].map((item) => (
              <details
                key={item.q}
                className="group rounded-xl border border-border bg-card/70 p-4 backdrop-blur-sm transition-all open:shadow-md sm:p-5"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold text-foreground transition-colors group-open:text-primary sm:text-base md:text-lg">
                  <span>{item.q}</span>
                  <ChevronDown className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-xs leading-relaxed text-muted-foreground sm:text-sm md:text-base">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Footer ===== */}
      <footer className="border-t border-border/60 bg-card/30 py-8 backdrop-blur-xl sm:py-10">
        <div className="container mx-auto px-4 sm:px-6 max-w-7xl">
          <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
            <div className="leading-tight">
              <p className="text-base font-bold text-foreground">
                GHOST • Cloaking & Tracking
              </p>
              <p className="text-sm text-muted-foreground">
                Tecnologia Enterprise para Performance Marketing
              </p>
            </div>
            <div className="flex flex-col items-center gap-3 sm:items-end">
              <p className="text-sm text-muted-foreground">
                &copy; {new Date().getFullYear()} Ghost. Todos os direitos reservados.
              </p>
              <Link 
                href="/politica-de-privacidade" 
                className="text-sm text-muted-foreground hover:text-primary transition-colors underline"
              >
                Política de Privacidade
              </Link>
            </div>
          </div>
        </div>
      </footer>

      {/* ===== Animations ===== */}
      <style jsx global>{`
        @keyframes gradient {
          0% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
          100% {
            background-position: 0% 50%;
          }
        }
        .animate-gradient {
          animation: gradient 3s ease infinite;
          background-size: 200% 200%;
        }

        @keyframes fadeUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-up {
          animation: fadeUp 0.6s ease-out both;
        }

        @keyframes popIn {
          from {
            opacity: 0;
            transform: scale(0.92);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-pop-in {
          animation: popIn 0.5s ease-out both;
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        .animate-fade-in {
          animation: fadeIn 0.3s ease-out both;
        }

        @media (prefers-reduced-motion: reduce) {
          .animate-gradient,
          .animate-fade-up,
          .animate-pop-in,
          .animate-fade-in {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen w-full items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    }>
      <HomePageContent />
    </Suspense>
  );
}