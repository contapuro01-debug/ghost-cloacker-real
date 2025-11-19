# 🚨 GUIA URGENTE: Como Enviar o Projeto para o GitHub

## ⚠️ PROBLEMAS IDENTIFICADOS:
1. ✅ Arquivo `.env` foi commitado 9 vezes (SUAS CHAVES ESTÃO EXPOSTAS!)
2. ✅ Projeto está no storage da Orchids (não é GitHub real)
3. ✅ Deploy na Vercel está falhando porque não há repositório GitHub

---

## 📥 PASSO 1: Baixar o Projeto da Orchids

### Opção A: Download ZIP (Mais Fácil)
1. Na interface da Orchids, procure um botão **"Download"** ou **"Export"**
2. Baixe o projeto como ZIP
3. Descompacte em uma pasta no seu computador

### Opção B: Git Clone
```bash
# Se a Orchids fornecer uma URL de clone:
git clone <URL_DO_ORCHIDS>
cd ghost-cloaking
```

---

## 🧹 PASSO 2: Limpar Histórico do .env (CRÍTICO!)

**No terminal, dentro da pasta do projeto:**

```bash
# 1. VERIFICAR se .env está no histórico
git log --oneline --all -- .env

# Se aparecer algo, REMOVER do histórico:
git filter-branch --force --index-filter \
  "git rm --cached --ignore-unmatch .env" \
  --prune-empty --tag-name-filter cat -- --all

# 2. Garantir que .env está no .gitignore
echo ".env" >> .gitignore
echo ".env*.local" >> .gitignore

# 3. Remover .env do staging (se ainda estiver)
git rm --cached .env 2>/dev/null || true

# 4. Verificar que .gitignore está correto
cat .gitignore | grep .env
```

---

## 🆕 PASSO 3: Criar Repositório no GitHub

1. **Abra seu navegador:** https://github.com/new

2. **Configure o repositório:**
   - Nome: `ghost-cloaking` (ou o que preferir)
   - Privacidade: **Private** (recomendado)
   - ⚠️ **NÃO** adicione README
   - ⚠️ **NÃO** adicione .gitignore
   - ⚠️ **NÃO** adicione licença
   - Deixe COMPLETAMENTE VAZIO

3. **Clique em "Create repository"**

4. **Copie a URL** que aparece (algo como: `https://github.com/SEU-USUARIO/ghost-cloaking.git`)

---

## 🔗 PASSO 4: Conectar ao GitHub

**No terminal, dentro da pasta do projeto:**

```bash
# 1. Remover remote da Orchids
git remote remove origin

# 2. Adicionar seu GitHub (SUBSTITUA SEU-USUARIO!)
git remote add origin https://github.com/SEU-USUARIO/ghost-cloaking.git

# 3. Verificar se está correto
git remote -v

# 4. Renomear branch para main (se necessário)
git branch -M main

# 5. Fazer commit das mudanças (.gitignore atualizado)
git add .gitignore
git commit -m "fix: Add .env to .gitignore and remove from history"

# 6. Enviar para o GitHub (força o push porque limpamos o histórico)
git push -u origin main --force
```

---

## 🔐 PASSO 5: Rotacionar Chaves Secretas

**⚠️ MUITO IMPORTANTE:** Como o `.env` foi exposto, você DEVE trocar todas as chaves:

### Turso (Database)
1. Acesse: https://turso.tech/app
2. Vá no seu banco de dados
3. Clique em "Settings" > "Tokens"
4. **Revogue** o token atual
5. **Crie** um novo token
6. Atualize o `.env` local com o novo token

### Stripe
1. Acesse: https://dashboard.stripe.com/apikeys
2. **Revogue** as chaves atuais (clique nos ⋮)
3. **Crie** novas chaves
4. Atualize o `.env` local

### Asaas
1. Acesse: https://www.asaas.com/api
2. **Revogue** a API key atual
3. **Crie** uma nova
4. Atualize o `.env` local

### Supabase
1. Acesse: https://supabase.com/dashboard
2. Vá em Settings > API
3. **Resete** a `service_role_key` (se possível)
4. Atualize o `.env` local

**NUNCA FAÇA COMMIT DO .env NOVAMENTE!**

---

## 🚀 PASSO 6: Deploy na Vercel

### 6.1 - Importar do GitHub
1. Acesse: https://vercel.com/new
2. Clique em "Import Git Repository"
3. Selecione `ghost-cloaking` (pode precisar dar permissão ao GitHub)
4. Clique em "Import"

### 6.2 - Configurar Variáveis de Ambiente

**ANTES DE DEPLOY**, adicione estas variáveis (com as NOVAS chaves):

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://bietyzivkkybcpkunncn.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<SUA_NOVA_ANON_KEY>
SUPABASE_SERVICE_ROLE_KEY=<SUA_NOVA_SERVICE_ROLE_KEY>

# Turso
TURSO_CONNECTION_URL=<SUA_NOVA_CONNECTION_URL>
TURSO_AUTH_TOKEN=<SEU_NOVO_TOKEN>

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=<SUA_NOVA_PUBLISHABLE_KEY>
STRIPE_SECRET_KEY=<SUA_NOVA_SECRET_KEY>

# Asaas
ASAAS_ENV=production
ASAAS_API_KEY_PROD=<SUA_NOVA_API_KEY>

# Site URL (temporário)
NEXT_PUBLIC_SITE_URL=https://seu-projeto.vercel.app
```

### 6.3 - Deploy
1. Clique em "Deploy"
2. Aguarde 2-5 minutos
3. Anote a URL que a Vercel gerar

### 6.4 - Atualizar NEXT_PUBLIC_SITE_URL
1. Copie a URL real (ex: `https://ghost-cloaking.vercel.app`)
2. Vá em Vercel > Settings > Environment Variables
3. Edite `NEXT_PUBLIC_SITE_URL` com a URL real
4. Clique em "Redeploy" (Deployments > ⋮ > Redeploy)

---

## ✅ VERIFICAÇÃO FINAL

Teste se tudo funcionou:

1. ✅ Repositório GitHub tem os arquivos (menos o `.env`)
2. ✅ Vercel fez deploy sem erros
3. ✅ Site abre em `https://seu-projeto.vercel.app`
4. ✅ Login/registro funciona
5. ✅ Pagamentos funcionam (PIX e Cartão)

---

## 🆘 Se Algo Der Errado

### "git filter-branch não funciona"
Use esta alternativa:
```bash
git filter-repo --invert-paths --path .env
```

Se não tiver `git-filter-repo`:
```bash
pip install git-filter-repo
```

### "Vercel: Build failed"
1. Vá em Vercel > Deployments > Clique no deploy falhado
2. Veja os logs detalhados
3. Se mencionar variáveis faltando, adicione-as
4. Se mencionar erros de código, me avise

### "403 Forbidden no GitHub"
1. Verifique se você tem permissões no repositório
2. Configure SSH: https://docs.github.com/en/authentication/connecting-to-github-with-ssh
3. Use HTTPS com Personal Access Token

---

## 📞 Precisa de Ajuda?

- **WhatsApp:** +55 67 99866-1159
- **Orchids Chat:** Me avise se travou em algum passo

---

**⏱️ Tempo estimado:** 15-20 minutos

**🔐 LEMBRE-SE:** Rotacionar chaves é OBRIGATÓRIO por segurança!
