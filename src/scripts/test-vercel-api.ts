/**
 * Script de diagnóstico da API Vercel
 * Testa todas as configurações e permissões
 */

const VERCEL_API_TOKEN = process.env.VERCEL_API_TOKEN;
const VERCEL_PROJECT_ID = process.env.VERCEL_PROJECT_ID;
const VERCEL_TEAM_ID = process.env.VERCEL_TEAM_ID?.trim() || undefined;

console.log("\n🔍 DIAGNÓSTICO COMPLETO DA API VERCEL\n");
console.log("=" .repeat(60));

// 1. Verificar variáveis de ambiente
console.log("\n📋 1. VARIÁVEIS DE AMBIENTE:");
console.log(`   VERCEL_API_TOKEN: ${VERCEL_API_TOKEN ? `✅ Configurado (${VERCEL_API_TOKEN.substring(0, 10)}...)` : "❌ Não configurado"}`);
console.log(`   VERCEL_PROJECT_ID: ${VERCEL_PROJECT_ID ? `✅ ${VERCEL_PROJECT_ID}` : "❌ Não configurado"}`);
console.log(`   VERCEL_TEAM_ID: ${VERCEL_TEAM_ID ? `✅ ${VERCEL_TEAM_ID}` : "⚠️  Não configurado (conta pessoal)"}`);

if (!VERCEL_API_TOKEN || !VERCEL_PROJECT_ID) {
  console.log("\n❌ ERRO: Configuração incompleta. Configure as variáveis no .env");
  process.exit(1);
}

// 2. Testar autenticação
console.log("\n🔐 2. TESTANDO AUTENTICAÇÃO:");
async function testAuth() {
  try {
    const url = VERCEL_TEAM_ID 
      ? `https://api.vercel.com/v2/user?teamId=${VERCEL_TEAM_ID}`
      : "https://api.vercel.com/v2/user";
    
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${VERCEL_API_TOKEN}`,
      },
    });

    if (response.ok) {
      const data = await response.json();
      console.log(`   ✅ Token válido`);
      console.log(`   👤 Usuário: ${data.user?.email || data.user?.username || "N/A"}`);
      console.log(`   🆔 ID: ${data.user?.id || "N/A"}`);
      return true;
    } else {
      const error = await response.json();
      console.log(`   ❌ Token inválido: ${error.error?.message || "Unknown error"}`);
      return false;
    }
  } catch (error) {
    console.log(`   ❌ Erro na requisição: ${error}`);
    return false;
  }
}

// 3. Verificar projeto
console.log("\n📁 3. VERIFICANDO PROJETO:");
async function testProject() {
  try {
    const url = VERCEL_TEAM_ID
      ? `https://api.vercel.com/v9/projects/${VERCEL_PROJECT_ID}?teamId=${VERCEL_TEAM_ID}`
      : `https://api.vercel.com/v9/projects/${VERCEL_PROJECT_ID}`;
    
    console.log(`   🔗 URL: ${url}`);
    
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${VERCEL_API_TOKEN}`,
      },
    });

    if (response.ok) {
      const data = await response.json();
      console.log(`   ✅ Projeto encontrado: ${data.name}`);
      console.log(`   🆔 ID: ${data.id}`);
      console.log(`   🌍 Framework: ${data.framework || "N/A"}`);
      console.log(`   📦 Domínios atuais: ${data.alias?.length || 0}`);
      
      if (data.alias && data.alias.length > 0) {
        data.alias.slice(0, 3).forEach((domain: string) => {
          console.log(`      - ${domain}`);
        });
      }
      
      return true;
    } else {
      const error = await response.json();
      console.log(`   ❌ Projeto não encontrado!`);
      console.log(`   📝 Erro: ${JSON.stringify(error, null, 2)}`);
      console.log(`   💡 Status: ${response.status}`);
      return false;
    }
  } catch (error) {
    console.log(`   ❌ Erro na requisição: ${error}`);
    return false;
  }
}

// 4. Listar todos os projetos disponíveis
console.log("\n📚 4. LISTANDO PROJETOS DISPONÍVEIS:");
async function listProjects() {
  try {
    const url = VERCEL_TEAM_ID
      ? `https://api.vercel.com/v9/projects?teamId=${VERCEL_TEAM_ID}`
      : "https://api.vercel.com/v9/projects";
    
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${VERCEL_API_TOKEN}`,
      },
    });

    if (response.ok) {
      const data = await response.json();
      console.log(`   ✅ Encontrados ${data.projects.length} projeto(s):`);
      
      data.projects.forEach((project: any) => {
        const isCurrentProject = project.id === VERCEL_PROJECT_ID;
        console.log(`      ${isCurrentProject ? "👉" : "  "} ${project.name}`);
        console.log(`         ID: ${project.id}`);
        console.log(`         Domínios: ${project.alias?.length || 0}`);
      });
      
      return true;
    } else {
      const error = await response.json();
      console.log(`   ❌ Erro ao listar projetos: ${error.error?.message || "Unknown"}`);
      return false;
    }
  } catch (error) {
    console.log(`   ❌ Erro na requisição: ${error}`);
    return false;
  }
}

// 5. Testar adição de domínio
console.log("\n🌐 5. TESTANDO ADIÇÃO DE DOMÍNIO:");
async function testAddDomain() {
  const testDomain = `test-debug-${Date.now()}.com`;
  
  try {
    const url = VERCEL_TEAM_ID
      ? `https://api.vercel.com/v10/projects/${VERCEL_PROJECT_ID}/domains?teamId=${VERCEL_TEAM_ID}`
      : `https://api.vercel.com/v10/projects/${VERCEL_PROJECT_ID}/domains`;
    
    console.log(`   🔗 URL: ${url}`);
    console.log(`   🌍 Domínio de teste: ${testDomain}`);
    
    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${VERCEL_API_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: testDomain,
      }),
    });

    const data = await response.json();
    
    if (response.ok) {
      console.log(`   ✅ Domínio adicionado com sucesso!`);
      console.log(`   📝 Resposta: ${JSON.stringify(data, null, 2)}`);
      
      // Remover domínio de teste
      const deleteUrl = VERCEL_TEAM_ID
        ? `https://api.vercel.com/v10/projects/${VERCEL_PROJECT_ID}/domains/${testDomain}?teamId=${VERCEL_TEAM_ID}`
        : `https://api.vercel.com/v10/projects/${VERCEL_PROJECT_ID}/domains/${testDomain}`;
      
      await fetch(deleteUrl, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${VERCEL_API_TOKEN}`,
        },
      });
      console.log(`   🗑️  Domínio de teste removido`);
      
      return true;
    } else {
      console.log(`   ❌ Erro ao adicionar domínio!`);
      console.log(`   📝 Status: ${response.status}`);
      console.log(`   📝 Erro: ${JSON.stringify(data, null, 2)}`);
      return false;
    }
  } catch (error) {
    console.log(`   ❌ Erro na requisição: ${error}`);
    return false;
  }
}

// Executar todos os testes
(async () => {
  const authOk = await testAuth();
  
  if (!authOk) {
    console.log("\n❌ FALHA: Token inválido. Não é possível continuar.");
    console.log("\n💡 SOLUÇÃO:");
    console.log("   1. Acesse https://vercel.com/account/tokens");
    console.log("   2. Crie um novo token com permissões de leitura/escrita");
    console.log("   3. Atualize VERCEL_API_TOKEN no arquivo .env");
    process.exit(1);
  }
  
  const projectOk = await testProject();
  
  if (!projectOk) {
    console.log("\n❌ FALHA: Projeto não encontrado!");
    console.log("\n💡 POSSÍVEIS CAUSAS:");
    console.log("   1. VERCEL_PROJECT_ID está incorreto");
    console.log("   2. O projeto pertence a uma team e VERCEL_TEAM_ID não está configurado");
    console.log("   3. O token não tem permissão para acessar este projeto");
    console.log("\nListando projetos disponíveis...\n");
    await listProjects();
    
    console.log("\n💡 SOLUÇÃO:");
    console.log("   1. Copie o ID correto do projeto acima");
    console.log("   2. Atualize VERCEL_PROJECT_ID no arquivo .env");
    console.log("   3. Se o projeto está em uma team, configure VERCEL_TEAM_ID");
    process.exit(1);
  }
  
  await listProjects();
  
  const domainOk = await testAddDomain();
  
  console.log("\n" + "=".repeat(60));
  console.log("\n📊 RESULTADO FINAL:");
  console.log(`   Autenticação: ${authOk ? "✅" : "❌"}`);
  console.log(`   Projeto: ${projectOk ? "✅" : "❌"}`);
  console.log(`   Adição de Domínio: ${domainOk ? "✅" : "❌"}`);
  
  if (authOk && projectOk && domainOk) {
    console.log("\n✅ TUDO FUNCIONANDO PERFEITAMENTE!");
    console.log("   Se ainda estiver recebendo erro no painel, tente:");
    console.log("   1. Limpar cache do navegador (Ctrl+Shift+R)");
    console.log("   2. Fazer logout e login novamente");
    console.log("   3. Reiniciar o servidor de desenvolvimento");
  } else {
    console.log("\n❌ HÁ PROBLEMAS NA CONFIGURAÇÃO!");
    console.log("   Siga as soluções indicadas acima.");
  }
  
  console.log("\n");
})();
