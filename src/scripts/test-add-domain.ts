#!/usr/bin/env node

/**
 * 🧪 Teste de Adição de Domínio na Vercel
 * 
 * Simula exatamente o que o código faz ao adicionar um domínio
 */

const VERCEL_API_TOKEN = process.env.VERCEL_API_TOKEN
const VERCEL_PROJECT_ID = process.env.VERCEL_PROJECT_ID
const VERCEL_TEAM_ID = process.env.VERCEL_TEAM_ID?.trim() || undefined

const testDomain = "test-ghost-" + Date.now() + ".com"

console.log('\n🧪 TESTE DE ADIÇÃO DE DOMÍNIO\n')
console.log('━'.repeat(60))
console.log(`\n📝 Domínio de teste: ${testDomain}`)
console.log(`📋 VERCEL_PROJECT_ID: ${VERCEL_PROJECT_ID}`)
console.log(`📋 VERCEL_TEAM_ID: ${VERCEL_TEAM_ID || 'não configurado (conta pessoal)'}`)

async function testAddDomain() {
  try {
    // Simular exatamente o que o código faz
    const url = VERCEL_TEAM_ID && VERCEL_TEAM_ID.length > 0
      ? `https://api.vercel.com/v10/projects/${VERCEL_PROJECT_ID}/domains?teamId=${VERCEL_TEAM_ID}`
      : `https://api.vercel.com/v10/projects/${VERCEL_PROJECT_ID}/domains`

    console.log(`\n📡 URL da requisição: ${url}\n`)
    console.log('📤 Enviando requisição POST...\n')

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${VERCEL_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: testDomain,
      }),
    })

    const data = await response.json()

    console.log(`📊 Status: ${response.status}`)
    console.log(`📋 Resposta completa:\n`)
    console.log(JSON.stringify(data, null, 2))

    if (!response.ok) {
      console.log('\n━'.repeat(60))
      console.log('\n❌ ERRO IDENTIFICADO!')
      console.log(`\nMensagem: ${data.error?.message || data.message || 'Erro desconhecido'}`)
      console.log(`Código: ${data.error?.code || 'N/A'}`)
      
      console.log('\n💡 POSSÍVEIS SOLUÇÕES:')
      
      if (data.error?.code === 'not_found' || data.message?.includes('not found')) {
        console.log('\n🔍 PROBLEMA: Projeto não encontrado')
        console.log('   1. O VERCEL_PROJECT_ID pode estar errado')
        console.log('   2. O projeto pode ter sido movido para uma Team')
        console.log('   3. Tente um dos IDs listados no diagnóstico anterior:')
        console.log('      - ghost-cloacker-1: prj_jl423sHVEoYtYHrLSmatCvvLMdgA')
        console.log('      - cloacker-1: prj_8lulgVflBh6OJsAPweCyzk2SidSg')
      } else if (data.error?.code === 'forbidden') {
        console.log('\n🔒 PROBLEMA: Token sem permissões')
        console.log('   1. Gere um novo token em: https://vercel.com/account/tokens')
        console.log('   2. Certifique-se de dar permissões de "write" no projeto')
      } else if (data.error?.code === 'domain_taken') {
        console.log('\n✅ FUNCIONA! (domínio já existe)')
      }
      
      return
    }

    console.log('\n━'.repeat(60))
    console.log('\n✅ SUCESSO! Domínio adicionado.')
    console.log(`\n🌐 Nome: ${data.name}`)
    console.log(`✅ Verificado: ${data.verified}`)
    console.log(`📝 CNAME target: ${data.cnameTarget || 'N/A'}`)

    // Remover domínio de teste
    console.log('\n🧹 Limpando domínio de teste...')
    const deleteUrl = VERCEL_TEAM_ID
      ? `https://api.vercel.com/v10/projects/${VERCEL_PROJECT_ID}/domains/${testDomain}?teamId=${VERCEL_TEAM_ID}`
      : `https://api.vercel.com/v10/projects/${VERCEL_PROJECT_ID}/domains/${testDomain}`
    
    await fetch(deleteUrl, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${VERCEL_API_TOKEN}`,
      },
    })

    console.log('✅ Domínio de teste removido.')

  } catch (error) {
    console.error('\n❌ ERRO AO EXECUTAR TESTE:')
    console.error(error)
  }
}

testAddDomain()
