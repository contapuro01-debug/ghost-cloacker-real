import Link from "next/link";
import { Shield, Lock, FileText, Mail, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Política de Privacidade | Ghost Cloaking & Tracking",
  description: "Política de privacidade do Ghost - Sistema de Cloaking e Tracking profissional"
};

export default function PoliticaPrivacidadePage() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Background Layers */}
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

      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border/60 bg-background/95 backdrop-blur-xl shadow-sm">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          <div className="flex h-16 items-center justify-between md:h-20">
            <Link href="/" className="group flex items-center gap-3 transition-transform hover:scale-[1.02] sm:gap-4">
              <div className="flex flex-col items-start justify-center gap-0.5">
                <span className="text-xl font-black leading-none tracking-tight text-foreground transition-colors group-hover:text-primary sm:text-2xl">
                  GHOST
                </span>
                <span className="text-[10px] font-semibold leading-none text-muted-foreground sm:text-xs">
                  Cloaking & Tracking
                </span>
              </div>
            </Link>

            <Link href="/">
              <Button variant="outline" className="rounded-full border-2 px-4 py-2 text-sm font-semibold">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Voltar ao Site
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12 sm:px-6 sm:py-16 md:py-20 max-w-4xl">
        {/* Hero Section */}
        <div className="mb-12 text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-2 text-sm font-semibold text-primary backdrop-blur-sm">
            <Shield className="h-4 w-4" />
            Política de Privacidade
          </div>
          <h1 className="text-3xl font-black tracking-tight text-foreground sm:text-4xl md:text-5xl">
            Política de Privacidade
          </h1>
          <p className="mt-4 text-base text-muted-foreground md:text-lg">
            Transparência total sobre como tratamos seus dados
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Última atualização: {new Date().toLocaleDateString("pt-BR", { 
              day: "2-digit", 
              month: "long", 
              year: "numeric" 
            })}
          </p>
        </div>

        {/* Content Sections */}
        <div className="space-y-8">
          {/* Seção 1 */}
          <section className="rounded-2xl border border-border bg-card/80 p-6 backdrop-blur-sm md:p-8">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 ring-1 ring-primary/20">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <h2 className="text-xl font-bold text-foreground md:text-2xl">
                1. Informações que Coletamos
              </h2>
            </div>
            <div className="space-y-3 text-sm leading-relaxed text-muted-foreground md:text-base">
              <p>
                A <strong className="text-foreground">Ghost Cloaking & Tracking</strong> coleta informações necessárias para fornecer nossos serviços de forma eficiente e segura:
              </p>
              <ul className="ml-6 space-y-2 list-disc">
                <li><strong className="text-foreground">Dados de Cadastro:</strong> Nome completo, e-mail, CPF e telefone</li>
                <li><strong className="text-foreground">Dados de Pagamento:</strong> Informações processadas através de gateways seguros (Stripe/Asaas)</li>
                <li><strong className="text-foreground">Dados de Uso:</strong> Estatísticas de campanhas, cliques, conversões e analytics</li>
                <li><strong className="text-foreground">Dados Técnicos:</strong> IP, navegador, dispositivo e logs de acesso</li>
              </ul>
            </div>
          </section>

          {/* Seção 2 */}
          <section className="rounded-2xl border border-border bg-card/80 p-6 backdrop-blur-sm md:p-8">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 ring-1 ring-primary/20">
                <Shield className="h-5 w-5 text-primary" />
              </div>
              <h2 className="text-xl font-bold text-foreground md:text-2xl">
                2. Como Usamos suas Informações
              </h2>
            </div>
            <div className="space-y-3 text-sm leading-relaxed text-muted-foreground md:text-base">
              <p>Utilizamos suas informações exclusivamente para:</p>
              <ul className="ml-6 space-y-2 list-disc">
                <li>Fornecer e gerenciar os serviços de cloaking e tracking</li>
                <li>Processar pagamentos e gerenciar assinaturas</li>
                <li>Enviar notificações importantes sobre sua conta e serviços</li>
                <li>Melhorar a experiência do usuário e desenvolver novos recursos</li>
                <li>Garantir a segurança e prevenir fraudes</li>
                <li>Cumprir obrigações legais e regulatórias</li>
              </ul>
            </div>
          </section>

          {/* Seção 3 */}
          <section className="rounded-2xl border border-border bg-card/80 p-6 backdrop-blur-sm md:p-8">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 ring-1 ring-primary/20">
                <Lock className="h-5 w-5 text-primary" />
              </div>
              <h2 className="text-xl font-bold text-foreground md:text-2xl">
                3. Compartilhamento de Dados
              </h2>
            </div>
            <div className="space-y-3 text-sm leading-relaxed text-muted-foreground md:text-base">
              <p>
                <strong className="text-foreground">Não vendemos seus dados pessoais.</strong> Compartilhamos informações apenas quando necessário:
              </p>
              <ul className="ml-6 space-y-2 list-disc">
                <li><strong className="text-foreground">Processadores de Pagamento:</strong> Stripe e Asaas para transações seguras</li>
                <li><strong className="text-foreground">Provedores de Infraestrutura:</strong> Vercel, Supabase e serviços de hosting</li>
                <li><strong className="text-foreground">Obrigações Legais:</strong> Quando exigido por lei ou ordem judicial</li>
              </ul>
              <p className="mt-4 rounded-lg border-l-4 border-primary bg-primary/5 p-4">
                <strong className="text-foreground">Importante:</strong> Todos os nossos parceiros seguem rigorosos padrões de segurança e privacidade.
              </p>
            </div>
          </section>

          {/* Seção 4 */}
          <section className="rounded-2xl border border-border bg-card/80 p-6 backdrop-blur-sm md:p-8">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 ring-1 ring-primary/20">
                <Shield className="h-5 w-5 text-primary" />
              </div>
              <h2 className="text-xl font-bold text-foreground md:text-2xl">
                4. Segurança dos Dados
              </h2>
            </div>
            <div className="space-y-3 text-sm leading-relaxed text-muted-foreground md:text-base">
              <p>Implementamos medidas de segurança robustas:</p>
              <ul className="ml-6 space-y-2 list-disc">
                <li><strong className="text-foreground">Criptografia SSL/TLS:</strong> Todas as conexões são criptografadas</li>
                <li><strong className="text-foreground">Armazenamento Seguro:</strong> Dados protegidos em servidores seguros</li>
                <li><strong className="text-foreground">Autenticação Forte:</strong> Sistemas de login seguros com Supabase Auth</li>
                <li><strong className="text-foreground">Monitoramento 24/7:</strong> Detecção de atividades suspeitas</li>
                <li><strong className="text-foreground">Backups Regulares:</strong> Proteção contra perda de dados</li>
              </ul>
            </div>
          </section>

          {/* Seção 5 */}
          <section className="rounded-2xl border border-border bg-card/80 p-6 backdrop-blur-sm md:p-8">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 ring-1 ring-primary/20">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <h2 className="text-xl font-bold text-foreground md:text-2xl">
                5. Seus Direitos (LGPD)
              </h2>
            </div>
            <div className="space-y-3 text-sm leading-relaxed text-muted-foreground md:text-base">
              <p>De acordo com a Lei Geral de Proteção de Dados (LGPD), você tem direito a:</p>
              <ul className="ml-6 space-y-2 list-disc">
                <li><strong className="text-foreground">Acesso:</strong> Consultar seus dados pessoais armazenados</li>
                <li><strong className="text-foreground">Correção:</strong> Atualizar dados incompletos ou incorretos</li>
                <li><strong className="text-foreground">Exclusão:</strong> Solicitar a remoção de seus dados</li>
                <li><strong className="text-foreground">Portabilidade:</strong> Exportar seus dados em formato legível</li>
                <li><strong className="text-foreground">Revogação:</strong> Retirar consentimento a qualquer momento</li>
                <li><strong className="text-foreground">Oposição:</strong> Opor-se ao tratamento de dados</li>
              </ul>
            </div>
          </section>

          {/* Seção 6 */}
          <section className="rounded-2xl border border-border bg-card/80 p-6 backdrop-blur-sm md:p-8">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 ring-1 ring-primary/20">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <h2 className="text-xl font-bold text-foreground md:text-2xl">
                6. Cookies e Tecnologias de Rastreamento
              </h2>
            </div>
            <div className="space-y-3 text-sm leading-relaxed text-muted-foreground md:text-base">
              <p>Utilizamos cookies essenciais para:</p>
              <ul className="ml-6 space-y-2 list-disc">
                <li>Manter sua sessão autenticada</li>
                <li>Lembrar preferências de interface</li>
                <li>Analisar desempenho do site (Vercel Analytics)</li>
                <li>Garantir segurança e prevenir fraudes</li>
              </ul>
              <p className="mt-3">
                Você pode gerenciar cookies através das configurações do seu navegador.
              </p>
            </div>
          </section>

          {/* Seção 7 */}
          <section className="rounded-2xl border border-border bg-card/80 p-6 backdrop-blur-sm md:p-8">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 ring-1 ring-primary/20">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <h2 className="text-xl font-bold text-foreground md:text-2xl">
                7. Retenção de Dados
              </h2>
            </div>
            <div className="space-y-3 text-sm leading-relaxed text-muted-foreground md:text-base">
              <p>Mantemos seus dados pelo tempo necessário para:</p>
              <ul className="ml-6 space-y-2 list-disc">
                <li>Fornecer os serviços contratados</li>
                <li>Cumprir obrigações legais e fiscais (mínimo 5 anos)</li>
                <li>Resolver disputas e fazer cumprir acordos</li>
              </ul>
              <p className="mt-3">
                Após o cancelamento da conta, dados são anonimizados ou excluídos conforme legislação vigente.
              </p>
            </div>
          </section>

          {/* Seção 8 - Contato */}
          <section className="rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/10 to-accent/10 p-6 backdrop-blur-sm md:p-8">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 ring-1 ring-primary/20">
                <Mail className="h-5 w-5 text-primary" />
              </div>
              <h2 className="text-xl font-bold text-foreground md:text-2xl">
                8. Contato e DPO
              </h2>
            </div>
            <div className="space-y-4 text-sm leading-relaxed text-muted-foreground md:text-base">
              <p>
                Para exercer seus direitos, esclarecer dúvidas ou fazer solicitações relacionadas à privacidade, entre em contato:
              </p>
              <div className="rounded-lg border border-border bg-card/60 p-4">
                <p className="mb-2">
                  <strong className="text-foreground">E-mail:</strong>{" "}
                  <a href="mailto:privacidade@ghostcloaking.com" className="text-primary hover:underline">
                    privacidade@ghostcloaking.com
                  </a>
                </p>
                <p className="mb-2">
                  <strong className="text-foreground">WhatsApp:</strong>{" "}
                  <a href="https://wa.me/5567998661159" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                    +55 67 99866-1159
                  </a>
                </p>
                <p>
                  <strong className="text-foreground">Tempo de Resposta:</strong> Até 72 horas úteis
                </p>
              </div>
            </div>
          </section>

          {/* Seção 9 */}
          <section className="rounded-2xl border border-border bg-card/80 p-6 backdrop-blur-sm md:p-8">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 ring-1 ring-primary/20">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <h2 className="text-xl font-bold text-foreground md:text-2xl">
                9. Alterações nesta Política
              </h2>
            </div>
            <div className="space-y-3 text-sm leading-relaxed text-muted-foreground md:text-base">
              <p>
                Podemos atualizar esta Política de Privacidade periodicamente para refletir mudanças em nossas práticas ou na legislação.
              </p>
              <p>
                <strong className="text-foreground">Notificaremos você sobre alterações significativas</strong> através do e-mail cadastrado ou aviso destacado em nosso site.
              </p>
              <p>
                Recomendamos revisar esta página regularmente para se manter informado.
              </p>
            </div>
          </section>
        </div>

        {/* CTA Footer */}
        <div className="mt-12 text-center">
          <div className="rounded-2xl border border-border bg-card/80 p-8 backdrop-blur-sm">
            <h3 className="mb-3 text-xl font-bold text-foreground md:text-2xl">
              Tem dúvidas sobre privacidade?
            </h3>
            <p className="mb-6 text-sm text-muted-foreground md:text-base">
              Nossa equipe está pronta para ajudar você com qualquer questão
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:justify-center sm:gap-4">
              <Link href="/">
                <Button className="group relative overflow-hidden rounded-2xl border border-foreground/10 bg-foreground px-6 py-3 text-sm font-bold text-background shadow-xl transition-all hover:scale-[1.02] md:text-base">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Voltar ao Site
                </Button>
              </Link>
              <a
                href="https://wa.me/5567998661159?text=Olá!%20Tenho%20dúvidas%20sobre%20a%20Política%20de%20Privacidade"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button
                  variant="outline"
                  className="rounded-2xl border-2 px-6 py-3 text-sm font-bold md:text-base"
                >
                  <Mail className="mr-2 h-4 w-4" />
                  Falar com Suporte
                </Button>
              </a>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/60 bg-card/30 py-8 backdrop-blur-xl">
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
            <p className="text-sm text-muted-foreground">
              &copy; {new Date().getFullYear()} Ghost. Todos os direitos reservados.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}