import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createServiceRoleClient } from '@/lib/supabase/server';
import { stripe, getPlanQuotas } from '@/lib/stripe/server';

export async function POST(request: NextRequest) {
  try {
    // Check if Stripe is configured
    if (!stripe) {
      console.log('[Stripe Checkout] Stripe not configured');
      return NextResponse.json(
        { error: 'Stripe não configurado. Adicione STRIPE_SECRET_KEY no .env' },
        { status: 503 }
      );
    }

    const body = await request.json();
    const { priceId, planType, guestCheckout, guestEmail, guestName, paymentMethod = 'card' } = body;

    console.log('[Stripe Checkout] Request received:', { 
      priceId, 
      planType, 
      guestCheckout, 
      guestEmail, 
      guestName, 
      paymentMethod 
    });

    // Validações
    if (!priceId || !planType) {
      return NextResponse.json(
        { error: 'priceId e planType são obrigatórios' },
        { status: 400 }
      );
    }

    // Se for guest checkout, validar email
    if (guestCheckout && !guestEmail) {
      return NextResponse.json(
        { error: 'Email é obrigatório para checkout como visitante' },
        { status: 400 }
      );
    }

    let customerId: string | undefined;
    let userId: string | undefined;
    let userEmail: string | undefined;
    let userName: string | undefined;

    // Se NÃO for guest checkout, autenticar usuário
    if (!guestCheckout) {
      const supabase = await createClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();

      if (authError || !user) {
        console.log('[Stripe Checkout] Authentication failed');
        return NextResponse.json(
          { error: 'Autenticação necessária' },
          { status: 401 }
        );
      }

      userId = user.id;
      userEmail = user.email;
      console.log('[Stripe Checkout] User authenticated:', userId);

      // Buscar subscription do usuário
      const supabaseAdmin = createServiceRoleClient();
      const { data: subscription } = await supabaseAdmin
        .from('user_subscriptions')
        .select('stripe_customer_id')
        .eq('user_id', userId)
        .single();

      customerId = subscription?.stripe_customer_id;

      // Criar ou recuperar cliente Stripe (apenas se tiver email)
      if (!customerId && userEmail) {
        console.log('[Stripe Checkout] Creating new Stripe customer');
        const customer = await stripe.customers.create({
          email: userEmail,
          metadata: {
            supabase_uid: userId,
          },
        });
        customerId = customer.id;

        // Salvar customer_id no banco
        await supabaseAdmin
          .from('user_subscriptions')
          .update({ stripe_customer_id: customerId })
          .eq('user_id', userId);

        console.log('[Stripe Checkout] Stripe customer created:', customerId);
      } else {
        console.log('[Stripe Checkout] Using existing Stripe customer:', customerId);
      }
    } else {
      // Guest Checkout - usar email/nome fornecidos
      userEmail = guestEmail;
      userName = guestName || 'Cliente Ghost';
      console.log('[Stripe Checkout] Guest checkout mode - email:', userEmail, 'name:', userName);
    }

    // 🆕 PIX: Se for PIX, criar PaymentIntent ao invés de Checkout Session
    if (paymentMethod === 'pix') {
      console.log('[Stripe Checkout] Creating PIX payment');
      
      try {
        // Buscar o preço para obter o valor
        const price = await stripe.prices.retrieve(priceId);
        const amount = price.unit_amount || 0;

        // Verificar se a currency é BRL
        if (price.currency !== 'brl') {
          console.error('[Stripe Checkout] PIX requires BRL currency, got:', price.currency);
          return NextResponse.json(
            { error: 'PIX está disponível apenas para pagamentos em BRL. Configure seus preços em Reais no Stripe Dashboard.' },
            { status: 400 }
          );
        }

        // Criar PaymentIntent para PIX
        const paymentIntentConfig: any = {
          amount,
          currency: 'brl',
          payment_method_types: ['pix'],
          metadata: {
            plan_type: planType,
            price_id: priceId,
            guest_checkout: guestCheckout ? 'true' : 'false',
            ...(userId && { supabase_uid: userId }),
            ...(userEmail && { customer_email: userEmail }),
            ...(userName && { customer_name: userName }),
          },
        };

        // Apenas adicionar customer se existir (usuário autenticado)
        if (customerId && !guestCheckout) {
          paymentIntentConfig.customer = customerId;
        }

        const paymentIntent = await stripe.paymentIntents.create(paymentIntentConfig);

        console.log('[Stripe Checkout] PIX payment intent created:', paymentIntent.id);

        return NextResponse.json({
          paymentIntentId: paymentIntent.id,
          clientSecret: paymentIntent.client_secret,
          type: 'pix',
        });
      } catch (pixError: any) {
        console.error('[Stripe Checkout] PIX Error:', pixError);
        
        // Mensagens de erro específicas para PIX
        if (pixError.type === 'StripeInvalidRequestError') {
          if (pixError.message.includes('payment method')) {
            return NextResponse.json(
              { error: 'PIX não está habilitado em sua conta Stripe. Ative PIX em: Dashboard > Settings > Payment methods' },
              { status: 400 }
            );
          }
        }
        
        return NextResponse.json(
          { error: 'Erro ao criar pagamento PIX: ' + pixError.message },
          { status: 500 }
        );
      }
    }

    // 💳 CARTÃO: Criar sessão de checkout normal
    const sessionConfig: any = {
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      payment_method_types: ['card'],
      success_url: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/welcome?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/#pricing`,
      billing_address_collection: 'required',
      subscription_data: {
        metadata: {
          plan_type: planType,
        },
      },
      metadata: {
        plan_type: planType,
        guest_checkout: guestCheckout ? 'true' : 'false',
        ...(userEmail && { customer_email: userEmail }),
        ...(userName && { customer_name: userName }),
      },
    };

    // Se tiver customerId (usuário autenticado), adicionar
    if (customerId) {
      sessionConfig.customer = customerId;
      sessionConfig.subscription_data.metadata.supabase_uid = userId;
      sessionConfig.metadata.supabase_uid = userId;
    } else if (userEmail) {
      // Se não tiver customer mas tiver email (guest checkout), adicionar email
      sessionConfig.customer_email = userEmail;
      console.log('[Stripe Checkout] Guest checkout with email:', userEmail);
    }

    const session = await stripe.checkout.sessions.create(sessionConfig);

    console.log('[Stripe Checkout] Session created:', session.id);

    return NextResponse.json({
      sessionId: session.id,
      url: session.url,
      type: 'card',
    });

  } catch (error) {
    console.error('[Stripe Checkout] Error:', error);
    return NextResponse.json(
      { error: 'Erro ao criar sessão de checkout' },
      { status: 500 }
    );
  }
}