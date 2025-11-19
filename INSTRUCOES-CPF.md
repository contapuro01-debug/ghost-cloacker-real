# 🆔 Instruções para Adicionar CPF ao Sistema

## ⚠️ AÇÃO NECESSÁRIA NO SUPABASE

Para que o sistema de validação de CPF funcione corretamente, você precisa adicionar a coluna `cpf` na tabela `user_subscriptions` do Supabase.

---

## 📋 Passo a Passo

### 1️⃣ Acesse o Supabase Dashboard

1. Vá para [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. Faça login com sua conta
3. Selecione seu projeto

### 2️⃣ Adicione a Coluna CPF

**Opção A: Via SQL Editor (Recomendado)**

1. No menu lateral, clique em **SQL Editor**
2. Clique em **New query**
3. Cole o seguinte comando SQL:

```sql
-- Adicionar coluna CPF na tabela user_subscriptions
ALTER TABLE user_subscriptions 
ADD COLUMN cpf TEXT UNIQUE;

-- Criar índice para melhorar performance nas buscas
CREATE INDEX idx_user_subscriptions_cpf ON user_subscriptions(cpf);

-- Adicionar comentário descritivo
COMMENT ON COLUMN user_subscriptions.cpf IS 'CPF do usuário (apenas números, 11 dígitos)';
```

4. Clique em **Run** (ou pressione `Ctrl + Enter`)
5. Verifique se aparece "Success. No rows returned"

**Opção B: Via Table Editor**

1. No menu lateral, clique em **Table Editor**
2. Selecione a tabela `user_subscriptions`
3. Clique no botão **+ New column**
4. Preencha os campos:
   - **Name**: `cpf`
   - **Type**: `text`
   - **Default value**: deixe vazio
   - ✅ Marque: **Is Unique**
   - ✅ Marque: **Is Nullable** (para não quebrar registros existentes)
5. Clique em **Save**

### 3️⃣ Verifique a Configuração

Execute este SQL para confirmar que a coluna foi criada:

```sql
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'user_subscriptions' 
  AND column_name = 'cpf';
```

Você deve ver:
```
column_name | data_type | is_nullable
------------|-----------|------------
cpf         | text      | YES
```

---

## ✅ O Que Foi Implementado

### 1. **Página de Cadastro (`/auth/sign-up`)**
- ✅ Campo CPF com máscara automática (000.000.000-00)
- ✅ Validação de formato em tempo real
- ✅ Verificação de CPF duplicado via API
- ✅ Feedback visual (loading, check verde, erro vermelho)
- ✅ Botão de cadastro só ativa com CPF válido

### 2. **Painel Administrativo (`/admin`)**
- ✅ Campo CPF ao criar usuários manualmente
- ✅ Validação e verificação de duplicatas
- ✅ Exibição mascarada do CPF na lista (privacidade)
- ✅ Coluna CPF na tabela de usuários

### 3. **APIs Criadas**

#### `/api/auth/check-cpf` (POST)
Verifica se um CPF já está cadastrado no sistema.

**Request:**
```json
{
  "cpf": "12345678901"
}
```

**Response (CPF disponível):**
```json
{
  "exists": false,
  "message": "CPF disponível"
}
```

**Response (CPF já cadastrado):**
```json
{
  "exists": true,
  "message": "CPF já cadastrado no sistema"
}
```

#### `/api/auth/create-subscription` (POST)
Cria o registro de assinatura com CPF após o usuário se cadastrar.

**Request:**
```json
{
  "user_id": "uuid-do-usuario",
  "cpf": "12345678901"
}
```

**Response:**
```json
{
  "success": true,
  "subscription": {
    "user_id": "uuid-do-usuario",
    "cpf": "12345678901",
    "plan_type": "free",
    "plan_expires_at": "2024-01-20T00:00:00.000Z",
    "is_admin": false
  }
}
```

### 4. **Recursos de Segurança**

- ✅ **Constraint UNIQUE**: Banco de dados garante 1 CPF = 1 conta
- ✅ **Sanitização**: Remove automaticamente máscaras e caracteres especiais
- ✅ **Validação de dígitos verificadores**: Implementado algoritmo oficial do CPF
- ✅ **Privacidade**: CPF exibido parcialmente no admin (123.***.***.01)
- ✅ **Índice otimizado**: Buscas rápidas por CPF

---

## 🧪 Como Testar

### Teste 1: Cadastro de Novo Usuário

1. Acesse `/auth/sign-up`
2. Preencha todos os campos
3. Digite um CPF válido (ex: `123.456.789-09`)
4. Observe o ícone verde quando o CPF for validado
5. Complete o cadastro
6. Verifique se o usuário foi criado no Supabase

### Teste 2: CPF Duplicado

1. Tente cadastrar outro usuário com o mesmo CPF
2. Sistema deve exibir: "CPF já cadastrado. Use outro CPF ou faça login."
3. Cadastro deve ser bloqueado

### Teste 3: CPF Inválido

1. Digite um CPF com dígitos verificadores incorretos (ex: `123.456.789-00`)
2. Sistema deve exibir: "CPF inválido"
3. Botão de cadastro deve ficar desabilitado

### Teste 4: Admin - Criar Usuário

1. Acesse `/admin` (com conta admin)
2. Clique em "Criar Usuário"
3. Preencha todos os campos incluindo CPF
4. Sistema valida CPF em tempo real
5. Usuário é criado com CPF salvo

### Teste 5: Visualizar CPF no Admin

1. Na lista de usuários do admin
2. Coluna "CPF" deve mostrar: `123.***.***.09`
3. CPF parcialmente mascarado para privacidade

---

## 🔒 Políticas de Segurança (RLS)

Se você usa Row Level Security (RLS) no Supabase, adicione estas políticas:

```sql
-- Permitir que usuários vejam apenas seu próprio CPF
CREATE POLICY "Users can view own CPF"
ON user_subscriptions
FOR SELECT
USING (auth.uid() = user_id);

-- Apenas admins podem ver CPFs de outros usuários
CREATE POLICY "Admins can view all CPFs"
ON user_subscriptions
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM user_subscriptions
    WHERE user_id = auth.uid() AND is_admin = true
  )
);

-- Apenas service role pode inserir/atualizar CPF
-- (já está protegido via API com service role key)
```

---

## 📝 Estrutura Final da Tabela

Após a alteração, sua tabela `user_subscriptions` terá:

```sql
CREATE TABLE user_subscriptions (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id),
  cpf TEXT UNIQUE,                    -- ⭐ NOVA COLUNA
  plan_type TEXT NOT NULL,
  plan_expires_at TIMESTAMPTZ,
  is_admin BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## ❓ Perguntas Frequentes

**P: O que acontece com usuários já cadastrados?**  
R: Como a coluna aceita NULL, usuários antigos continuam funcionando. Eles podem atualizar o CPF depois (se você criar essa funcionalidade).

**P: Posso mudar o CPF de um usuário depois?**  
R: Tecnicamente sim, mas não é recomendado. CPF deve ser imutável. Se necessário, delete e recrie o usuário.

**P: O que acontece se o Supabase rejeitar o CPF?**  
R: O sistema exibe erro e reverte a criação do usuário no auth.

**P: Como migrar CPFs de usuários antigos?**  
R: Você precisaria criar um script de migração ou pedir que usuários atualizem manualmente.

---

## 🎯 Próximos Passos

Após adicionar a coluna no Supabase:

1. ✅ Sistema de validação de CPF estará 100% funcional
2. ✅ Cadastros novos exigirão CPF válido e único
3. ✅ Admin poderá ver CPFs (mascarados) na lista
4. ✅ Impossível criar múltiplas contas com mesmo CPF

---

## 🆘 Suporte

Se encontrar algum erro, verifique:

1. **Logs do navegador** (F12 → Console)
2. **Logs do Supabase** (Dashboard → Logs)
3. **Terminal do Next.js** (onde está rodando `npm run dev`)

Procure por mensagens com prefixos:
- `[CPF Check]` - Validação de CPF
- `[Create Subscription]` - Criação de assinatura
- `[v0]` - Operações do admin

---

**✅ Implementação Completa!**

Agora seu sistema tem validação robusta de CPF, prevenindo contas duplicadas e garantindo um cadastro único por CPF brasileiro.
