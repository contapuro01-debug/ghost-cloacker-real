# 🚀 Guia de Deploy - Ghost Cloaking

## 📋 Pré-requisitos

Antes de fazer deploy, você precisa ter:

1. ✅ Conta no GitHub
2. ✅ Conta na Vercel (pode usar login do GitHub)
3. ✅ Banco de dados Turso configurado
4. ✅ Chaves do Stripe (para cartão)
5. ✅ Chaves do Asaas (para PIX)

---

## 🔐 Passo 1: Preparar Repositório GitHub

### 1.1 - Criar repositório no GitHub

1. Acesse: https://github.com/new
2. Nome do repositório: `ghost-cloaking` (ou o que preferir)
3. **Deixe VAZIO** (sem README, sem .gitignore)
4. Clique em "Create repository"

### 1.2 - Enviar código para o GitHub

No terminal do seu computador (não aqui na Orchids):

```bash
# Clone o projeto da Orchids para seu computador
git clone <URL_DO_PROJETO_ORCHIDS>
cd <nome-do-projeto>

# Remova o remote da Orchids
git remote remove origin

# Adicione seu repositório GitHub
git remote add origin https://github.com/SEU-USUARIO/ghost-cloaking.git

# Envie o código
git branch -M main
git push -u origin main
```

**⚠️ IMPORTANTE:** Certifique-se de que o arquivo `.env` NÃO foi enviado! 
Execute `git log --all -- .env` - se aparecer algo, o arquivo foi commitado (PERIGO!).

---

## ☁️ Passo 2: Deploy na Vercel

### 2.1 - Importar projeto

1. Acesse: https://vercel.com/new
2. Clique em "Import Git Repository"
3. Selecione seu repositório `ghost-cloaking`
4. Clique em "Import"

### 2.2 - Configurar Build

A Vercel detectará automaticamente Next.js, mas confirme:

- **Framework Preset:** Next.js
- **Build Command:** `bun run build` (ou deixe padrão)
- **Install Command:** `bun install` (ou deixe padrão)
- **Output Directory:** `.next` (padrão)

### 2.3 - Adicionar Variáveis de Ambiente

**CRÍTICO:** Cole TODAS estas variáveis antes de fazer deploy:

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

**⚠️ IMPORTANTE:** Após deploy, volte e altere `NEXT_PUBLIC_SITE_URL` para a URL real do Vercel!

### 2.4 - Deploy

Clique em **"Deploy"** e aguarde (2-5 minutos).

---

## 🔧 Passo 3: Configuração Pós-Deploy

### 3.1 - Atualizar NEXT_PUBLIC_SITE_URL

1. Copie a URL do seu projeto (ex: `https://ghost-cloaking.vercel.app`)
2. Vá em: **Settings > Environment Variables**
3. Edite `NEXT_PUBLIC_SITE_URL` com a URL real
4. Clique em **"Redeploy"** (Deployments > ⋮ > Redeploy)

### 3.2 - Configurar Domínio Customizado (Opcional)

1. Vá em: **Settings > Domains**
2. Adicione seu domínio (ex: `cloaking.com.br`)
3. Configure DNS conforme instruções da Vercel

### 3.3 - Testar Sistema

Teste estas funcionalidades:

- ✅ Login/Registro funcionando
- ✅ Criação de campanhas
- ✅ Pagamento PIX (Asaas)
- ✅ Pagamento Cartão (Stripe)
- ✅ Cloaking redirecionando corretamente

---

## 🐛 Resolução de Problemas Comuns

### Erro 503 nas APIs

**Causa:** Variáveis de ambiente não configuradas

**Solução:** 
1. Vá em Settings > Environment Variables
2. Verifique se TODAS as variáveis estão presentes
3. Faça "Redeploy"

### Build falhou

**Causa:** Possível erro no código ou dependências

**Solução:**
1. Verifique logs do build na Vercel
2. Execute localmente: `bun run build`
3. Se funcionar local, pode ser problema de env vars

### Imagens não carregam

**Causa:** Domínio não permitido no `next.config.ts`

**Solução:** Já está configurado para aceitar todos os domínios (`hostname: '**'`)

### Cloaking não redireciona

**Causa:** Middleware não está rodando ou URL incorreta

**Solução:**
1. Verifique se `middleware.ts` existe na raiz
2. Teste URL completa: `https://seu-dominio.vercel.app/c/SLUG`

---

## 📊 Monitoramento

### Logs em Tempo Real

Vercel Dashboard > Seu Projeto > **Functions** > Ver logs das requisições

### Analytics

Acesse: https://vercel.com/seu-projeto/analytics

---

## 🔒 Segurança

### ⚠️ NUNCA COMMITE:

- ❌ Arquivo `.env` 
- ❌ Chaves do Stripe/Asaas/Turso no código
- ❌ Tokens de acesso

### ✅ SEMPRE FAÇA:

- ✅ Use `.env.example` para documentar
- ✅ Configure env vars diretamente na Vercel
- ✅ Rotacione chaves periodicamente

---

## 📞 Suporte

- **GitHub Issues:** https://github.com/SEU-USUARIO/ghost-cloaking/issues
- **Vercel Support:** https://vercel.com/support
- **WhatsApp:** +55 67 99866-1159

---

## 🎉 Deploy Completo!

Se tudo funcionou, seu projeto está no ar! 🚀

Próximos passos:
1. Compartilhe a URL com clientes
2. Configure domínio customizado
3. Monitore analytics e logs
4. Adicione novos recursos conforme necessário

---

**Desenvolvido com ❤️ por Ghost Cloaking**
