import { headers } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { stripe, getPlanQuotas } from '@/lib/stripe/server';
import { createServiceRoleClient } from '@/lib/supabase/server';
import Stripe from 'stripe';

// Disable body parsing para receber raw body
export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    // Check if Stripe is configured
    if (!stripe) {
      console.log('[Stripe Webhook] Stripe not configured');
      return NextResponse.json(
        { error: 'Stripe not configured' },
        { status: 503 }
      );
    }

    const body = await request.text();
    const headersList = await headers();
    const signature = headersList.get('stripe-signature');

    if (!signature) {
      console.log('[Stripe Webhook] Missing signature');
      return NextResponse.json(
        { error: 'Missing signature' },
        { status: 400 }
      );
    }

    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!webhookSecret) {
      console.log('[Stripe Webhook] Missing webhook secret');
      return NextResponse.json(
        { error: 'Webhook secret not configured' },
        { status: 500 }
      );
    }

    // Verificar signature
    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch (err) {
      console.error('[Stripe Webhook] Signature verification failed:', err);
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 400 }
      );
    }

    console.log('[Stripe Webhook] Event received:', event.type);

    const supabaseAdmin = createServiceRoleClient();

    // Processar eventos
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const isGuestCheckout = session.metadata?.guest_checkout === 'true';
        
        console.log('[Stripe Webhook] Checkout completed:', {
          sessionId: session.id,
          customerId: session.customer,
          isGuestCheckout,
          email: session.customer_details?.email
        });

        // Se for guest checkout, criar conta automaticamente
        if (isGuestCheckout && session.customer_details?.email) {
          try {
            const email = session.customer_details.email;
            const planType = session.metadata?.plan_type || 'mensal';
            
            console.log('[Stripe Webhook] Creating account for guest checkout:', email);

            // Verificar se já existe conta com esse email
            const { data: existingUser } = await supabaseAdmin.auth.admin.listUsers();
            const userExists = existingUser.users.find(u => u.email === email);

            let userId: string;

            if (userExists) {
              console.log('[Stripe Webhook] User already exists:', userExists.id);
              userId = userExists.id;
            } else {
              // Criar conta no Supabase com senha temporária
              const tempPassword = Math.random().toString(36).slice(-12) + 'A1!';
              
              const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
                email,
                password: tempPassword,
                email_confirm: true, // Auto-confirmar email
              });

              if (createError || !newUser.user) {
                console.error('[Stripe Webhook] Failed to create user:', createError);
                break;
              }

              userId = newUser.user.id;
              console.log('[Stripe Webhook] New user created:', userId);

              // TODO: Enviar email com instruções de reset de senha
              // Por enquanto, usuário pode usar "Esqueci minha senha" no login
            }

            // Atualizar customer do Stripe com o user_id
            if (session.customer && typeof session.customer === 'string') {
              await stripe.customers.update(session.customer, {
                metadata: {
                  supabase_uid: userId,
                },
              });
            }

            // Criar ou atualizar subscription no banco
            const quotas = getPlanQuotas(planType);
            const expiresAt = new Date();
            
            // Calcular expiração baseado no plano
            if (planType === 'mensal') {
              expiresAt.setMonth(expiresAt.getMonth() + 1);
            } else if (planType === 'trimestral') {
              expiresAt.setMonth(expiresAt.getMonth() + 3);
            } else if (planType === 'anual') {
              expiresAt.setFullYear(expiresAt.getFullYear() + 1);
            }

            // Verificar se já existe subscription
            const { data: existingSubscription } = await supabaseAdmin
              .from('user_subscriptions')
              .select('id')
              .eq('user_id', userId)
              .single();

            if (existingSubscription) {
              // Atualizar
              await supabaseAdmin
                .from('user_subscriptions')
                .update({
                  plan_type: planType,
                  plan_expires_at: expiresAt.toISOString(),
                  stripe_customer_id: session.customer as string,
                  max_campaigns: quotas.campaigns,
                  max_clicks_per_month: quotas.clicksPerMonth,
                  updated_at: new Date().toISOString(),
                })
                .eq('user_id', userId);
            } else {
              // Criar
              await supabaseAdmin
                .from('user_subscriptions')
                .insert({
                  user_id: userId,
                  plan_type: planType,
                  plan_expires_at: expiresAt.toISOString(),
                  stripe_customer_id: session.customer as string,
                  max_campaigns: quotas.campaigns,
                  max_clicks_per_month: quotas.clicksPerMonth,
                });
            }

            console.log('[Stripe Webhook] Guest account setup completed successfully');
          } catch (error) {
            console.error('[Stripe Webhook] Error creating guest account:', error);
          }
        }
        break;
      }

      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        const userId = subscription.metadata.supabase_uid;
        const planType = subscription.metadata.plan_type || 'mensal';

        console.log('[Stripe Webhook] Processing subscription:', {
          userId,
          planType,
          status: subscription.status
        });

        if (!userId) {
          console.error('[Stripe Webhook] Missing user_id in metadata');
          break;
        }

        // Calcular data de expiração
        const expiresAt = new Date(subscription.current_period_end * 1000).toISOString();

        // Obter quotas do plano
        const quotas = getPlanQuotas(planType);

        // Atualizar subscription no banco
        await supabaseAdmin
          .from('user_subscriptions')
          .update({
            plan_type: planType,
            plan_expires_at: expiresAt,
            stripe_subscription_id: subscription.id,
            max_campaigns: quotas.campaigns,
            max_clicks_per_month: quotas.clicksPerMonth,
            updated_at: new Date().toISOString(),
          })
          .eq('user_id', userId);

        console.log('[Stripe Webhook] Subscription updated successfully');
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        const userId = subscription.metadata.supabase_uid;

        console.log('[Stripe Webhook] Subscription deleted for user:', userId);

        if (!userId) {
          console.error('[Stripe Webhook] Missing user_id in metadata');
          break;
        }

        // Resetar para plano free
        const freeQuotas = getPlanQuotas('free');

        await supabaseAdmin
          .from('user_subscriptions')
          .update({
            plan_type: 'free',
            plan_expires_at: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
            stripe_subscription_id: null,
            max_campaigns: freeQuotas.campaigns,
            max_clicks_per_month: freeQuotas.clicksPerMonth,
            updated_at: new Date().toISOString(),
          })
          .eq('user_id', userId);

        console.log('[Stripe Webhook] User downgraded to free plan');
        break;
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice;
        console.log('[Stripe Webhook] Payment succeeded:', invoice.id);
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        console.log('[Stripe Webhook] Payment failed:', invoice.id);
        break;
      }

      default:
        console.log('[Stripe Webhook] Unhandled event type:', event.type);
    }

    return NextResponse.json({ received: true });

  } catch (error) {
    console.error('[Stripe Webhook] Error:', error);
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    );
  }
}