"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Check, Sparkles, ArrowRight, Loader2 } from 'lucide-react';
import { getStripe } from '@/lib/stripe/client';

interface UpgradeModalProps {
  open: boolean;
  onClose: () => void;
  reason: string;
  currentPlan: string;
}

const PLANS = [
  {
    name: 'Mensal',
    price: 'R$ 97',
    period: 'mês',
    priceId: 'price_1SUVJZIso2RzF7MREJ0tJulp',
    planType: 'mensal',
    features: [
      '10 campanhas ativas',
      '50.000 cliques/mês',
      'Detecção avançada',
      'Analytics em tempo real',
      'Suporte prioritário',
    ],
  },
  {
    name: 'Trimestral',
    price: 'R$ 247',
    period: '3 meses',
    priceId: 'price_1SUVJXIso2RzF7MR7XnWvcVp',
    planType: 'trimestral',
    popular: true,
    features: [
      '25 campanhas ativas',
      '150.000 cliques/mês',
      'Tudo do plano Mensal',
      'Suporte 24/7',
      'API dedicada',
      'Economize R$ 44',
    ],
  },
  {
    name: 'Anual',
    price: 'R$ 847',
    period: 'ano',
    priceId: 'price_1SUVJRIso2RzF7MRhaNDsONz',
    planType: 'anual',
    features: [
      '✨ Campanhas ilimitadas',
      '✨ Cliques ilimitados',
      'Tudo do plano Trimestral',
      'Gerente de conta dedicado',
      'Infraestrutura dedicada',
      'Economize R$ 317',
    ],
  },
];

export function UpgradeModal({ open, onClose, reason, currentPlan }: UpgradeModalProps) {
  const router = useRouter();
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);

  const handleUpgrade = async (priceId: string, planType: string) => {
    setLoadingPlan(planType);

    try {
      const response = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ priceId, planType }),
      });

      const data = await response.json();

      if (data.error) {
        alert(data.error);
        return;
      }

      // Redirecionar para checkout
      const stripe = await getStripe();
      if (stripe && data.sessionId) {
        await stripe.redirectToCheckout({ sessionId: data.sessionId });
      } else if (data.url) {
        window.location.href = data.url;
      }
    } catch (error) {
      console.error('Upgrade error:', error);
      alert('Erro ao processar upgrade. Tente novamente.');
    } finally {
      setLoadingPlan(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-black text-foreground">
            Upgrade Necessário
          </DialogTitle>
          <DialogDescription className="text-base text-muted-foreground">
            {reason}
          </DialogDescription>
        </DialogHeader>

        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {PLANS.map((plan) => (
            <div
              key={plan.planType}
              className={`relative rounded-2xl border p-6 transition-all ${
                plan.popular
                  ? 'border-primary bg-gradient-to-b from-primary/10 to-card shadow-xl shadow-primary/20'
                  : 'border-border bg-card'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">
                    <Sparkles className="h-3 w-3" />
                    POPULAR
                  </span>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <h3 className="text-xl font-black text-foreground">{plan.name}</h3>
                </div>

                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-black text-foreground">{plan.price}</span>
                  <span className="text-sm text-muted-foreground">/{plan.period}</span>
                </div>

                <Button
                  onClick={() => handleUpgrade(plan.priceId, plan.planType)}
                  disabled={loadingPlan !== null}
                  className={`w-full rounded-xl py-5 font-bold transition-all ${
                    plan.popular
                      ? 'bg-primary hover:bg-primary/90 text-primary-foreground'
                      : 'bg-foreground hover:bg-foreground/90 text-background'
                  }`}
                >
                  {loadingPlan === plan.planType ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processando...
                    </>
                  ) : (
                    <>
                      Fazer Upgrade
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>

                <ul className="space-y-2 pt-2">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span className="text-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 text-center">
          <p className="text-sm text-muted-foreground">
            ✓ Pagamento 100% seguro via Stripe • ✓ Cancele a qualquer momento
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}