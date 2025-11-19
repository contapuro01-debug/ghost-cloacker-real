import { NextRequest, NextResponse } from 'next/server';
import { createServiceRoleClient } from '@/lib/supabase/server';
import { InputValidator } from '@/lib/security/input-validator';
import { rateLimiters } from '@/lib/security/rate-limiter';
import { getRateLimitHeaders } from '@/lib/security/headers';

export async function POST(request: NextRequest) {
  try {
    // Rate limiting - mais restritivo para prevenir abusos
    const clientIp = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown';
    const rateLimitResult = await rateLimiters.auth.check(`cpf-check-${clientIp}`);
    
    if (!rateLimitResult.success) {
      return NextResponse.json(
        { 
          error: 'Muitas tentativas. Aguarde um momento.',
          code: 'RATE_LIMIT_EXCEEDED'
        },
        { 
          status: 429,
          headers: getRateLimitHeaders(5, 0, rateLimitResult.resetTime)
        }
      );
    }

    const body = await request.json();
    const { cpf } = body;

    console.log('[CPF Check] Request received:', { cpf: cpf ? '***' : 'missing' });

    // Validar CPF com algoritmo completo
    const cpfValidation = InputValidator.validateCpf(cpf);
    
    if (!cpfValidation.valid) {
      console.log('[CPF Check] Validation failed:', cpfValidation.error);
      return NextResponse.json(
        { 
          error: cpfValidation.error,
          code: 'INVALID_CPF'
        },
        { status: 400 }
      );
    }

    // Create Supabase service role client for public access
    const supabase = createServiceRoleClient();

    console.log('[CPF Check] Querying database for CPF...');

    // Query user_subscriptions table for existing CPF
    const { data, error } = await supabase
      .from('user_subscriptions')
      .select('cpf')
      .eq('cpf', cpfValidation.sanitized)
      .maybeSingle();

    if (error) {
      console.error('[CPF Check] Database error:', error);
      return NextResponse.json(
        { 
          error: 'Erro ao verificar CPF',
          code: 'DATABASE_ERROR'
        },
        { status: 500 }
      );
    }

    // Check if CPF exists
    if (data) {
      console.log('[CPF Check] CPF found in database');
      return NextResponse.json(
        {
          exists: true,
          message: 'CPF já cadastrado no sistema'
        },
        { status: 200 }
      );
    }

    console.log('[CPF Check] CPF not found in database');
    return NextResponse.json(
      {
        exists: false,
        message: 'CPF disponível'
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('[CPF Check] Unexpected error:', error);
    return NextResponse.json(
      { 
        error: 'Erro ao verificar CPF',
        code: 'INTERNAL_ERROR'
      },
      { status: 500 }
    );
  }
}