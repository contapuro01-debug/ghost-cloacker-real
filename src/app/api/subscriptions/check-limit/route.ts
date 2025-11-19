import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    console.log('[Subscriptions Check-Limit] Starting limit check');
    
    // Authenticate user via Supabase
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      console.log('[Subscriptions Check-Limit] Authentication failed:', authError?.message);
      return NextResponse.json({ 
        error: 'Authentication required',
        code: 'UNAUTHORIZED' 
      }, { status: 401 });
    }
    
    console.log('[Subscriptions Check-Limit] Authenticated user:', user.id);
    
    // Parse request body
    const body = await request.json();
    const { limitType } = body;
    
    // Validate limitType if provided
    if (limitType && !['campaigns', 'clicks'].includes(limitType)) {
      console.log('[Subscriptions Check-Limit] Invalid limitType:', limitType);
      return NextResponse.json({ 
        error: 'Invalid limitType. Must be "campaigns" or "clicks"',
        code: 'INVALID_LIMIT_TYPE' 
      }, { status: 400 });
    }
    
    console.log('[Subscriptions Check-Limit] Limit type:', limitType || 'all');
    
    // ✅ FIX: Get user subscription from SUPABASE (not Turso)
    const { data: subscription, error: subError } = await supabase
      .from('user_subscriptions')
      .select('*')
      .eq('user_id', user.id)
      .single();
    
    if (subError || !subscription) {
      console.log('[Subscriptions Check-Limit] No subscription found for user:', user.id, subError);
      return NextResponse.json({ 
        error: 'User subscription not found',
        code: 'SUBSCRIPTION_NOT_FOUND' 
      }, { status: 404 });
    }
    
    console.log('[Subscriptions Check-Limit] User subscription:', {
      planType: subscription.plan_type,
      maxCampaigns: subscription.max_campaigns,
      maxClicksPerMonth: subscription.max_clicks_per_month,
      isAdmin: subscription.is_admin
    });
    
    // ✅ ADMIN FIX: Check if unlimited
    const isUnlimitedCampaigns = subscription.max_campaigns === -1 || subscription.is_admin;
    const isUnlimitedClicks = subscription.max_clicks_per_month === -1 || subscription.is_admin;
    
    let allowed = true;
    let reason = '';
    const currentUsage: { campaigns?: number; clicks?: number } = {};
    const limits: { maxCampaigns?: number; maxClicksPerMonth?: number } = {};
    
    // Check campaigns limit if needed
    if (!limitType || limitType === 'campaigns') {
      console.log('[Subscriptions Check-Limit] Checking campaigns limit');
      
      // ✅ FIX: Count campaigns from SUPABASE
      const { count: campaignsCount } = await supabase
        .from('campaigns')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id);
      
      currentUsage.campaigns = campaignsCount || 0;
      limits.maxCampaigns = isUnlimitedCampaigns ? -1 : subscription.max_campaigns;
      
      console.log('[Subscriptions Check-Limit] Campaigns:', {
        current: currentUsage.campaigns,
        max: limits.maxCampaigns,
        unlimited: isUnlimitedCampaigns
      });
      
      // ✅ ADMIN FIX: Only check limit if not unlimited
      if (!isUnlimitedCampaigns && currentUsage.campaigns >= subscription.max_campaigns) {
        allowed = false;
        reason = `Campaign limit reached. You have ${currentUsage.campaigns} of ${subscription.max_campaigns} campaigns.`;
      }
    }
    
    // Check clicks limit if needed
    if (!limitType || limitType === 'clicks') {
      console.log('[Subscriptions Check-Limit] Checking clicks limit');
      
      // Get start of current month
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
      
      // ✅ FIX: Count clicks from SUPABASE
      const { count: clicksCount } = await supabase
        .from('clicks')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .gte('clicked_at', startOfMonth);
      
      currentUsage.clicks = clicksCount || 0;
      limits.maxClicksPerMonth = isUnlimitedClicks ? -1 : subscription.max_clicks_per_month;
      
      console.log('[Subscriptions Check-Limit] Clicks:', {
        current: currentUsage.clicks,
        max: limits.maxClicksPerMonth,
        unlimited: isUnlimitedClicks
      });
      
      // ✅ ADMIN FIX: Only check limit if not unlimited
      if (!isUnlimitedClicks && currentUsage.clicks >= subscription.max_clicks_per_month) {
        allowed = false;
        if (reason) {
          reason += ' Additionally, ';
        }
        reason += `Monthly clicks limit reached. You have ${currentUsage.clicks} of ${subscription.max_clicks_per_month} clicks this month.`;
      }
    }
    
    if (allowed && !reason) {
      reason = isUnlimitedCampaigns || isUnlimitedClicks ? 'Unlimited access' : 'Usage is within limits';
    }
    
    const response = {
      allowed,
      reason,
      currentUsage,
      limits,
      upgradeRequired: !allowed
    };
    
    console.log('[Subscriptions Check-Limit] Check complete:', response);
    
    return NextResponse.json(response, { status: 200 });
    
  } catch (error) {
    console.error('[Subscriptions Check-Limit] Error:', error);
    return NextResponse.json({ 
      error: 'Internal server error: ' + (error instanceof Error ? error.message : 'Unknown error'),
      code: 'INTERNAL_ERROR'
    }, { status: 500 });
  }
}