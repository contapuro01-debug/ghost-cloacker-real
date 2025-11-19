-- ============================================
-- SETUP COMPLETO DO BANCO DE DADOS
-- Ghost Cloaking - Sistema de Pagamentos
-- ============================================

-- Este arquivo deve ser executado no Supabase SQL Editor
-- Todas as queries estao prontas para execucao

-- ============================================
-- PARTE 1: ADICIONAR COLUNAS FALTANTES
-- ============================================

ALTER TABLE user_subscriptions 
ADD COLUMN IF NOT EXISTS max_campaigns INTEGER DEFAULT 1,
ADD COLUMN IF NOT EXISTS max_clicks_per_month INTEGER DEFAULT 200,
ADD COLUMN IF NOT EXISTS trial_ends_at TEXT,
ADD COLUMN IF NOT EXISTS stripe_customer_id TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS stripe_subscription_id TEXT;

-- ============================================
-- PARTE 2: HABILITAR ROW LEVEL SECURITY (RLS)
-- ============================================

ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE clicks ENABLE ROW LEVEL SECURITY;
ALTER TABLE domains ENABLE ROW LEVEL SECURITY;

-- ============================================
-- PARTE 3: POLITICAS DE SEGURANCA - CAMPAIGNS
-- ============================================

CREATE POLICY "users_view_own_campaigns" ON campaigns
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "users_create_own_campaigns" ON campaigns
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "users_update_own_campaigns" ON campaigns
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "users_delete_own_campaigns" ON campaigns
  FOR DELETE USING (auth.uid() = user_id);

-- ============================================
-- PARTE 4: POLITICAS DE SEGURANCA - USER_SUBSCRIPTIONS
-- ============================================

CREATE POLICY "users_view_own_subscription" ON user_subscriptions
  FOR SELECT USING (auth.uid() = user_id);

-- ============================================
-- PARTE 5: POLITICAS DE SEGURANCA - CLICKS
-- ============================================

CREATE POLICY "users_view_own_clicks" ON clicks
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM campaigns
      WHERE campaigns.id = clicks.campaign_id
      AND campaigns.user_id = auth.uid()
    )
  );

CREATE POLICY "public_insert_clicks" ON clicks
  FOR INSERT WITH CHECK (true);

-- ============================================
-- PARTE 6: POLITICAS DE SEGURANCA - DOMAINS
-- ============================================

CREATE POLICY "users_view_own_domains" ON domains
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "users_create_own_domains" ON domains
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "users_update_own_domains" ON domains
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "users_delete_own_domains" ON domains
  FOR DELETE USING (auth.uid() = user_id);

-- ============================================
-- SETUP CONCLUIDO!
-- ============================================
-- Proximo passo: Configurar Stripe (veja INSTRUCOES-STRIPE.md)
