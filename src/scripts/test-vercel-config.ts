#!/usr/bin/env node

/**
 * 🔍 Script de Diagnóstico da Configuração Vercel
 * 
 * Testa se as credenciais da Vercel estão corretas e identifica problemas
 */

const VERCEL_API_TOKEN = process.env.VERCEL_API_TOKEN
const VERCEL_PROJECT_ID = process.env.VERCEL_PROJECT_ID
const VERCEL_TEAM_ID = process.env.VERCEL_TEAM_ID

console.log('\n🔍 DIAGNÓSTICO DE CONFIGURAÇÃO VERCEL\n')
console.log('━'.repeat(60))

// 1. Verificar variáveis de ambiente
console.log('\n📋 VARIÁVEIS DE AMBIENTE:')
console.log(`✓ VERCEL_API_TOKEN: ${VERCEL_API_TOKEN ? `${VERCEL_API_TOKEN.substring(0, 10)}...` : '❌ NÃO CONFIGURADO'}`)
console.log(`✓ VERCEL_PROJECT_ID: ${VERCEL_PROJECT_ID || '❌ NÃO CONFIGURADO'}`)
console.log(`✓ VERCEL_TEAM_ID: ${VERCEL_TEAM_ID || '⚠️  Não configurado (conta pessoal)'}`)

if (!VERCEL_API_TOKEN || !VERCEL_PROJECT_ID) {
  console.log('\n❌ ERRO: Variáveis obrigatórias não configuradas!')
  process.exit(1)
}

async function testVercelConnection() {
  console.log('\n━'.repeat(60))
  console.log('\n🧪 TESTANDO CONECTIVIDADE COM VERCEL API...\n')

  try {
    // Teste 1: Verificar se o token é válido
    console.log('📡 Teste 1: Validando token...')
    const authTest = await fetch('https://api.vercel.com/v2/user', {
      headers: {
        Authorization: `Bearer ${VERCEL_API_TOKEN}`,
      },
    })

    if (!authTest.ok) {
      const error = await authTest.json()
      console.log('❌ Token inválido ou expirado!')
      console.log('Erro:', JSON.stringify(error, null, 2))
      return
    }

    const userData = await authTest.json()
    console.log(`✅ Token válido! Usuário: ${userData.user?.name || userData.user?.username || 'Unknown'}`)
    console.log(`   Email: ${userData.user?.email || 'N/A'}`)

    // Teste 2: Listar projetos disponíveis
    console.log('\n📂 Teste 2: Listando projetos disponíveis...')
    const projectsUrl = VERCEL_TEAM_ID 
      ? `https://api.vercel.com/v9/projects?teamId=${VERCEL_TEAM_ID}`
      : 'https://api.vercel.com/v9/projects'

    const projectsResponse = await fetch(projectsUrl, {
      headers: {
        Authorization: `Bearer ${VERCEL_API_TOKEN}`,
      },
    })

    if (!projectsResponse.ok) {
      const error = await projectsResponse.json()
      console.log('❌ Erro ao listar projetos!')
      console.log('Erro:', JSON.stringify(error, null, 2))
      return
    }

    const projectsData = await projectsResponse.json()
    console.log(`✅ ${projectsData.projects?.length || 0} projeto(s) encontrado(s):\n`)

    if (projectsData.projects && projectsData.projects.length > 0) {
      projectsData.projects.forEach((project: any, index: number) => {
        const isCurrentProject = project.id === VERCEL_PROJECT_ID
        const marker = isCurrentProject ? '👉' : '  '
        console.log(`${marker} ${index + 1}. ${project.name}`)
        console.log(`     ID: ${project.id}`)
        console.log(`     Framework: ${project.framework || 'N/A'}`)
        if (isCurrentProject) {
          console.log(`     ⭐ ESTE É O PROJETO CONFIGURADO`)
        }
        console.log('')
      })
    }

    // Teste 3: Verificar projeto específico
    console.log('━'.repeat(60))
    console.log('\n🎯 Teste 3: Verificando projeto configurado...')
    const projectUrl = VERCEL_TEAM_ID
      ? `https://api.vercel.com/v9/projects/${VERCEL_PROJECT_ID}?teamId=${VERCEL_TEAM_ID}`
      : `https://api.vercel.com/v9/projects/${VERCEL_PROJECT_ID}`

    console.log(`URL: ${projectUrl}`)

    const projectResponse = await fetch(projectUrl, {
      headers: {
        Authorization: `Bearer ${VERCEL_API_TOKEN}`,
      },
    })

    if (!projectResponse.ok) {
      const error = await projectResponse.json()
      console.log('\n❌ PROJETO NÃO ENCONTRADO!')
      console.log('Erro:', JSON.stringify(error, null, 2))
      
      console.log('\n💡 POSSÍVEIS SOLUÇÕES:')
      console.log('1. Verifique se o VERCEL_PROJECT_ID está correto (veja lista acima)')
      console.log('2. Se o projeto está em uma Team, configure VERCEL_TEAM_ID')
      console.log('3. Verifique se o token tem permissões de leitura no projeto')
      console.log('4. Gere um novo token em: https://vercel.com/account/tokens')
      return
    }

    const projectData = await projectResponse.json()
    console.log('✅ PROJETO ENCONTRADO!')
    console.log(`   Nome: ${projectData.name}`)
    console.log(`   ID: ${projectData.id}`)
    console.log(`   Framework: ${projectData.framework || 'N/A'}`)
    
    // Teste 4: Verificar domínios atuais
    console.log('\n🌐 Teste 4: Listando domínios do projeto...')
    const domainsUrl = VERCEL_TEAM_ID
      ? `https://api.vercel.com/v10/projects/${VERCEL_PROJECT_ID}/domains?teamId=${VERCEL_TEAM_ID}`
      : `https://api.vercel.com/v10/projects/${VERCEL_PROJECT_ID}/domains`

    const domainsResponse = await fetch(domainsUrl, {
      headers: {
        Authorization: `Bearer ${VERCEL_API_TOKEN}`,
      },
    })

    if (domainsResponse.ok) {
      const domainsData = await domainsResponse.json()
      console.log(`✅ ${domainsData.domains?.length || 0} domínio(s) configurado(s):\n`)
      
      if (domainsData.domains && domainsData.domains.length > 0) {
        domainsData.domains.forEach((domain: any, index: number) => {
          console.log(`   ${index + 1}. ${domain.name}`)
          console.log(`      Verificado: ${domain.verified ? '✅' : '❌'}`)
        })
      }
    } else {
      console.log('⚠️  Não foi possível listar domínios')
    }

    // Resultado final
    console.log('\n━'.repeat(60))
    console.log('\n✅ CONFIGURAÇÃO VÁLIDA!')
    console.log('\n🎉 Tudo funcionando! Você pode adicionar domínios personalizados.')

  } catch (error) {
    console.error('\n❌ ERRO AO TESTAR CONEXÃO:')
    console.error(error)
  }
}

testVercelConnection()
