-- ============================================
-- ADICIONAR CAMPO PARA DIFERENCIAR
-- BOT vs USUÁRIO BLOQUEADO POR FILTRO
-- ============================================

-- Adicionar coluna blocked_by_filter
ALTER TABLE public.clicks
ADD COLUMN IF NOT EXISTS blocked_by_filter TEXT;

-- Comentário explicativo
COMMENT ON COLUMN public.clicks.blocked_by_filter IS 'Indica qual filtro bloqueou o usuário: device, country, language, traffic_source. NULL se não foi bloqueado ou se é bot real.';

-- Índice para performance
CREATE INDEX IF NOT EXISTS clicks_blocked_by_filter_idx ON public.clicks(blocked_by_filter)
WHERE blocked_by_filter IS NOT NULL;
