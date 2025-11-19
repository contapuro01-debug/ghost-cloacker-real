import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, Shield, Lock, FileText, AlertCircle } from "lucide-react"

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <Link href="/auth/sign-up">
            <Button variant="ghost" className="text-slate-300 hover:text-white hover:bg-slate-800">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar para Cadastro
            </Button>
          </Link>
        </div>

        <Card className="border-slate-700 bg-slate-800/50 backdrop-blur">
          <CardHeader>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 rounded-lg bg-blue-600/20 border border-blue-500/30">
                <FileText className="h-6 w-6 text-blue-400" />
              </div>
              <div>
                <CardTitle className="text-3xl text-white">Termos e Condições de Uso</CardTitle>
                <CardDescription className="text-slate-400">
                  Última atualização: {new Date().toLocaleDateString('pt-BR')}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="space-y-8 text-slate-300">
            {/* 1. Aceitação dos Termos */}
            <section>
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Shield className="h-5 w-5 text-blue-400" />
                1. Aceitação dos Termos
              </h2>
              <p className="leading-relaxed">
                Ao acessar e usar a plataforma GHOST Cloaking & Tracking, você concorda em cumprir e estar vinculado aos seguintes termos e condições de uso. Se você não concordar com qualquer parte destes termos, não deverá usar nossos serviços.
              </p>
            </section>

            {/* 2. Descrição do Serviço */}
            <section>
              <h2 className="text-xl font-bold text-white mb-4">2. Descrição do Serviço</h2>
              <p className="leading-relaxed mb-3">
                A GHOST é uma plataforma profissional de cloaking e tracking que oferece:
              </p>
              <ul className="list-disc list-inside space-y-2 pl-4">
                <li>Sistema de detecção e redirecionamento de tráfego</li>
                <li>Análise e rastreamento de cliques e conversões</li>
                <li>Proteção contra bots e crawlers de plataformas de anúncios</li>
                <li>Dashboard com analytics em tempo real</li>
              </ul>
            </section>

            {/* 3. Uso Responsável */}
            <section>
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-yellow-400" />
                3. Uso Responsável
              </h2>
              <p className="leading-relaxed mb-3">
                Você concorda em usar a plataforma de forma responsável e legal:
              </p>
              <ul className="list-disc list-inside space-y-2 pl-4">
                <li>Não usar o serviço para atividades ilegais ou fraudulentas</li>
                <li>Respeitar as políticas das plataformas de anúncios (Google, Facebook, TikTok, etc.)</li>
                <li>Não promover conteúdo proibido, ilegal ou prejudicial</li>
                <li>Ser o único responsável pelo conteúdo das suas campanhas</li>
              </ul>
            </section>

            {/* 4. Planos e Pagamentos */}
            <section>
              <h2 className="text-xl font-bold text-white mb-4">4. Planos e Pagamentos</h2>
              <ul className="list-disc list-inside space-y-2 pl-4">
                <li><strong className="text-white">Free Trial:</strong> 3 dias gratuitos com funcionalidades limitadas</li>
                <li><strong className="text-white">Planos Pagos:</strong> Mensal, Trimestral e Anual com diferentes limites</li>
                <li>Pagamentos processados via Stripe com segurança PCI-DSS</li>
                <li>Cancelamento pode ser feito a qualquer momento</li>
                <li>Não há reembolso para períodos já utilizados</li>
              </ul>
            </section>

            {/* 5. Privacidade e Dados */}
            <section>
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Lock className="h-5 w-5 text-green-400" />
                5. Privacidade e Proteção de Dados
              </h2>
              <p className="leading-relaxed mb-3">
                Levamos a sério a proteção dos seus dados:
              </p>
              <ul className="list-disc list-inside space-y-2 pl-4">
                <li>Coletamos apenas dados necessários para operação do serviço</li>
                <li>CPF é usado exclusivamente para identificação única de conta</li>
                <li>Dados de campanhas e cliques são armazenados de forma segura</li>
                <li>Não compartilhamos seus dados com terceiros sem consentimento</li>
                <li>Você pode solicitar exclusão dos seus dados a qualquer momento</li>
              </ul>
            </section>

            {/* 6. Limitações de Responsabilidade */}
            <section>
              <h2 className="text-xl font-bold text-white mb-4">6. Limitações de Responsabilidade</h2>
              <p className="leading-relaxed mb-3">
                A GHOST não se responsabiliza por:
              </p>
              <ul className="list-disc list-inside space-y-2 pl-4">
                <li>Banimentos ou suspensões de contas em plataformas de anúncios</li>
                <li>Perdas financeiras relacionadas às suas campanhas</li>
                <li>Interrupções temporárias do serviço por manutenção</li>
                <li>Mudanças nas políticas das plataformas de anúncios</li>
              </ul>
            </section>

            {/* 7. Garantias e SLA */}
            <section>
              <h2 className="text-xl font-bold text-white mb-4">7. Garantias de Serviço</h2>
              <ul className="list-disc list-inside space-y-2 pl-4">
                <li>Uptime de 99.9% (exceto manutenções programadas)</li>
                <li>Redirecionamento em menos de 50ms em média</li>
                <li>Suporte técnico via WhatsApp para planos pagos</li>
                <li>Backup diário de dados de campanhas</li>
              </ul>
            </section>

            {/* 8. Modificações nos Termos */}
            <section>
              <h2 className="text-xl font-bold text-white mb-4">8. Modificações nos Termos</h2>
              <p className="leading-relaxed">
                Reservamos o direito de modificar estes termos a qualquer momento. Mudanças significativas serão notificadas por email. O uso continuado da plataforma após mudanças constitui aceitação dos novos termos.
              </p>
            </section>

            {/* 9. Cancelamento e Término */}
            <section>
              <h2 className="text-xl font-bold text-white mb-4">9. Cancelamento e Término</h2>
              <p className="leading-relaxed mb-3">
                Você pode cancelar sua assinatura a qualquer momento:
              </p>
              <ul className="list-disc list-inside space-y-2 pl-4">
                <li>Acesse o dashboard e clique em "Gerenciar Assinatura"</li>
                <li>O acesso permanecerá ativo até o final do período pago</li>
                <li>Dados serão mantidos por 30 dias após cancelamento</li>
                <li>Reservamos o direito de suspender contas que violem os termos</li>
              </ul>
            </section>

            {/* 10. Contato */}
            <section className="pt-4 border-t border-slate-700">
              <h2 className="text-xl font-bold text-white mb-4">10. Contato</h2>
              <p className="leading-relaxed">
                Para questões sobre estes termos ou sobre o serviço, entre em contato:
              </p>
              <div className="mt-3 space-y-2">
                <p><strong className="text-white">WhatsApp:</strong> <a href="https://wa.me/5567998661159" className="text-blue-400 hover:text-blue-300 underline">+55 67 99866-1159</a></p>
                <p><strong className="text-white">Email:</strong> <a href="mailto:suporte@ghostcloaking.com" className="text-blue-400 hover:text-blue-300 underline">suporte@ghostcloaking.com</a></p>
              </div>
            </section>

            {/* Footer */}
            <div className="pt-8 border-t border-slate-700 text-center">
              <p className="text-slate-400 text-sm">
                Ao criar uma conta, você confirma que leu e concorda com estes termos.
              </p>
              <div className="mt-6">
                <Link href="/auth/sign-up">
                  <Button className="bg-blue-600 hover:bg-blue-700">
                    Concordo com os Termos - Criar Conta
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
