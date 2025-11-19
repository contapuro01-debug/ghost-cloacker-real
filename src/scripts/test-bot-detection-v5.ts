/**
 * ============================================================================
 * SCRIPT DE TESTE V5 - Bot Detection
 * ============================================================================
 * Testa TODOS os cenários críticos de detecção de bots
 */

import { botDetector } from '@/lib/detection/bot-detection'

console.log('\n🔥 INICIANDO TESTES DE DETECÇÃO V5\n')
console.log('═══════════════════════════════════════════════════════\n')

const tests = [
  // ============================================================================
  // BOTS EXPLÍCITOS - DEVEM SER 100% DETECTADOS
  // ============================================================================
  {
    name: '🤖 Facebook Crawler',
    userAgent: 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)',
    ip: '69.63.176.13',
    expectedBot: true,
    category: 'CRAWLER'
  },
  {
    name: '🤖 Google Ads Bot',
    userAgent: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
    ip: '66.249.66.1',
    expectedBot: true,
    category: 'CRAWLER'
  },
  {
    name: '🤖 TikTok ByteSpider',
    userAgent: 'Mozilla/5.0 (compatible; Bytespider; https://zhanzhang.toutiao.com/)',
    ip: '220.243.135.1',
    expectedBot: true,
    category: 'CRAWLER'
  },
  {
    name: '🤖 HeadlessChrome',
    userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/90.0.4430.212 Safari/537.36',
    ip: '8.8.8.8',
    expectedBot: true,
    category: 'HEADLESS'
  },
  {
    name: '🤖 Selenium WebDriver',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36 Selenium',
    ip: '8.8.8.8',
    expectedBot: true,
    category: 'AUTOMATION'
  },
  {
    name: '🤖 PhantomJS',
    userAgent: 'Mozilla/5.0 (Unknown; Linux x86_64) AppleWebKit/534.34 (KHTML, like Gecko) PhantomJS/2.1.1 Safari/534.34',
    ip: '8.8.8.8',
    expectedBot: true,
    category: 'HEADLESS'
  },
  {
    name: '🤖 cURL',
    userAgent: 'curl/7.68.0',
    ip: '8.8.8.8',
    expectedBot: true,
    category: 'HTTP_CLIENT'
  },
  
  // ============================================================================
  // CLOUD PROVIDERS (SEM USER-AGENT REAL) - DEVEM SER DETECTADOS
  // ============================================================================
  {
    name: '☁️ AWS IP (sem operadora)',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    ip: '3.5.140.2',
    expectedBot: true,
    category: 'CLOUD_PROVIDER'
  },
  {
    name: '☁️ Google Cloud IP',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    ip: '34.64.4.1',
    expectedBot: true,
    category: 'CLOUD_PROVIDER'
  },
  {
    name: '☁️ Azure IP',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    ip: '13.64.0.1',
    expectedBot: true,
    category: 'CLOUD_PROVIDER'
  },
  {
    name: '☁️ DigitalOcean IP',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    ip: '104.131.0.1',
    expectedBot: true,
    category: 'CLOUD_PROVIDER'
  },
  
  // ============================================================================
  // USUÁRIOS REAIS - DEVEM PASSAR
  // ============================================================================
  {
    name: '✅ iPhone Safari (real)',
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.0 Mobile/15E148 Safari/604.1',
    ip: '177.11.200.50',
    expectedBot: false,
    category: 'REAL_USER'
  },
  {
    name: '✅ Android Chrome (real)',
    userAgent: 'Mozilla/5.0 (Linux; Android 12; SM-G991B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/96.0.4664.45 Mobile Safari/537.36',
    ip: '177.11.200.50',
    expectedBot: false,
    category: 'REAL_USER'
  },
  {
    name: '✅ TikTok In-App Browser (real)',
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15 musical_ly',
    ip: '177.11.200.50',
    expectedBot: false,
    category: 'IN_APP_BROWSER'
  },
  {
    name: '✅ Facebook In-App Browser (real)',
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15 FBAV/350.0',
    ip: '177.11.200.50',
    expectedBot: false,
    category: 'IN_APP_BROWSER'
  },
]

let passed = 0
let failed = 0
const failures: any[] = []

for (const test of tests) {
  console.log(`\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`)
  console.log(`📝 TESTE: ${test.name}`)
  console.log(`   Categoria: ${test.category}`)
  console.log(`   IP: ${test.ip}`)
  console.log(`   UA: ${test.userAgent}`)
  console.log(`   Esperado: ${test.expectedBot ? 'BOT' : 'HUMANO'}`)
  console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`)
  
  const result = botDetector.detect(test.userAgent, test.ip)
  
  console.log(`\n📊 RESULTADO:`)
  console.log(`   Detectado como: ${result.isBot ? 'BOT' : 'HUMANO'}`)
  console.log(`   Confidence: ${result.confidence}%`)
  console.log(`   Reason: ${result.reason}`)
  if (result.botType) {
    console.log(`   Bot Type: ${result.botType}`)
  }
  
  const testPassed = result.isBot === test.expectedBot
  
  if (testPassed) {
    console.log(`\n✅ PASSOU!\n`)
    passed++
  } else {
    console.log(`\n❌ FALHOU!\n`)
    console.log(`   Esperado: ${test.expectedBot ? 'BOT' : 'HUMANO'}`)
    console.log(`   Obtido: ${result.isBot ? 'BOT' : 'HUMANO'}`)
    failed++
    failures.push({
      test: test.name,
      expected: test.expectedBot,
      got: result.isBot,
      reason: result.reason,
      category: test.category
    })
  }
}

// ============================================================================
// RELATÓRIO FINAL
// ============================================================================
console.log('\n\n')
console.log('═══════════════════════════════════════════════════════')
console.log('           📊 RELATÓRIO FINAL - TESTES V5')
console.log('═══════════════════════════════════════════════════════\n')

console.log(`Total de testes: ${tests.length}`)
console.log(`✅ Passou: ${passed} (${((passed / tests.length) * 100).toFixed(1)}%)`)
console.log(`❌ Falhou: ${failed} (${((failed / tests.length) * 100).toFixed(1)}%)`)

if (failures.length > 0) {
  console.log(`\n\n❌ FALHAS DETECTADAS:\n`)
  failures.forEach((f, i) => {
    console.log(`${i + 1}. ${f.test}`)
    console.log(`   Categoria: ${f.category}`)
    console.log(`   Esperado: ${f.expected ? 'BOT' : 'HUMANO'}`)
    console.log(`   Obtido: ${f.got ? 'BOT' : 'HUMANO'}`)
    console.log(`   Reason: ${f.reason}`)
    console.log('')
  })
}

const score = (passed / tests.length) * 10
console.log(`\n🏆 NOTA FINAL: ${score.toFixed(1)}/10`)

if (score >= 9.5) {
  console.log('🎉 EXCELENTE! Sistema de detecção funcionando perfeitamente!')
} else if (score >= 7.0) {
  console.log('⚠️  BOM, mas há espaço para melhorias.')
} else {
  console.log('🚨 CRÍTICO! Sistema de detecção com problemas sérios.')
}

console.log('\n═══════════════════════════════════════════════════════\n')

process.exit(failed > 0 ? 1 : 0)
