"use client";

import { useState, useEffect } from 'react';

interface SubscriptionLimits {
  campaigns: {
    current: number;
    limit: number;
    remaining: number;
    canCreate: boolean;
  };
  clicks: {
    current: number;
    limit: number;
    remaining: number;
    percentage: number;
  };
  isOverLimit: boolean;
}

interface Subscription {
  id: number;
  userId: string;
  cpf: string;
  planType: string;
  planExpiresAt: string;
  isAdmin: boolean;
  maxCampaigns: number;
  maxClicksPerMonth: number;
  trialEndsAt: string | null;
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  createdAt: string;
  updatedAt: string;
}

interface Usage {
  campaignsCount: number;
  clicksThisMonth: number;
}

interface FullSubscriptionData {
  subscription: Subscription;
  usage: Usage;
  limits: {
    maxCampaigns: number;
    maxClicksPerMonth: number;
  };
}

export function useSubscriptionLimits() {
  const [limits, setLimits] = useState<SubscriptionLimits | null>(null);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [usage, setUsage] = useState<Usage | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLimits = async () => {
    try {
      setIsLoading(true);
      
      // Buscar dados completos e limites de uso em paralelo
      const [limitsResponse, subscriptionResponse] = await Promise.all([
        fetch('/api/subscriptions/usage'),
        fetch('/api/subscriptions/current'),
      ]);

      if (!limitsResponse.ok || !subscriptionResponse.ok) {
        throw new Error('Erro ao carregar limites da assinatura');
      }

      const limitsData: SubscriptionLimits = await limitsResponse.json();
      const fullData: FullSubscriptionData = await subscriptionResponse.json();

      setLimits(limitsData);
      setSubscription(fullData.subscription);
      setUsage(fullData.usage);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
      console.error('Error fetching subscription limits:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLimits();
  }, []);

  const canCreateCampaign = limits?.campaigns.canCreate ?? false;
  const canTrackClicks = !limits?.isOverLimit ?? true;

  return {
    limits,
    subscription,
    usage,
    isLoading,
    error,
    canCreateCampaign,
    canTrackClicks,
    refetch: fetchLimits,
  };
}