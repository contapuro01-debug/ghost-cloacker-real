/**
 * ============================================================================
 * DIAGNÓSTICO COMPLETO DO SISTEMA DE CLOAKING
 * ============================================================================
 * Identifica problemas no sistema de cloaking
 */

import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function diagnoseCloakingSystem() {
  console.log('\n' + '='.repeat(80))
  console.log('🔍 DIAGNÓSTICO DO SISTEMA DE CLOAKING')
  console.log('='.repeat(80) + '\n')

  // ============================================================================
  // 1. VERIFICAR CONEXÃO COM O BANCO
  // ============================================================================
  console.log('📊 [1/6] Verificando conexão com o banco de dados...')
  try {
    const { data, error } = await supabase.from('campaigns').select('count').limit(1)
    if (error) {
      console.error('❌ ERRO: Não foi possível conectar ao banco de dados')
      console.error('   Detalhes:', error.message)
      return
    }
    console.log('✅ Conexão com o banco OK\n')
  } catch (err) {
    console.error('❌ ERRO CRÍTICO: Falha ao conectar ao banco')
    console.error('   Detalhes:', err)
    return
  }

  // ============================================================================
  // 2. LISTAR TODAS AS CAMPANHAS
  // ============================================================================
  console.log('📊 [2/6] Listando TODAS as campanhas...')
  const { data: allCampaigns, error: listError } = await supabase
    .from('campaigns')
    .select('*')
    .order('created_at', { ascending: false })

  if (listError) {
    console.error('❌ ERRO ao listar campanhas:', listError.message)
    return
  }

  console.log(`✅ Total de campanhas no banco: ${allCampaigns?.length || 0}\n`)

  if (!allCampaigns || allCampaigns.length === 0) {
    console.log('⚠️  PROBLEMA IDENTIFICADO: NÃO HÁ CAMPANHAS NO BANCO!')
    console.log('   Solução: Crie uma campanha no dashboard (/dashboard/campaigns/new)\n')
    return
  }

  // ============================================================================
  // 3. ANALISAR CADA CAMPANHA
  // ============================================================================
  console.log('📊 [3/6] Analisando configuração das campanhas...\n')
  
  let activeCampaigns = 0
  let inactiveCampaigns = 0
  let problemCampaigns: any[] = []

  for (const campaign of allCampaigns) {
    console.log(`   📌 Campanha: "${campaign.name}" (ID: ${campaign.id})`)
    console.log(`      Slug: ${campaign.slug}`)
    console.log(`      Status: ${campaign.is_active ? '✅ ATIVA' : '❌ INATIVA'}`)
    console.log(`      Safe Page: ${campaign.safe_page_url}`)
    console.log(`      Offer Page: ${campaign.offer_page_url}`)
    console.log(`      Stats: ${campaign.total_clicks || 0} clicks | ${campaign.bot_clicks || 0} bots | ${campaign.real_clicks || 0} reais`)
    
    // Verificar problemas
    const problems: string[] = []
    
    if (!campaign.is_active) {
      problems.push('Campanha está INATIVA')
      inactiveCampaigns++
    } else {
      activeCampaigns++
    }
    
    if (!campaign.slug || campaign.slug.trim() === '') {
      problems.push('Slug está vazio')
    }
    
    if (!campaign.safe_page_url || !campaign.safe_page_url.startsWith('http')) {
      problems.push('Safe Page URL inválida')
    }
    
    if (!campaign.offer_page_url || !campaign.offer_page_url.startsWith('http')) {
      problems.push('Offer Page URL inválida')
    }
    
    if (problems.length > 0) {
      console.log(`      ⚠️  PROBLEMAS:`)
      problems.forEach(p => console.log(`         - ${p}`))
      problemCampaigns.push({ campaign, problems })
    } else {
      console.log(`      ✅ Configuração OK`)
    }
    
    console.log('')
  }

  console.log(`📊 Resumo:`)
  console.log(`   ✅ Campanhas Ativas: ${activeCampaigns}`)
  console.log(`   ❌ Campanhas Inativas: ${inactiveCampaigns}`)
  console.log(`   ⚠️  Campanhas com Problemas: ${problemCampaigns.length}\n`)

  // ============================================================================
  // 4. TESTAR API DE TRACKING
  // ============================================================================
  console.log('📊 [4/6] Testando API de tracking...\n')
  
  if (activeCampaigns === 0) {
    console.log('⚠️  NÃO HÁ CAMPANHAS ATIVAS PARA TESTAR!')
    console.log('   Solução: Ative pelo menos uma campanha no dashboard\n')
  } else {
    const testCampaign = allCampaigns.find(c => c.is_active)
    if (testCampaign) {
      console.log(`   Testando com campanha: "${testCampaign.name}"`)
      console.log(`   URL de teste: http://localhost:3000/c/${testCampaign.slug}`)
      
      try {
        const response = await fetch(`http://localhost:3000/api/campaign-tracking?slug=${testCampaign.slug}`, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1',
            'X-Forwarded-For': '177.11.200.50'
          }
        })
        
        const data = await response.json()
        
        if (response.ok && data.redirectUrl) {
          console.log(`   ✅ API funcionando corretamente!`)
          console.log(`   Redirecionando para: ${data.redirectUrl}`)
          console.log(`   É bot: ${data.isBot}`)
        } else {
          console.log(`   ❌ API retornou erro:`, data.error || data)
        }
      } catch (err) {
        console.log(`   ❌ ERRO ao chamar API:`, err)
      }
    }
  }
  console.log('')

  // ============================================================================
  // 5. VERIFICAR MIDDLEWARE
  // ============================================================================
  console.log('📊 [5/6] Verificando middleware...')
  console.log('   Middleware deve interceptar rotas /c/* e /camp/*')
  console.log('   Verifique os logs do servidor ao acessar uma URL de campanha\n')

  // ============================================================================
  // 6. VERIFICAR LOGS RECENTES
  // ============================================================================
  console.log('📊 [6/6] Verificando clicks recentes...')
  const { data: recentClicks, error: clicksError } = await supabase
    .from('clicks')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(10)

  if (clicksError) {
    console.log('   ⚠️  Erro ao buscar clicks:', clicksError.message)
  } else {
    console.log(`   Total de clicks recentes: ${recentClicks?.length || 0}`)
    if (recentClicks && recentClicks.length > 0) {
      console.log('   Últimos clicks:')
      recentClicks.slice(0, 5).forEach(click => {
        console.log(`      - ${new Date(click.created_at).toLocaleString()} | Bot: ${click.is_bot} | IP: ${click.ip_address}`)
      })
    } else {
      console.log('   ⚠️  Nenhum click registrado ainda')
    }
  }
  console.log('')

  // ============================================================================
  // DIAGNÓSTICO FINAL
  // ============================================================================
  console.log('='.repeat(80))
  console.log('📋 DIAGNÓSTICO FINAL')
  console.log('='.repeat(80) + '\n')

  if (allCampaigns.length === 0) {
    console.log('🚨 PROBLEMA CRÍTICO: NÃO HÁ CAMPANHAS NO BANCO')
    console.log('   Solução: Crie uma campanha em /dashboard/campaigns/new\n')
  } else if (activeCampaigns === 0) {
    console.log('🚨 PROBLEMA CRÍTICO: NÃO HÁ CAMPANHAS ATIVAS')
    console.log('   Solução: Ative pelo menos uma campanha no dashboard\n')
  } else if (problemCampaigns.length > 0) {
    console.log('⚠️  PROBLEMAS ENCONTRADOS EM ALGUMAS CAMPANHAS')
    console.log('   Campanhas com problemas:')
    problemCampaigns.forEach(({ campaign, problems }) => {
      console.log(`      - ${campaign.name} (${campaign.slug})`)
      problems.forEach(p => console.log(`        • ${p}`))
    })
    console.log('')
  } else {
    console.log('✅ SISTEMA APARENTEMENTE OK!')
    console.log('   Todas as campanhas estão configuradas corretamente.\n')
    console.log('   Se o problema persiste, verifique:')
    console.log('      1. Se o middleware está carregando corretamente')
    console.log('      2. Se há erros nos logs do servidor')
    console.log('      3. Se o domínio está apontando corretamente\n')
  }

  console.log('='.repeat(80) + '\n')
}

// Executar diagnóstico
diagnoseCloakingSystem().catch(console.error)
