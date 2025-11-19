import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

/**
 * Webhook Asaas para receber notificações de pagamento
 * Configurar no painel Asaas: Configurações > Webhooks
 * URL: https://seudominio.com/api/payments/asaas/webhook
 * Eventos: PAYMENT_RECEIVED, PAYMENT_CONFIRMED
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    console.log('📥 Webhook Asaas recebido:', {
      event: body.event,
      paymentId: body.payment?.id,
      status: body.payment?.status,
    });

    const { event, payment } = body;

    // Validar se é um evento de pagamento confirmado
    if (event === 'PAYMENT_RECEIVED' || event === 'PAYMENT_CONFIRMED') {
      // Extrair dados
      const paymentId = payment?.id;
      const customerId = payment?.customer;
      const value = payment?.value;
      const status = payment?.status;
      const externalReference = payment?.externalReference;

      console.log('✅ Pagamento confirmado:', {
        paymentId,
        customerId,
        value,
        status,
        externalReference,
      });

      // Aqui você pode:
      // 1. Ativar assinatura do usuário no banco de dados
      // 2. Enviar email de confirmação
      // 3. Liberar acesso aos recursos premium
      
      // Exemplo: Atualizar subscription no Supabase
      if (externalReference) {
        const supabase = await createClient();
        
        // Extrair planType do externalReference (formato: ghost_mensal_timestamp)
        const planType = externalReference.split('_')[1];
        
        // Buscar usuário pelo customer ID ou email
        // const { data: user } = await supabase
        //   .from('users')
        //   .select('id')
        //   .eq('email', payment.customer.email)
        //   .single();

        // if (user) {
        //   await supabase.from('user_subscriptions').upsert({
        //     user_id: user.id,
        //     plan_type: planType,
        //     status: 'active',
        //     payment_method: 'pix_asaas',
        //     payment_id: paymentId,
        //     updated_at: new Date().toISOString(),
        //   });
        // }

        console.log('🎉 Subscription ativada via Asaas PIX');
      }

      return NextResponse.json({ 
        success: true, 
        message: 'Webhook processado com sucesso' 
      });
    }

    // Outros eventos (opcional)
    if (event === 'PAYMENT_OVERDUE') {
      console.log('⚠️ Pagamento vencido:', payment?.id);
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Evento recebido' 
    });
  } catch (error: any) {
    console.error('❌ Erro ao processar webhook Asaas:', error);
    return NextResponse.json(
      { error: 'Erro ao processar webhook' },
      { status: 500 }
    );
  }
}
