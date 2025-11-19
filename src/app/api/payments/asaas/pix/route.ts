import { NextRequest, NextResponse } from 'next/server';
import { asaas } from '@/lib/asaas';

export const dynamic = 'force-dynamic';

interface CreatePixPaymentRequest {
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  customerCpf?: string;
  value: number;
  description: string;
  planType?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: CreatePixPaymentRequest = await request.json();

    // Validação
    if (!body.customerName || !body.customerEmail || !body.value) {
      return NextResponse.json(
        { error: 'Campos obrigatórios: customerName, customerEmail, value' },
        { status: 400 }
      );
    }

    if (body.value <= 0) {
      return NextResponse.json(
        { error: 'Valor deve ser maior que zero' },
        { status: 400 }
      );
    }

    console.log('[Asaas PIX] Criando pagamento:', {
      name: body.customerName,
      email: body.customerEmail,
      value: body.value,
    });

    // 1. Criar ou buscar cliente
    const customer = await asaas.getOrCreateCustomer({
      name: body.customerName,
      email: body.customerEmail,
      cpfCnpj: body.customerCpf,
      phone: body.customerPhone,
    });

    console.log('[Asaas PIX] Cliente criado/encontrado:', customer.id);

    // 2. Criar pagamento PIX
    const payment = await asaas.createPixPayment({
      customerId: customer.id,
      value: body.value,
      description: body.description,
      externalReference: `${body.planType || 'plan'}_${Date.now()}`,
    });

    console.log('[Asaas PIX] Pagamento criado:', payment.id);

    // 3. Gerar QR Code
    const qrCode = await asaas.getPixQrCode(payment.id);

    console.log('[Asaas PIX] QR Code gerado com sucesso');

    // Retornar resposta
    return NextResponse.json({
      success: true,
      paymentId: payment.id,
      qrCode: {
        encodedImage: qrCode.encodedImage,
        payload: qrCode.payload,
        expirationDate: qrCode.expirationDate,
      },
      payment: {
        id: payment.id,
        value: payment.value,
        status: payment.status,
        dueDate: payment.dueDate,
        invoiceUrl: payment.invoiceUrl,
      },
    });
  } catch (error: any) {
    console.error('[Asaas PIX] Erro:', error);
    return NextResponse.json(
      { 
        error: error.message || 'Erro ao criar pagamento PIX',
        details: error.toString(),
      },
      { status: 500 }
    );
  }
}
