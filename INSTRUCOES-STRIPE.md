# 🚀 Instruções Completas: Configuração do Stripe

## ✅ O Que Já Foi Implementado

- ✅ Infraestrutura completa de pagamentos (Stripe SDK instalado)
- ✅ APIs de checkout (`/api/stripe/checkout`)
- ✅ APIs de portal de billing (`/api/stripe/portal`)
- ✅ Webhook handler (`/api/stripe/webhook`)
- ✅ Sistema de limites e quotas no banco de dados
- ✅ Feature gating (bloqueio de criação de campanhas)
- ✅ Modal de upgrade
- ✅ Página de planos na homepage

---

## 📋 Passos para Configurar o Stripe

### **1. Criar Conta no Stripe**

1. Acesse [https://dashboard.stripe.com/register](https://dashboard.stripe.com/register)
2. Crie uma conta (gratuita)
3. Ative o **Modo de Teste** (toggle azul no canto superior direito)

---

### **2. Obter Chaves de API**

1. Vá em **Developers > API Keys** ([link direto](https://dashboard.stripe.com/test/apikeys))
2. Copie as seguintes chaves:
   - **Publishable key** (começa com `pk_test_...`)
   - **Secret key** (começa com `sk_test_...`) - clique em "Reveal test key"

3. Adicione ao seu arquivo `.env`:

```env
# Stripe Keys (Modo de Teste)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_XXXXXXXXXXXXXXXXXXXXXXXXXX
STRIPE_SECRET_KEY=sk_test_XXXXXXXXXXXXXXXXXXXXXXXXXX

# URL do site (para redirects)
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

---

### **3. Criar Produtos e Preços no Stripe**

#### **Opção A: Criar Manualmente no Dashboard (Recomendado)**

1. Acesse **Products** no menu lateral ([link](https://dashboard.stripe.com/test/products))
2. Clique em **+ Add product**

**Produto 1: Plano Mensal**
- **Name:** Plano Mensal
- **Description:** Ideal para começar com tráfego pago
- **Pricing model:** Standard pricing
- **Price:** R$ 97,00 (BRL)
- **Billing period:** Monthly
- **Payment type:** Recurring
- Clique em **Save product**
- **COPIE O PRICE ID** (começa com `price_...`)

**Produto 2: Plano Trimestral**
- **Name:** Plano Trimestral
- **Description:** Melhor custo-benefício para escalar
- **Price:** R$ 247,00 (BRL)
- **Billing period:** Every 3 months (Custom: 3 months)
- Clique em **Save product**
- **COPIE O PRICE ID**

**Produto 3: Plano Anual**
- **Name:** Plano Anual
- **Description:** Para agências e grandes anunciantes
- **Price:** R$ 847,00 (BRL)
- **Billing period:** Yearly
- Clique em **Save product**
- **COPIE O PRICE ID**

#### **Opção B: Criar via API (Avançado)**

Execute este script Node.js uma única vez:

```javascript
// scripts/setup-stripe-products.js
const Stripe = require('stripe');
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

async function setupProducts() {
  // Plano Mensal
  const mensal = await stripe.products.create({
    name: 'Plano Mensal',
    description: 'Ideal para começar com tráfego pago',
    metadata: { campaigns: '10', clicks_per_month: '50000' },
  });
  
  const mensalPrice = await stripe.prices.create({
    product: mensal.id,
    unit_amount: 9700, // R$ 97,00
    currency: 'brl',
    recurring: { interval: 'month' },
  });
  
  console.log('Mensal Price ID:', mensalPrice.id);
  
  // Plano Trimestral
  const trimestral = await stripe.products.create({
    name: 'Plano Trimestral',
    description: 'Melhor custo-benefício para escalar',
    metadata: { campaigns: '25', clicks_per_month: '150000' },
  });
  
  const trimestralPrice = await stripe.prices.create({
    product: trimestral.id,
    unit_amount: 24700, // R$ 247,00
    currency: 'brl',
    recurring: { interval: 'month', interval_count: 3 },
  });
  
  console.log('Trimestral Price ID:', trimestralPrice.id);
  
  // Plano Anual
  const anual = await stripe.products.create({
    name: 'Plano Anual',
    description: 'Para agências e grandes anunciantes',
    metadata: { campaigns: '-1', clicks_per_month: '-1' }, // -1 = ilimitado
  });
  
  const anualPrice = await stripe.prices.create({
    product: anual.id,
    unit_amount: 84700, // R$ 847,00
    currency: 'brl',
    recurring: { interval: 'year' },
  });
  
  console.log('Anual Price ID:', anualPrice.id);
}

setupProducts().catch(console.error);
```

Rodando o script:
```bash
node scripts/setup-stripe-products.js
```

---

### **4. Atualizar Price IDs no Código**

Após criar os produtos, você terá 3 Price IDs. Atualize os seguintes arquivos:

#### **Arquivo 1: `src/app/page.tsx`**

Localize as seções `PricingCard` e substitua:

```tsx
// Linha ~580 (Plano Mensal)
priceId="PRICE_ID_MENSAL"  // ← Substitua pelo seu price_xxxxx

// Linha ~600 (Plano Trimestral)
priceId="PRICE_ID_TRIMESTRAL"  // ← Substitua pelo seu price_xxxxx

// Linha ~620 (Plano Anual)
priceId="PRICE_ID_ANUAL"  // ← Substitua pelo seu price_xxxxx
```

#### **Arquivo 2: `src/components/upgrade-modal.tsx`**

Localize o array `PLANS` (linha ~20) e atualize:

```tsx
const PLANS = [
  {
    name: 'Mensal',
    price: 'R$ 97',
    period: 'mês',
    priceId: 'price_XXXXXXXXXXXXXXXX', // ← Cole seu Price ID aqui
    planType: 'mensal',
    features: [ /* ... */ ],
  },
  {
    name: 'Trimestral',
    price: 'R$ 247',
    period: '3 meses',
    priceId: 'price_XXXXXXXXXXXXXXXX', // ← Cole seu Price ID aqui
    planType: 'trimestral',
    popular: true,
    features: [ /* ... */ ],
  },
  {
    name: 'Anual',
    price: 'R$ 847',
    period: 'ano',
    priceId: 'price_XXXXXXXXXXXXXXXX', // ← Cole seu Price ID aqui
    planType: 'anual',
    features: [ /* ... */ ],
  },
];
```

---

### **5. Configurar Webhook**

Os webhooks permitem que o Stripe notifique sua aplicação sobre eventos (pagamentos, assinaturas canceladas, etc.).

#### **Durante Desenvolvimento (Localhost)**

1. Instale a Stripe CLI:
   ```bash
   # macOS
   brew install stripe/stripe-cli/stripe
   
   # Windows (Chocolatey)
   choco install stripe-cli
   
   # Linux
   # Baixe em: https://github.com/stripe/stripe-cli/releases
   ```

2. Autentique:
   ```bash
   stripe login
   ```

3. Encaminhe webhooks para localhost:
   ```bash
   stripe listen --forward-to localhost:3000/api/stripe/webhook
   ```

4. A CLI mostrará um **webhook signing secret** (começa com `whsec_...`). Copie e adicione ao `.env`:
   ```env
   STRIPE_WEBHOOK_SECRET=whsec_XXXXXXXXXXXXXXXXXXXXXXXXXX
   ```

5. **Deixe este terminal rodando** enquanto desenvolve!

#### **Em Produção (Vercel/Deploy)**

1. Acesse **Developers > Webhooks** ([link](https://dashboard.stripe.com/test/webhooks))
2. Clique em **+ Add endpoint**
3. **Endpoint URL:** `https://seu-dominio.com/api/stripe/webhook`
4. **Events to send:** Selecione:
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `checkout.session.completed`
5. Clique em **Add endpoint**
6. Copie o **Signing secret** (whsec_...) e adicione como variável de ambiente no Vercel:
   ```
   STRIPE_WEBHOOK_SECRET=whsec_XXXXXXXXXXXXXXXXXXXXXXXXXX
   ```

---

### **6. Testar o Sistema**

#### **Teste 1: Checkout**

1. Acesse `http://localhost:3000/#pricing`
2. Clique em **Assinar Agora** em qualquer plano
3. Faça login (ou crie uma conta)
4. Use os cartões de teste do Stripe:
   - **Sucesso:** `4242 4242 4242 4242`
   - **Falha:** `4000 0000 0000 0002`
   - **CVV:** Qualquer 3 dígitos
   - **Data:** Qualquer data futura
5. Complete o checkout

#### **Teste 2: Webhook (Localhost)**

Com a CLI rodando (`stripe listen`), simule eventos:

```bash
# Simular assinatura criada
stripe trigger customer.subscription.created

# Simular pagamento bem-sucedido
stripe trigger invoice.payment_succeeded
```

Verifique os logs no terminal da CLI e no console do Next.js.

#### **Teste 3: Limites**

1. Crie uma campanha (`/dashboard/campaigns/new`)
2. Tente criar outra campanha (plano free permite apenas 1)
3. Deve aparecer o modal de upgrade

---

### **7. Adicionar Coluna CPF no Supabase**

**IMPORTANTE:** Este passo é necessário para o sistema de CPF funcionar!

1. Acesse [Supabase Dashboard](https://supabase.com/dashboard)
2. Vá em **SQL Editor** → **New query**
3. Cole e execute:

```sql
-- Adicionar coluna CPF na tabela user_subscriptions
ALTER TABLE user_subscriptions 
ADD COLUMN IF NOT EXISTS cpf TEXT UNIQUE;

-- Criar índice para performance
CREATE INDEX IF NOT EXISTS idx_user_subscriptions_cpf 
ON user_subscriptions(cpf);

-- Adicionar comentário
COMMENT ON COLUMN user_subscriptions.cpf IS 'CPF do usuário (apenas números, 11 dígitos)';
```

4. Clique em **Run**
5. Pronto! ✅

---

## 🔒 Modo Produção

Quando estiver pronto para produção:

1. **Ative o Modo Live** no Stripe (toggle no canto superior direito)
2. Crie os mesmos produtos no modo Live
3. Obtenha novas chaves:
   - `pk_live_...` → `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
   - `sk_live_...` → `STRIPE_SECRET_KEY`
4. Configure webhook para URL de produção
5. Atualize os Price IDs no código

---

## 🆘 Troubleshooting

### **Erro: "Invalid API Key"**
- Verifique se copiou as chaves corretas (test ou live)
- Certifique-se de que não há espaços extras no `.env`

### **Webhook não dispara**
- Localhost: Verifique se `stripe listen` está rodando
- Produção: Verifique se a URL do webhook está correta
- Verifique se `STRIPE_WEBHOOK_SECRET` está definida

### **Checkout não abre**
- Verifique console do navegador para erros
- Certifique-se de que os Price IDs estão corretos
- Verifique se usuário está autenticado

### **Limites não funcionam**
- Verifique se o webhook foi disparado (logs)
- Confirme que a coluna `max_campaigns` existe no banco
- Faça logout e login novamente

---

## 📚 Recursos

- [Stripe Dashboard](https://dashboard.stripe.com)
- [Stripe Docs - Subscriptions](https://stripe.com/docs/billing/subscriptions/overview)
- [Stripe Docs - Webhooks](https://stripe.com/docs/webhooks)
- [Stripe CLI](https://stripe.com/docs/stripe-cli)
- [Cartões de Teste](https://stripe.com/docs/testing#cards)

---

## ✅ Checklist Final

- [ ] Conta Stripe criada (modo teste ativado)
- [ ] Chaves de API adicionadas ao `.env`
- [ ] 3 produtos criados no Stripe (Mensal, Trimestral, Anual)
- [ ] Price IDs atualizados em `src/app/page.tsx`
- [ ] Price IDs atualizados em `src/components/upgrade-modal.tsx`
- [ ] Webhook configurado (localhost: CLI rodando | produção: endpoint criado)
- [ ] `STRIPE_WEBHOOK_SECRET` adicionada ao `.env`
- [ ] Coluna `cpf` adicionada no Supabase
- [ ] Testado checkout completo
- [ ] Testado limite de campanhas
- [ ] Testado billing portal

**Parabéns! Sistema de pagamentos totalmente funcional! 🎉**
