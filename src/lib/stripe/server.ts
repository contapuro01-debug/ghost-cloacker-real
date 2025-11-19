import Stripe from 'stripe';

// Tornar Stripe opcional para não quebrar o build quando a key não existe
const stripeKey = process.env.STRIPE_SECRET_KEY;

export const stripe = stripeKey 
  ? new Stripe(stripeKey, {
      apiVersion: '2024-11-20.acacia',
      typescript: true,
    })
  : null;

// Planos de preço (em centavos - BRL)
export const PRICING_PLANS = {
  FREE: {
    name: 'Free Trial',
    price: 0,
    interval: null,
    features: {
      campaigns: 1,
      clicksPerMonth: 200,
      trialDays: 3,
    },
  },
  MENSAL: {
    name: 'Plano Mensal',
    price: 9700, // R$ 97,00
    interval: 'month' as const,
    features: {
      campaigns: 10,
      clicksPerMonth: 50000,
      trialDays: 0,
    },
  },
  TRIMESTRAL: {
    name: 'Plano Trimestral',
    price: 24700, // R$ 247,00
    interval: 'month' as const,
    intervalCount: 3,
    features: {
      campaigns: 25,
      clicksPerMonth: 150000,
      trialDays: 0,
    },
  },
  ANUAL: {
    name: 'Plano Anual',
    price: 84700, // R$ 847,00
    interval: 'year' as const,
    features: {
      campaigns: -1, // Ilimitado
      clicksPerMonth: -1, // Ilimitado
      trialDays: 0,
    },
  },
} as const;

// Helper para mapear plano para quotas
export function getPlanQuotas(planType: string) {
  switch (planType) {
    case 'free':
      return PRICING_PLANS.FREE.features;
    case 'mensal':
      return PRICING_PLANS.MENSAL.features;
    case 'trimestral':
      return PRICING_PLANS.TRIMESTRAL.features;
    case 'anual':
      return PRICING_PLANS.ANUAL.features;
    default:
      return PRICING_PLANS.FREE.features;
  }
}