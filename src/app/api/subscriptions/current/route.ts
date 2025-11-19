import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  try {
    console.log('[Subscriptions Current] Fetching current user subscription');

    // Get authenticated user from Supabase Auth
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      console.log('[Subscriptions Current] Authentication failed:', authError?.message);
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    console.log('[Subscriptions Current] User authenticated:', user.id);

    // Fetch user subscription from Supabase
    const { data: subscription, error: subscriptionError } = await supabase
      .from('user_subscriptions')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (subscriptionError) {
      console.error('[Subscriptions Current] Subscription fetch error:', subscriptionError);
      if (subscriptionError.code === 'PGRST116') {
        return NextResponse.json(
          { error: 'Subscription not found' },
          { status: 404 }
        );
      }
      return NextResponse.json(
        { error: 'Failed to fetch subscription: ' + subscriptionError.message },
        { status: 500 }
      );
    }

    console.log('[Subscriptions Current] Subscription found for user:', user.id);

    // Get campaigns count
    const { count: campaignsCount, error: campaignsError } = await supabase
      .from('campaigns')
      .select('id', { count: 'exact' })
      .eq('user_id', user.id);

    if (campaignsError) {
      console.error('[Subscriptions Current] Campaigns count error:', campaignsError);
      return NextResponse.json(
        { error: 'Failed to fetch campaigns count: ' + campaignsError.message },
        { status: 500 }
      );
    }

    console.log('[Subscriptions Current] Campaigns count:', campaignsCount);

    // Get clicks count for current month
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
    
    const { count: clicksThisMonth, error: clicksError } = await supabase
      .from('clicks')
      .select('id, campaigns!inner(user_id)', { count: 'exact' })
      .gte('created_at', startOfMonth)
      .eq('campaigns.user_id', user.id);

    if (clicksError) {
      console.error('[Subscriptions Current] Clicks count error:', clicksError);
      return NextResponse.json(
        { error: 'Failed to fetch clicks count: ' + clicksError.message },
        { status: 500 }
      );
    }

    console.log('[Subscriptions Current] Clicks this month:', clicksThisMonth);

    // Build response
    const response = {
      subscription: {
        id: subscription.id,
        userId: subscription.user_id,
        cpf: subscription.cpf,
        planType: subscription.plan_type,
        planExpiresAt: subscription.plan_expires_at,
        isAdmin: subscription.is_admin,
        maxCampaigns: subscription.max_campaigns,
        maxClicksPerMonth: subscription.max_clicks_per_month,
        trialEndsAt: subscription.trial_ends_at,
        stripeCustomerId: subscription.stripe_customer_id,
        stripeSubscriptionId: subscription.stripe_subscription_id,
        createdAt: subscription.created_at,
        updatedAt: subscription.updated_at,
      },
      usage: {
        campaignsCount: campaignsCount || 0,
        clicksThisMonth: clicksThisMonth || 0,
      },
      limits: {
        maxCampaigns: subscription.max_campaigns,
        maxClicksPerMonth: subscription.max_clicks_per_month,
      },
    };

    console.log('[Subscriptions Current] Response prepared successfully');

    return NextResponse.json(response, { status: 200 });

  } catch (error) {
    console.error('[Subscriptions Current] Unexpected error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + (error instanceof Error ? error.message : 'Unknown error') },
      { status: 500 }
    );
  }
}