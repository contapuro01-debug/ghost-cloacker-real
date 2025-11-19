import { NextRequest, NextResponse } from 'next/server';
import { getAsaasClient } from '@/lib/asaas';

export async function POST(req: NextRequest) {
  try {
    // Check if Asaas is configured (usando Base64)
    const asaasKey = process.env.ASAAS_ENV === 'production'
      ? process.env.ASAAS_API_KEY_PROD_BASE64
      : process.env.ASAAS_API_KEY_SANDBOX;

    // DEBUG: Log para verificar o que está sendo lido
    console.log('[ASAAS-CHECKOUT] ASAAS_ENV:', process.env.ASAAS_ENV);
    console.log('[ASAAS-CHECKOUT] Key exists?', !!asaasKey);
    console.log('[ASAAS-CHECKOUT] Key length:', asaasKey?.length);

    if (!asaasKey) {
      return NextResponse.json(
        { error: 'Asaas não configurado. Entre em contato com o suporte.' },
        { status: 503 }
      );
    }

    const body = await req.json();
    const { name, email, cpfCnpj, amount, planType, description } = body;

    if (!name || !email || !amount || !cpfCnpj) {
      return NextResponse.json(
        { error: 'Dados incompletos (nome, email, CPF e valor são obrigatórios)' },
        { status: 400 }
      );
    }

    const asaas = getAsaasClient();

    // 1. Criar/buscar cliente COM CPF
    const customer = await asaas.getOrCreateCustomer({
      name,
      email,
      cpfCnpj,
    });

    // 2. Criar cobrança PIX
    const payment = await asaas.createPixPayment({
      customerId: customer.id,
      value: amount,
      description: description || `Assinatura Ghost - ${planType}`,
      externalReference: `ghost-${planType}-${Date.now()}`,
    });

    // 3. Gerar QR Code
    const pixQrCode = await asaas.getPixQrCode(payment.id);

    return NextResponse.json({
      success: true,
      paymentId: payment.id,
      pixQrCode: pixQrCode.encodedImage,
      pixCopyPaste: pixQrCode.payload,
      amount: payment.value,
      expirationDate: pixQrCode.expirationDate,
      status: payment.status,
    });

  } catch (error) {
    console.error('[ASAAS-CHECKOUT] Erro:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Erro ao processar pagamento' },
      { status: 500 }
    );
  }
}