# Revisao de Seguranca - Ghost Cloaking

## Implementacoes de Seguranca Concluidas

### 1. Rate Limiting

**Localizacao:** `src/lib/security/rate-limiter.ts`

**Configuracoes:**
- Auth endpoints: 5 req/min (login, registro, CPF check)
- API endpoints: 30 req/min (campanhas, analytics)
- Public endpoints: 100 req/min (tracking publico)
- Webhooks: 50 req/min (Stripe webhooks)

**Protecao contra:**
- Ataques de forca bruta
- DDoS de baixa escala
- Scraping excessivo
- Enumeracao de recursos

---

### 2. Validacao e Sanitizacao de Inputs

**Localizacao:** `src/lib/security/input-validator.ts`

**Validacoes implementadas:**

#### 2.1 Email
- Formato valido (RFC 5322)
- Normalizacao (lowercase, trim)
- Tamanho maximo: 255 caracteres
- Prevencao de SQL injection

#### 2.2 URLs (Safe Page, Offer Page, Custom Domain)
- Formato valido (new URL())
- Bloqueio de protocolos perigosos: javascript:, data:, vbscript:, file:
- Sanitizacao de parametros

#### 2.3 Slug
- Apenas [a-z0-9-]
- Tamanho: 3-100 caracteres
- Lowercase automatico

#### 2.4 CPF
- Validacao de digitos verificadores (algoritmo oficial)
- Deteccao de CPFs com todos os digitos iguais
- Sanitizacao (apenas numeros)
- Exatamente 11 digitos

#### 2.5 Arrays (countries, languages, devices, etc)
- Maximo de 50-100 itens
- Sanitizacao de cada string
- Remocao de HTML tags
- Tamanho maximo por item: 50 caracteres

#### 2.6 Strings Genericas
- Remocao de HTML tags
- Remocao de caracteres perigosos
- Trim e limitacao de tamanho

**Protecao contra:**
- XSS (Cross-Site Scripting)
- SQL Injection
- HTML Injection
- Path Traversal
- Command Injection

---

### 3. Security Headers

**Localizacao:** `src/lib/security/headers.ts` + `src/middleware.ts`

**Headers implementados:**
- X-Content-Type-Options: nosniff
- X-Frame-Options: DENY
- X-XSS-Protection: 1; mode=block
- Content-Security-Policy (CSP completo)
- Referrer-Policy: strict-origin-when-cross-origin
- Permissions-Policy: camera=(), microphone=(), geolocation=()
- Strict-Transport-Security: max-age=31536000; includeSubDomains

**Protecao contra:**
- Clickjacking (X-Frame-Options: DENY)
- MIME sniffing attacks
- Cross-site scripting (CSP)
- Man-in-the-middle (HSTS)
- Information leakage (Referrer-Policy)

---

### 4. Anti-Cache Headers

**Problema resolvido:** Campanhas de admin aparecendo em conta de usuario normal

**Solucao:**
- Cache-Control: no-store, no-cache, must-revalidate
- Pragma: no-cache
- Expires: 0

**Aplicado em:**
- Todas as rotas /api/*
- GET /api/campaigns (critico)
- GET /api/admin/users
- POST/PUT/DELETE de todas as APIs

---

### 5. Protecoes Especificas de Rotas

#### 5.1 /api/campaigns/*
- Rate limiting: 30 req/min
- Autenticacao obrigatoria
- Validacao de ownership (user_id)
- Sanitizacao de todos os inputs
- Anti-cache headers

#### 5.2 /api/auth/check-cpf
- Rate limiting: 5 req/min (anti-bruteforce)
- Validacao CPF com algoritmo oficial
- Sem autenticacao (rota publica)

#### 5.3 /api/admin/users
- Verificacao de is_admin antes de tudo
- Validacao de email, CPF, senha
- Anti-cache headers
- Forbidden (403) para nao-admins

#### 5.4 /api/stripe/webhook
- Verificacao de assinatura Stripe
- Rate limiting: 50 req/min
- Validacao de STRIPE_WEBHOOK_SECRET
- Retorna 200 mesmo com erro (evita retries)

---

### 6. Ownership Validation

**CRITICO:** Todas as operacoes verificam ownership do recurso

Aplicado em:
- GET campanhas (filtra por user_id)
- POST campanha (adiciona user_id)
- PUT campanha (verifica user_id)
- DELETE campanha (verifica user_id)

---

## Checklist de Seguranca

### Implementado
- [x] Rate limiting em todas as APIs
- [x] Validacao de inputs (email, URL, CPF, slug, arrays)
- [x] Sanitizacao de strings (anti-XSS)
- [x] Security headers (CSP, HSTS, X-Frame-Options)
- [x] Anti-cache headers (resolve bug de cache entre contas)
- [x] Ownership validation em todas as operacoes CRUD
- [x] Verificacao de admin em rotas admin
- [x] Validacao de assinatura Stripe em webhooks
- [x] Middleware global de seguranca

### Pendente (CRITICO - FAZER NO SUPABASE)
- [ ] Implementar RLS (Row Level Security) no Supabase
- [ ] Configurar STRIPE_WEBHOOK_SECRET no .env
- [ ] Testar webhook do Stripe com Stripe CLI

---

## Como Implementar RLS no Supabase

1. Acesse Supabase Dashboard
2. Va em SQL Editor
3. Execute o SQL abaixo:

```sql
-- Habilitar RLS em todas as tabelas
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE clicks ENABLE ROW LEVEL SECURITY;
ALTER TABLE domains ENABLE ROW LEVEL SECURITY;

-- CAMPAIGNS: Usuarios so veem suas proprias campanhas
CREATE POLICY "users_view_own_campaigns" ON campaigns
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "users_create_own_campaigns" ON campaigns
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "users_update_own_campaigns" ON campaigns
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "users_delete_own_campaigns" ON campaigns
  FOR DELETE USING (auth.uid() = user_id);

-- USER_SUBSCRIPTIONS: Usuarios so veem sua propria assinatura
CREATE POLICY "users_view_own_subscription" ON user_subscriptions
  FOR SELECT USING (auth.uid() = user_id);

-- CLICKS: Usuarios veem apenas cliques de suas campanhas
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

-- DOMAINS: Usuarios so veem seus proprios dominios
CREATE POLICY "users_view_own_domains" ON domains
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "users_create_own_domains" ON domains
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "users_update_own_domains" ON domains
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "users_delete_own_domains" ON domains
  FOR DELETE USING (auth.uid() = user_id);
```

---

## Resumo Executivo

**Status:** Seguranca robusta implementada

**Principais protecoes:**
1. Rate limiting contra ataques de forca bruta
2. Validacao rigorosa de todos os inputs
3. Headers de seguranca (CSP, HSTS, X-Frame-Options)
4. Ownership validation em todas as operacoes
5. Anti-cache headers (resolve bug critico)
6. Verificacao de assinatura em webhooks

**Proximo passo critico:**
Implementar RLS no Supabase seguindo o SQL acima

**Risco residual:**
Baixo, desde que o RLS seja implementado.