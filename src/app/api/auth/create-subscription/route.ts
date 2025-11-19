import { NextRequest, NextResponse } from 'next/server';
import { createServiceRoleClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { user_id, cpf } = body;

    console.log('[Create Subscription] Request received:', { user_id, cpf: cpf ? '***' : 'missing' });

    // Validações
    if (!user_id || !cpf) {
      return NextResponse.json(
        { error: 'user_id e cpf são obrigatórios' },
        { status: 400 }
      );
    }

    // Sanitizar CPF (apenas números)
    const sanitizedCpf = cpf.toString().replace(/\D/g, '');
    
    if (sanitizedCpf.length !== 11) {
      return NextResponse.json(
        { error: 'CPF inválido' },
        { status: 400 }
      );
    }

    const supabase = createServiceRoleClient();

    // Verificar se já existe subscription para este user_id
    const { data: existingSubscription } = await supabase
      .from('user_subscriptions')
      .select('user_id')
      .eq('user_id', user_id)
      .maybeSingle();

    if (existingSubscription) {
      console.log('[Create Subscription] Subscription already exists for user');
      return NextResponse.json(
        { error: 'Assinatura já existe para este usuário' },
        { status: 400 }
      );
    }

    // Verificar se CPF já está cadastrado
    const { data: existingCpf } = await supabase
      .from('user_subscriptions')
      .select('cpf')
      .eq('cpf', sanitizedCpf)
      .maybeSingle();

    if (existingCpf) {
      console.log('[Create Subscription] CPF already registered');
      return NextResponse.json(
        { error: 'CPF já cadastrado no sistema' },
        { status: 400 }
      );
    }

    // Criar trial de 3 dias gratuito
    const trialEndsAt = new Date();
    trialEndsAt.setDate(trialEndsAt.getDate() + 3);

    const planExpiresAt = new Date();
    planExpiresAt.setDate(planExpiresAt.getDate() + 3); // Trial de 3 dias

    console.log('[Create Subscription] Creating subscription with trial:', {
      user_id,
      plan_type: 'free',
      trial_ends_at: trialEndsAt.toISOString(),
      plan_expires_at: planExpiresAt.toISOString(),
    });

    // Inserir novo registro
    const { data, error } = await supabase
      .from('user_subscriptions')
      .insert({
        user_id,
        cpf: sanitizedCpf,
        plan_type: 'free',
        plan_expires_at: planExpiresAt.toISOString(),
        is_admin: false,
      })
      .select()
      .single();

    if (error) {
      console.error('[Create Subscription] Database error:', error);
      return NextResponse.json(
        { error: 'Erro ao criar assinatura' },
        { status: 500 }
      );
    }

    console.log('[Create Subscription] Subscription created successfully');

    return NextResponse.json({
      success: true,
      subscription: data,
    });

  } catch (error) {
    console.error('[Create Subscription] Unexpected error:', error);
    return NextResponse.json(
      { error: 'Erro ao criar assinatura' },
      { status: 500 }
    );
  }
}
