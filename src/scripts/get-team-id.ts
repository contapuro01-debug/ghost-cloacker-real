/**
 * Script para descobrir o TEAM_ID correto da Vercel
 */

const VERCEL_API_TOKEN = process.env.VERCEL_API_TOKEN;

console.log("\n🔍 DESCOBRINDO TEAM_ID DA VERCEL\n");
console.log("=".repeat(60));

if (!VERCEL_API_TOKEN) {
  console.log("❌ VERCEL_API_TOKEN não configurado!");
  process.exit(1);
}

async function getTeams() {
  try {
    console.log("\n📋 Listando todas as teams disponíveis...\n");
    
    const response = await fetch("https://api.vercel.com/v2/teams", {
      headers: {
        Authorization: `Bearer ${VERCEL_API_TOKEN}`,
      },
    });

    if (!response.ok) {
      const error = await response.json();
      console.log(`❌ Erro: ${JSON.stringify(error, null, 2)}`);
      return;
    }

    const data = await response.json();
    
    if (data.teams && data.teams.length > 0) {
      console.log(`✅ Encontradas ${data.teams.length} team(s):\n`);
      
      data.teams.forEach((team: any) => {
        console.log(`📁 Team: ${team.name || team.slug}`);
        console.log(`   🆔 ID: ${team.id}`);
        console.log(`   👥 Slug: ${team.slug}`);
        console.log("");
      });
      
      // Buscar projetos para cada team
      console.log("\n🔍 Buscando projetos em cada team...\n");
      
      for (const team of data.teams) {
        console.log(`📁 Team: ${team.name || team.slug} (${team.id})`);
        
        const projectsResponse = await fetch(
          `https://api.vercel.com/v9/projects?teamId=${team.id}`,
          {
            headers: {
              Authorization: `Bearer ${VERCEL_API_TOKEN}`,
            },
          }
        );
        
        if (projectsResponse.ok) {
          const projectsData = await projectsResponse.json();
          
          if (projectsData.projects && projectsData.projects.length > 0) {
            console.log(`   ✅ ${projectsData.projects.length} projeto(s) encontrado(s):`);
            
            projectsData.projects.forEach((project: any) => {
              console.log(`      📦 ${project.name}`);
              console.log(`         🆔 Project ID: ${project.id}`);
              
              // Verificar se é o projeto "cloacker-1"
              if (project.name === "cloacker-1" || project.id === process.env.VERCEL_PROJECT_ID) {
                console.log(`         🎯 ESTE É O PROJETO CORRETO!`);
                console.log(`         💡 Use este TEAM_ID no .env: ${team.id}`);
              }
            });
          } else {
            console.log(`   ⚠️ Nenhum projeto encontrado`);
          }
        }
        
        console.log("");
      }
    } else {
      console.log("⚠️ Nenhuma team encontrada. Você está em uma conta pessoal.");
      console.log("   Nesse caso, NÃO configure VERCEL_TEAM_ID no .env");
    }
    
  } catch (error) {
    console.error("❌ Erro:", error);
  }
}

getTeams();
