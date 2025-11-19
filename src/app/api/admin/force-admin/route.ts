import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { db } from '@/db';
import { userSubscriptions } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Autenticação necessária' },
        { status: 401 }
      );
    }

    // VERIFICAÇÃO CRÍTICA: Apenas rafaelmacedoads@gmail.com pode usar esta API
    if (user.email !== 'rafaelmacedoads@gmail.com') {
      return NextResponse.json(
        { error: 'Acesso negado' },
        { status: 403 }
      );
    }

    // Verificar se subscription existe
    const existingSub = await db
      .select()
      .from(userSubscriptions)
      .where(eq(userSubscriptions.userId, user.id))
      .limit(1);

    if (existingSub.length === 0) {
      // Criar nova subscription ADMIN
      await db.insert(userSubscriptions).values({
        userId: user.id,
        cpf: '000.000.000-00', // CPF placeholder para admin
        planType: 'admin',
        planExpiresAt: new Date('2099-12-31').toISOString(),
        isAdmin: true,
        maxCampaigns: -1,
        maxClicksPerMonth: -1,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
    } else {
      // Atualizar subscription existente
      await db
        .update(userSubscriptions)
        .set({
          planType: 'admin',
          isAdmin: true,
          maxCampaigns: -1,
          maxClicksPerMonth: -1,
          planExpiresAt: new Date('2099-12-31').toISOString(),
          updatedAt: new Date().toISOString()
        })
        .where(eq(userSubscriptions.userId, user.id));
    }

    return NextResponse.json({
      success: true,
      message: 'Conta atualizada para ADMIN com sucesso'
    });

  } catch (error) {
    console.error('[FORCE-ADMIN] Erro:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}