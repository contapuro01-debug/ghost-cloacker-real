import { NextRequest, NextResponse } from 'next/server';
import { getAsaasClient } from '@/lib/asaas';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Check if Asaas is configured
    const asaasKey = process.env.ASAAS_ENV === 'production'
      ? process.env.ASAAS_API_KEY_PROD
      : process.env.ASAAS_API_KEY_SANDBOX;

    if (!asaasKey) {
      return NextResponse.json(
        { error: 'Asaas não configurado' },
        { status: 503 }
      );
    }

    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: 'ID do pagamento não fornecido' },
        { status: 400 }
      );
    }

    const asaas = getAsaasClient();
    const payment = await asaas.getPaymentStatus(id);

    // Verificar se foi pago
    const isPaid = payment.status === 'RECEIVED' || payment.status === 'CONFIRMED';

    return NextResponse.json({
      success: true,
      isPaid,
      status: payment.status,
      value: payment.value,
      dueDate: payment.dueDate,
      billingType: payment.billingType,
    });

  } catch (error) {
    console.error('[ASAAS-STATUS] Erro:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Erro ao verificar status' },
      { status: 500 }
    );
  }
}