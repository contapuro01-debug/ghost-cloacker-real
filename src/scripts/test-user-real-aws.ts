/**
 * TESTE ESPECÍFICO: Usuário Real com IP AWS (VPN/Proxy)
 * Simula o caso do usuário que foi bloqueado incorretamente
 */

import { botDetector } from '@/lib/detection/bot-detection'

console.log('\n🧪 TESTE: Usuário Real com IP AWS (Seu Caso Específico)\n')
console.log('═'.repeat(80))

const testCase = {
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  ip: '18.228.206.199', // Seu IP AWS (São Paulo)
  source: 'TikTok Ads',
  campaign: 'cpc / {{campaign.name}}',
  location: 'Brazil, Sao Paulo'
}

console.log('📋 DADOS DO TESTE:')
console.log(`   IP: ${testCase.ip}`)
console.log(`   User-Agent: ${testCase.userAgent}`)
console.log(`   Origem: ${testCase.source}`)
console.log(`   Campanha: ${testCase.campaign}`)
console.log(`   Localização: ${testCase.location}`)
console.log('\n')

const result = botDetector.detect(testCase.userAgent, testCase.ip)

console.log('\n' + '═'.repeat(80))
console.log('\n📊 RESULTADO FINAL:\n')

if (result.isBot) {
  console.log('❌ STATUS: BLOQUEADO (BOT)')
  console.log(`   Razão: ${result.reason}`)
  console.log(`   Confiança: ${result.confidence}%`)
  console.log(`   Tipo: ${result.botType}`)
  console.log('\n🚨 FALSO POSITIVO! Usuário real foi bloqueado.')
} else {
  console.log('✅ STATUS: APROVADO (USUÁRIO REAL)')
  console.log(`   Razão: ${result.reason}`)
  console.log(`   Confiança: ${result.confidence}%`)
  console.log('\n🎉 CORREÇÃO FUNCIONANDO! Usuário real foi aprovado.')
}

if (result.ipInfo) {
  console.log('\n📍 DETALHES DO IP:')
  console.log(`   Cloud Provider: ${result.ipInfo.isCloudProvider ? 'Sim (AWS)' : 'Não'}`)
  console.log(`   Operadora Móvel: ${result.ipInfo.isMobileCarrier ? 'Sim' : 'Não'}`)
  console.log(`   Blacklist: ${result.ipInfo.isBlacklisted ? 'Sim' : 'Não'}`)
  console.log(`   Crawler Range: ${result.ipInfo.isCrawlerRange ? 'Sim' : 'Não'}`)
}

console.log('\n' + '═'.repeat(80))

// Verificar se passou no teste
if (!result.isBot) {
  console.log('\n✅ TESTE PASSOU! Usuário com VPN/Proxy não é mais bloqueado.')
  process.exit(0)
} else {
  console.log('\n❌ TESTE FALHOU! Ainda bloqueando usuários reais.')
  process.exit(1)
}
