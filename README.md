# 🔥 Ghost Cloaking - Sistema Profissional de Cloaking & Tracking

![Ghost Logo](https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/render/image/public/document-uploads/Black-and-Red-Panda-Mascot-E-Sports-Gaming-Logo-2-1762361639970.png?width=200&height=200&resize=contain)

Plataforma **enterprise** de cloaking e tracking para campanhas de tráfego pago.

---

## ⚠️ PROBLEMA ATUAL: Projeto não está no GitHub

**O projeto está no storage interno da Orchids, NÃO no GitHub real.**

Para fazer deploy na Vercel, você PRECISA:

### 🔧 Solução: Enviar para GitHub (no seu computador)

```bash
# 1. BAIXE O PROJETO DA ORCHIDS
# Clique em "Download ZIP" ou use git clone (URL do Orchids)

# 2. DESCOMPACTE E ENTRE NO DIRETÓRIO
cd ghost-cloaking

# 3. VERIFIQUE SE .env FOI COMMITADO (PERIGO!)
git log --all -- .env

# Se aparecer algum resultado, o .env foi commitado!
# SOLUÇÃO: Remover histórico do .env
git filter-branch --force --index-filter \
  "git rm --cached --ignore-unmatch .env" \
  --prune-empty --tag-name-filter cat -- --all

# 4. CRIE REPOSITÓRIO NO GITHUB
# Vá em: https://github.com/new
# Nome: ghost-cloaking
# Deixe COMPLETAMENTE VAZIO (sem README, sem .gitignore)

# 5. REMOVA REMOTE DA ORCHIDS E ADICIONE GITHUB
git remote remove origin
git remote add origin https://github.com/SEU-USUARIO/ghost-cloaking.git

# 6. ENVIE O CÓDIGO
git push -u origin main --force

# Se der erro de branch, tente:
git branch -M main
git push -u origin main --force
```

---

## 🚀 Deploy na Vercel

**DEPOIS** de enviar para o GitHub:

1. **Acesse:** https://vercel.com/new
2. **Import** seu repositório `ghost-cloaking`
3. **Configure Build Settings:**
   - Framework: Next.js
   - Build Command: `bun run build` (ou deixe padrão)
   - Install Command: `bun install` (ou deixe padrão)

4. **🔐 ADICIONE VARIÁVEIS DE AMBIENTE (CRÍTICO!):**

```env
NEXT_PUBLIC_SUPABASE_URL=https://bietyzivkkybcpkunncn.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJpZXR5eml2a2t5YmNwa3VubmNuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIxNzkzNDgsImV4cCI6MjA3Nzc1NTM0OH0.h8LiQnQEx08-0qPfJXwXf2L0PkBCYKY-Ssc6YB-1FBg
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJpZXR5eml2a2t5YmNwa3VubmNuIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2MjE3OTM0OCwiZXhwIjoyMDc3NzU1MzQ4fQ.46_eCC3l2Kq1yHbgfkZIRkvr202QQou7grcL4ax8Xak
TURSO_CONNECTION_URL=libsql://db-c7397929-43cc-4a40-8174-37737c27faa2-orchids.aws-us-west-2.turso.io
TURSO_AUTH_TOKEN=eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9.eyJpYXQiOjE3NjMzOTM0MjAsImlkIjoiNGMyOWEzN2ItMmE2NC00N2JkLTg2MTgtYzVkNzExYmU5MDdhIiwicmlkIjoiZWYyMzIwODgtNzc1MC00OWMwLThmN2MtNGIyNjc3NTQ0MWRjIn0.G8YJeBMs0-K-ES8ZCbu3AT7_JSF1kDKW4YT0KU_DclAJ9DrRkmtageE3JsarIEAKKbEr6z3tqk1De4iR7PfjDA
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_51ST1G9Iso2RzF7MRphIYa9XoQswYWDnBFrBzOUcMnSIngHueWJRClQDAS6yhFysEzFW1LO1H8D3HzqVgLZ23pOIK00ayQCrdJA
STRIPE_SECRET_KEY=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
ASAAS_ENV=production
ASAAS_API_KEY_PROD=$aact_prod_000MzkwODA2MWY2OGM3MWRlMDU2NWM3MzJlNzZmNGZhZGY6OjFjYzYxYzk4LWM3OTItNDAwYy1iNDljLTY4ZGU4Y2UzYWFjNjo6JGFhY2hfYjQzODNkODAtZTNjZi00MDMyLTljZTItMDRjZThkZTFlNzEz
NEXT_PUBLIC_SITE_URL=https://seu-projeto.vercel.app
```

5. **Deploy!** Clique em "Deploy"
6. **Após deploy:** Volte em Settings > Environment Variables
7. **Atualize** `NEXT_PUBLIC_SITE_URL` com a URL real da Vercel
8. **Redeploy** (Deployments > ⋮ > Redeploy)

---

## 📚 Funcionalidades

### 🔐 Cloaking Server-Side
- Detecção de bots com 12 camadas (Keitaro TDS integrado)
- Redirecionamento < 50ms
- Análise de IP (blacklist, operadoras móveis, cloud providers)
- Filtros: País, Dispositivo, Idioma, Traffic Source

### 📊 Analytics em Tempo Real
- Dashboard com métricas de campanhas
- Visualização de cliques por país, dispositivo, fonte
- Relatórios exportáveis
- API para integração

### 💳 Pagamentos Integrados
- **Stripe** (cartão de crédito)
- **Asaas** (PIX brasileiro)
- Planos: Free Trial, Mensal, Trimestral, Anual
- Webhook para confirmação automática

### 🛡️ Segurança
- Autenticação com Supabase
- Proteção contra CSRF/XSS
- Headers de segurança (CSP, HSTS)
- Rate limiting nas APIs

---

## 🏗️ Stack Tecnológica

- **Framework:** Next.js 15 (App Router)
- **UI:** React 18, Tailwind CSS 4, Shadcn/UI
- **Database:** Turso (LibSQL/SQLite)
- **ORM:** Drizzle
- **Auth:** Supabase Auth
- **Storage:** Supabase Storage
- **Payments:** Stripe + Asaas
- **Deploy:** Vercel

---

## 🔧 Desenvolvimento Local

```bash
# 1. Clone o repositório
git clone https://github.com/SEU-USUARIO/ghost-cloaking.git
cd ghost-cloaking

# 2. Instale dependências
bun install

# 3. Configure .env (copie de .env.example)
cp .env.example .env
# Edite .env com suas chaves

# 4. Execute o servidor
bun dev

# Acesse: http://localhost:3000
```

---

## 📖 Documentação Completa

- **[DEPLOY.md](DEPLOY.md)** - Guia detalhado de deploy
- **[INSTRUCOES-STRIPE.md](INSTRUCOES-STRIPE.md)** - Configuração Stripe
- **[INSTRUCOES-PIX-ASAAS.md](INSTRUCOES-PIX-ASAAS.md)** - Configuração Asaas PIX
- **[SETUP-ADMIN.md](SETUP-ADMIN.md)** - Como criar admin

---

## 🐛 Resolução de Problemas

### Erro 503 nas APIs
**Causa:** Variáveis de ambiente não configuradas na Vercel

**Solução:** 
1. Vá em Vercel Dashboard > Seu Projeto > Settings > Environment Variables
2. Adicione TODAS as variáveis listadas acima
3. Clique em "Redeploy"

### Build falhou na Vercel
**Causa:** Possível erro de código ou dependências faltando

**Solução:**
1. Verifique logs do build na Vercel (muito detalhados)
2. Se mencionar módulos faltando, problema de env vars
3. Se mencionar erros de TypeScript, problema no código

### Cloaking não redireciona
**Causa:** Middleware não está na raiz do projeto

**Solução:**
1. Verifique se `middleware.ts` existe na **raiz** (não em `src/`)
2. Já foi corrigido - middleware agora está na raiz
3. Teste URL: `https://seu-dominio.vercel.app/c/SLUG-DA-CAMPANHA`

### Arquivo .env foi commitado
**Causa:** `.gitignore` não estava configurado corretamente

**Solução:**
```bash
# Remover .env do histórico git
git filter-branch --force --index-filter \
  "git rm --cached --ignore-unmatch .env" \
  --prune-empty --tag-name-filter cat -- --all

# Force push
git push origin main --force
```

---

## 🔐 Segurança

### ⚠️ NUNCA COMMITE:
- ❌ Arquivo `.env`
- ❌ Chaves secretas no código
- ❌ Tokens de API
- ❌ Credenciais de banco de dados

### ✅ SEMPRE FAÇA:
- ✅ Use `.env.example` para documentar variáveis necessárias
- ✅ Configure env vars diretamente na Vercel
- ✅ Rotacione chaves periodicamente
- ✅ Use chaves diferentes para dev/production

---

## 📞 Suporte

- **WhatsApp:** +55 67 99866-1159
- **GitHub Issues:** Crie um issue no seu repositório
- **Vercel Support:** https://vercel.com/support

---

## 📄 Licença

Todos os direitos reservados © 2025 Ghost Cloaking

---

**Desenvolvido com ❤️ por Ghost Cloaking**