import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  try {
    console.log('[Subscriptions Usage] Starting usage check');

    // Get authenticated user from Supabase
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      console.log('[Subscriptions Usage] Authentication failed:', authError?.message);
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    console.log('[Subscriptions Usage] User authenticated:', user.id);

    // ✅ FIX: Get user subscription from SUPABASE (not Turso)
    const { data: userSub, error: subError } = await supabase
      .from('user_subscriptions')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (subError || !userSub) {
      console.log('[Subscriptions Usage] No subscription found for user:', user.id, subError);
      return NextResponse.json(
        { error: 'Subscription not found' },
        { status: 404 }
      );
    }

    console.log('[Subscriptions Usage] Subscription found:', {
      maxCampaigns: userSub.max_campaigns,
      maxClicksPerMonth: userSub.max_clicks_per_month,
      isAdmin: userSub.is_admin
    });

    // Count user's campaigns from Supabase campaigns table
    const { count: campaignsCount, error: campaignsError } = await supabase
      .from('campaigns')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id);

    if (campaignsError) {
      console.error('[Subscriptions Usage] Error counting campaigns:', campaignsError);
    }

    const currentCampaigns = campaignsCount || 0;
    console.log('[Subscriptions Usage] Current campaigns:', currentCampaigns);

    // Calculate current month start date
    const now = new Date();
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthStartISO = currentMonthStart.toISOString();
    console.log('[Subscriptions Usage] Current month start:', monthStartISO);

    // Count clicks for current month from Supabase clicks table
    const { count: clicksCount, error: clicksError } = await supabase
      .from('clicks')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .gte('created_at', monthStartISO);

    if (clicksError) {
      console.error('[Subscriptions Usage] Error counting clicks:', clicksError);
    }

    const currentClicks = clicksCount || 0;
    console.log('[Subscriptions Usage] Current month clicks:', currentClicks);

    // Admin has unlimited access
    const isUnlimitedCampaigns = userSub.max_campaigns === -1 || userSub.is_admin;
    const isUnlimitedClicks = userSub.max_clicks_per_month === -1 || userSub.is_admin;

    // Calculate campaign usage
    const campaignLimit = isUnlimitedCampaigns ? -1 : userSub.max_campaigns;
    const campaignRemaining = isUnlimitedCampaigns ? -1 : Math.max(0, campaignLimit - currentCampaigns);
    const canCreateCampaign = isUnlimitedCampaigns || currentCampaigns < campaignLimit;

    // Calculate clicks usage
    const clicksLimit = isUnlimitedClicks ? -1 : userSub.max_clicks_per_month;
    const clicksRemaining = isUnlimitedClicks ? -1 : Math.max(0, clicksLimit - currentClicks);
    const clicksPercentage = isUnlimitedClicks ? 0 : (clicksLimit > 0 
      ? Math.min(100, Math.round((currentClicks / clicksLimit) * 100))
      : 0);

    // Check if any limit is exceeded
    const isOverLimit = !isUnlimitedCampaigns && !isUnlimitedClicks && (currentCampaigns >= campaignLimit || currentClicks >= clicksLimit);

    const response = {
      campaigns: {
        current: currentCampaigns,
        limit: campaignLimit,
        remaining: campaignRemaining,
        canCreate: canCreateCampaign
      },
      clicks: {
        current: currentClicks,
        limit: clicksLimit,
        remaining: clicksRemaining,
        percentage: clicksPercentage
      },
      isOverLimit
    };

    console.log('[Subscriptions Usage] Response:', response);

    return NextResponse.json(response, { status: 200 });

  } catch (error) {
    console.error('[Subscriptions Usage] Error:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error: ' + (error instanceof Error ? error.message : 'Unknown error')
      },
      { status: 500 }
    );
  }
}