import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe/server';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    if (!stripe) {
      return NextResponse.json(
        { error: 'Stripe não configurado' },
        { status: 503 }
      );
    }

    const paymentIntent = await stripe.paymentIntents.retrieve(params.id);

    return NextResponse.json(paymentIntent);
  } catch (error: any) {
    console.error('[Payment Status] Error:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
