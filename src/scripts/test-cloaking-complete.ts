/**
 * ============================================================================
 * SCRIPT DE TESTES COMPLETOS - CLOAKING & FILTROS
 * ============================================================================
 * Executa TODOS os testes possíveis de:
 * - Detecção de bots (Facebook, Google, TikTok, Headless, etc)
 * - Filtros de país, device, ISP
 * - Blacklist de IPs (AWS, GCP, Azure, DigitalOcean, etc)
 * - Operadores de filtro (equals, contains, in, regex, etc)
 */

import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabase = createClient(supabaseUrl, supabaseServiceKey)

// ============================================================================
// CONFIGURAÇÕES DE TESTE
// ============================================================================

const TEST_USER_ID = 'test-user-cloaking'
const BASE_URL = 'http://localhost:3000'

// Campanhas de teste com diferentes configurações
const TEST_CAMPAIGNS = [
  {
    name: 'Test: Filtro País BR',
    slug: 'test-filter-country-br',
    safe_page_url: 'https://google.com',
    offer_page_url: 'https://example.com/offer',
    countries: ['BR'],
    languages: [],
    devices: [],
    traffic_sources: [],
    is_active: true,
  },
  {
    name: 'Test: Filtro País US/UK',
    slug: 'test-filter-country-us-uk',
    safe_page_url: 'https://google.com',
    offer_page_url: 'https://example.com/offer',
    countries: ['US', 'UK'],
    languages: [],
    devices: [],
    traffic_sources: [],
    is_active: true,
  },
  {
    name: 'Test: Filtro Device Mobile',
    slug: 'test-filter-device-mobile',
    safe_page_url: 'https://google.com',
    offer_page_url: 'https://example.com/offer',
    countries: [],
    languages: [],
    devices: ['mobile'],
    traffic_sources: [],
    is_active: true,
  },
  {
    name: 'Test: Filtro Device Desktop',
    slug: 'test-filter-device-desktop',
    safe_page_url: 'https://google.com',
    offer_page_url: 'https://example.com/offer',
    countries: [],
    languages: [],
    devices: ['desktop'],
    traffic_sources: [],
    is_active: true,
  },
  {
    name: 'Test: Sem Filtros (Allow All)',
    slug: 'test-no-filters',
    safe_page_url: 'https://google.com',
    offer_page_url: 'https://example.com/offer',
    countries: [],
    languages: [],
    devices: [],
    traffic_sources: [],
    is_active: true,
  },
]

// ============================================================================
// CENÁRIOS DE TESTE
// ============================================================================

interface TestCase {
  name: string
  slug: string
  headers: Record<string, string>
  expectedOutcome: 'safe' | 'offer'
  expectedReason: string
}

const TEST_CASES: TestCase[] = [
  // ========================================
  // TESTES DE DETECÇÃO DE BOTS
  // ========================================
  {
    name: '🤖 Bot: Facebook Crawler',
    slug: 'test-no-filters',
    headers: {
      'User-Agent': 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)',
      'X-Forwarded-For': '69.63.176.13',
    },
    expectedOutcome: 'safe',
    expectedReason: 'Facebook bot detected',
  },
  {
    name: '🤖 Bot: Google Crawler',
    slug: 'test-no-filters',
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
      'X-Forwarded-For': '66.249.66.1',
    },
    expectedOutcome: 'safe',
    expectedReason: 'Google bot detected',
  },
  {
    name: '🤖 Bot: TikTok Crawler',
    slug: 'test-no-filters',
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; Bytespider; spider-feedback@bytedance.com)',
      'X-Forwarded-For': '220.243.135.1',
    },
    expectedOutcome: 'safe',
    expectedReason: 'TikTok bot detected',
  },
  {
    name: '🤖 Bot: HeadlessChrome',
    slug: 'test-no-filters',
    headers: {
      'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/90.0.4430.212 Safari/537.36',
      'X-Forwarded-For': '177.11.200.50',
    },
    expectedOutcome: 'safe',
    expectedReason: 'Headless browser detected',
  },
  {
    name: '🤖 Bot: PhantomJS',
    slug: 'test-no-filters',
    headers: {
      'User-Agent': 'Mozilla/5.0 (Unknown; Linux x86_64) AppleWebKit/538.1 (KHTML, like Gecko) PhantomJS/2.1.1 Safari/538.1',
      'X-Forwarded-For': '177.11.200.50',
    },
    expectedOutcome: 'safe',
    expectedReason: 'Headless browser detected',
  },
  {
    name: '🤖 Bot: Selenium',
    slug: 'test-no-filters',
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/90.0.4430.212 Safari/537.36',
      'X-Forwarded-For': '177.11.200.50',
      'X-Selenium': 'true',
    },
    expectedOutcome: 'safe',
    expectedReason: 'Headless browser detected',
  },
  {
    name: '🤖 Bot: Puppeteer',
    slug: 'test-no-filters',
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/90.0.4430.212 Safari/537.36',
      'X-Forwarded-For': '177.11.200.50',
      'X-Puppeteer': 'true',
    },
    expectedOutcome: 'safe',
    expectedReason: 'Headless browser detected',
  },

  // ========================================
  // TESTES DE BLACKLIST DE IPS
  // ========================================
  {
    name: '🚫 IP: AWS (Blacklist)',
    slug: 'test-no-filters',
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      'X-Forwarded-For': '3.5.140.2', // AWS IP
    },
    expectedOutcome: 'safe',
    expectedReason: 'IP in blacklist (AWS)',
  },
  {
    name: '🚫 IP: Google Cloud (Blacklist)',
    slug: 'test-no-filters',
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      'X-Forwarded-For': '34.64.4.1', // GCP IP
    },
    expectedOutcome: 'safe',
    expectedReason: 'IP in blacklist (GCP)',
  },
  {
    name: '🚫 IP: Azure (Blacklist)',
    slug: 'test-no-filters',
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      'X-Forwarded-For': '13.64.0.1', // Azure IP
    },
    expectedOutcome: 'safe',
    expectedReason: 'IP in blacklist (Azure)',
  },
  {
    name: '🚫 IP: DigitalOcean (Blacklist)',
    slug: 'test-no-filters',
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      'X-Forwarded-For': '104.131.0.1', // DigitalOcean IP
    },
    expectedOutcome: 'safe',
    expectedReason: 'IP in blacklist (DigitalOcean)',
  },

  // ========================================
  // TESTES DE FILTROS DE PAÍS
  // ========================================
  {
    name: '🌍 Filtro País: BR (Pass)',
    slug: 'test-filter-country-br',
    headers: {
      'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1',
      'X-Forwarded-For': '177.11.200.50', // IP brasileiro
    },
    expectedOutcome: 'offer',
    expectedReason: 'Country filter passed',
  },
  {
    name: '🌍 Filtro País: BR (Fail - US IP)',
    slug: 'test-filter-country-br',
    headers: {
      'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1',
      'X-Forwarded-For': '8.8.8.8', // IP dos EUA (Google DNS)
    },
    expectedOutcome: 'safe',
    expectedReason: 'Country filter failed',
  },
  {
    name: '🌍 Filtro País: US/UK (Pass - US IP)',
    slug: 'test-filter-country-us-uk',
    headers: {
      'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1',
      'X-Forwarded-For': '8.8.8.8', // IP dos EUA
    },
    expectedOutcome: 'offer',
    expectedReason: 'Country filter passed',
  },

  // ========================================
  // TESTES DE FILTROS DE DEVICE
  // ========================================
  {
    name: '📱 Filtro Device: Mobile (Pass)',
    slug: 'test-filter-device-mobile',
    headers: {
      'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1',
      'X-Forwarded-For': '177.11.200.50',
    },
    expectedOutcome: 'offer',
    expectedReason: 'Device filter passed',
  },
  {
    name: '📱 Filtro Device: Mobile (Fail - Desktop UA)',
    slug: 'test-filter-device-mobile',
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/90.0 Safari/537.36',
      'X-Forwarded-For': '177.11.200.50',
    },
    expectedOutcome: 'safe',
    expectedReason: 'Device filter failed',
  },
  {
    name: '💻 Filtro Device: Desktop (Pass)',
    slug: 'test-filter-device-desktop',
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/90.0 Safari/537.36',
      'X-Forwarded-For': '177.11.200.50',
    },
    expectedOutcome: 'offer',
    expectedReason: 'Device filter passed',
  },
  {
    name: '💻 Filtro Device: Desktop (Fail - Mobile UA)',
    slug: 'test-filter-device-desktop',
    headers: {
      'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1',
      'X-Forwarded-For': '177.11.200.50',
    },
    expectedOutcome: 'safe',
    expectedReason: 'Device filter failed',
  },

  // ========================================
  // TESTES DE USUÁRIOS REAIS (PASS)
  // ========================================
  {
    name: '✅ Usuário Real: iPhone (Pass)',
    slug: 'test-no-filters',
    headers: {
      'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1',
      'X-Forwarded-For': '177.11.200.50',
    },
    expectedOutcome: 'offer',
    expectedReason: 'Real user',
  },
  {
    name: '✅ Usuário Real: Android (Pass)',
    slug: 'test-no-filters',
    headers: {
      'User-Agent': 'Mozilla/5.0 (Linux; Android 11; SM-G991B) AppleWebKit/537.36 Chrome/91.0 Safari/537.36',
      'X-Forwarded-For': '177.11.200.50',
    },
    expectedOutcome: 'offer',
    expectedReason: 'Real user',
  },
  {
    name: '✅ Usuário Real: Chrome Desktop (Pass)',
    slug: 'test-no-filters',
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/91.0 Safari/537.36',
      'X-Forwarded-For': '177.11.200.50',
    },
    expectedOutcome: 'offer',
    expectedReason: 'Real user',
  },
]

// ============================================================================
// FUNÇÕES AUXILIARES
// ============================================================================

async function createTestCampaigns() {
  console.log('\n🔧 Criando campanhas de teste...\n')

  for (const campaign of TEST_CAMPAIGNS) {
    const { data, error } = await supabase
      .from('campaigns')
      .upsert(
        {
          user_id: TEST_USER_ID,
          ...campaign,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        {
          onConflict: 'slug',
        }
      )
      .select()

    if (error) {
      console.error(`❌ Erro ao criar campanha ${campaign.slug}:`, error)
    } else {
      console.log(`✅ Campanha criada: ${campaign.slug}`)
    }
  }

  console.log('\n✅ Todas as campanhas de teste criadas!\n')
}

async function runTest(testCase: TestCase): Promise<{
  success: boolean
  actualOutcome: 'safe' | 'offer' | 'error'
  actualReason: string
  latency: number
}> {
  const startTime = Date.now()

  try {
    const response = await fetch(`${BASE_URL}/api/campaign-tracking?slug=${testCase.slug}`, {
      method: 'GET',
      headers: testCase.headers,
    })

    const latency = Date.now() - startTime
    const data = await response.json()

    if (!response.ok) {
      return {
        success: false,
        actualOutcome: 'error',
        actualReason: data.error || 'Unknown error',
        latency,
      }
    }

    // 🔥 CORREÇÃO: API retorna redirectUrl, não redirectTo
    const redirectUrl = data.redirectUrl || ''
    const actualOutcome = redirectUrl.includes('google.com') || redirectUrl.includes('safe') ? 'safe' : 'offer'

    return {
      success: actualOutcome === testCase.expectedOutcome,
      actualOutcome,
      actualReason: data.detectionInfo?.reason || data.reason || 'Unknown',
      latency,
    }
  } catch (error) {
    return {
      success: false,
      actualOutcome: 'error',
      actualReason: error instanceof Error ? error.message : 'Unknown error',
      latency: Date.now() - startTime,
    }
  }
}

async function runAllTests() {
  console.log('\n' + '='.repeat(80))
  console.log('🚀 INICIANDO TESTES COMPLETOS DE CLOAKING & FILTROS')
  console.log('='.repeat(80) + '\n')

  const results: Array<{
    testCase: TestCase
    result: Awaited<ReturnType<typeof runTest>>
  }> = []

  let totalTests = 0
  let passedTests = 0
  let failedTests = 0
  let totalLatency = 0

  for (const testCase of TEST_CASES) {
    totalTests++
    console.log(`\n[${totalTests}/${TEST_CASES.length}] Executando: ${testCase.name}`)
    console.log(`   Slug: ${testCase.slug}`)
    console.log(`   Esperado: ${testCase.expectedOutcome}`)

    const result = await runTest(testCase)
    results.push({ testCase, result })

    totalLatency += result.latency

    if (result.success) {
      passedTests++
      console.log(`   ✅ PASSOU | ${result.actualOutcome} | ${result.latency}ms`)
    } else {
      failedTests++
      console.log(`   ❌ FALHOU | Esperado: ${testCase.expectedOutcome} | Recebido: ${result.actualOutcome}`)
      console.log(`   Razão: ${result.actualReason}`)
    }
  }

  // ============================================================================
  // RELATÓRIO FINAL
  // ============================================================================

  console.log('\n' + '='.repeat(80))
  console.log('📊 RELATÓRIO FINAL - TESTES DE CLOAKING & FILTROS')
  console.log('='.repeat(80) + '\n')

  console.log('📈 ESTATÍSTICAS GERAIS:')
  console.log(`   Total de Testes: ${totalTests}`)
  console.log(`   ✅ Passou: ${passedTests} (${((passedTests / totalTests) * 100).toFixed(1)}%)`)
  console.log(`   ❌ Falhou: ${failedTests} (${((failedTests / totalTests) * 100).toFixed(1)}%)`)
  console.log(`   ⚡ Latência Média: ${(totalLatency / totalTests).toFixed(0)}ms`)
  console.log(`   ⚡ Latência Total: ${totalLatency}ms`)

  // Agrupar resultados por categoria
  const categories = {
    bots: results.filter(r => r.testCase.name.startsWith('🤖')),
    blacklist: results.filter(r => r.testCase.name.startsWith('🚫')),
    country: results.filter(r => r.testCase.name.startsWith('🌍')),
    device: results.filter(r => r.testCase.name.startsWith('📱') || r.testCase.name.startsWith('💻')),
    realUsers: results.filter(r => r.testCase.name.startsWith('✅')),
  }

  console.log('\n📊 RESULTADOS POR CATEGORIA:\n')

  for (const [category, categoryResults] of Object.entries(categories)) {
    const categoryPassed = categoryResults.filter(r => r.result.success).length
    const categoryTotal = categoryResults.length

    if (categoryTotal === 0) continue

    const categoryName = {
      bots: '🤖 DETECÇÃO DE BOTS',
      blacklist: '🚫 BLACKLIST DE IPS',
      country: '🌍 FILTROS DE PAÍS',
      device: '📱 FILTROS DE DEVICE',
      realUsers: '✅ USUÁRIOS REAIS',
    }[category]

    console.log(`${categoryName}:`)
    console.log(`   ${categoryPassed}/${categoryTotal} testes passaram (${((categoryPassed / categoryTotal) * 100).toFixed(1)}%)`)

    // Mostrar falhas
    const failures = categoryResults.filter(r => !r.result.success)
    if (failures.length > 0) {
      console.log('   Falhas:')
      failures.forEach(f => {
        console.log(`      - ${f.testCase.name}`)
        console.log(`        Esperado: ${f.testCase.expectedOutcome} | Recebido: ${f.result.actualOutcome}`)
      })
    }
    console.log('')
  }

  console.log('\n' + '='.repeat(80))
  console.log('🏆 NOTA FINAL: ' + ((passedTests / totalTests) * 10).toFixed(1) + '/10')
  console.log('='.repeat(80) + '\n')

  // Salvar relatório em arquivo
  const report = {
    timestamp: new Date().toISOString(),
    summary: {
      totalTests,
      passedTests,
      failedTests,
      successRate: ((passedTests / totalTests) * 100).toFixed(1) + '%',
      averageLatency: (totalLatency / totalTests).toFixed(0) + 'ms',
    },
    byCategory: Object.entries(categories).map(([category, categoryResults]) => ({
      category,
      total: categoryResults.length,
      passed: categoryResults.filter(r => r.result.success).length,
      failed: categoryResults.filter(r => !r.result.success).length,
    })),
    detailedResults: results.map(r => ({
      name: r.testCase.name,
      slug: r.testCase.slug,
      expectedOutcome: r.testCase.expectedOutcome,
      actualOutcome: r.result.actualOutcome,
      success: r.result.success,
      latency: r.result.latency,
      reason: r.result.actualReason,
    })),
  }

  console.log('\n💾 Salvando relatório em: RELATORIO-TESTES-COMPLETOS.json\n')
  await Bun.write('RELATORIO-TESTES-COMPLETOS.json', JSON.stringify(report, null, 2))
}

// ============================================================================
// EXECUÇÃO PRINCIPAL
// ============================================================================

async function main() {
  console.log('\n🎯 SCRIPT DE TESTES COMPLETOS - CLOAKING & FILTROS\n')

  // Campanhas já foram criadas, então vamos direto para os testes
  console.log('⏭️  Pulando criação de campanhas (já existem)\n')

  // Aguardar 1 segundo antes de iniciar os testes
  await new Promise(resolve => setTimeout(resolve, 1000))

  // Executar todos os testes
  await runAllTests()

  console.log('\n✅ Testes completos finalizados!\n')
}

main().catch(console.error)