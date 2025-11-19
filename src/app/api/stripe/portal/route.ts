import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createServiceRoleClient } from '@/lib/supabase/server';
import { stripe } from '@/lib/stripe/server';

export async function POST(request: NextRequest) {
  try {
    // Check if Stripe is configured
    if (!stripe) {
      console.log('[Stripe Portal] Stripe not configured');
      return NextResponse.json(
        { error: 'Stripe não configurado. Adicione STRIPE_SECRET_KEY no .env' },
        { status: 503 }
      );
    }

    const body = await request.json();
    const { returnUrl } = body;

    console.log('[Stripe Portal] Request received');

    // Autenticar usuário
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      console.log('[Stripe Portal] Authentication failed');
      return NextResponse.json(
        { error: 'Autenticação necessária' },
        { status: 401 }
      );
    }

    console.log('[Stripe Portal] User authenticated:', user.id);

    // Buscar customer_id do usuário
    const supabaseAdmin = createServiceRoleClient();
    const { data: subscription } = await supabaseAdmin
      .from('user_subscriptions')
      .select('stripe_customer_id')
      .eq('user_id', user.id)
      .single();

    if (!subscription?.stripe_customer_id) {
      console.log('[Stripe Portal] No Stripe customer found');
      return NextResponse.json(
        { error: 'Cliente Stripe não encontrado' },
        { status: 404 }
      );
    }

    console.log('[Stripe Portal] Creating portal session for customer:', subscription.stripe_customer_id);

    // Criar sessão do portal
    const portalSession = await stripe.billingPortal.sessions.create({
      customer: subscription.stripe_customer_id,
      return_url: returnUrl || `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/dashboard`,
    });

    console.log('[Stripe Portal] Portal session created');

    return NextResponse.json({
      url: portalSession.url,
    });

  } catch (error) {
    console.error('[Stripe Portal] Error:', error);
    return NextResponse.json(
      { error: 'Erro ao criar sessão do portal' },
      { status: 500 }
    );
  }
}