/**
 * ============================================================================
 * TESTE COM UTM_SOURCE CORRETO
 * ============================================================================
 */

const TEST_CASES = [
  {
    name: '✅ iPhone com utm_source=tiktok',
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15',
    ip: '177.11.200.50',
    utmSource: 'tiktok'
  },
  {
    name: '❌ iPhone SEM utm_source',
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15',
    ip: '177.11.200.50',
    utmSource: null
  },
  {
    name: '❌ iPhone com utm_source=facebook (errado)',
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15',
    ip: '177.11.200.50',
    utmSource: 'facebook'
  }
]

async function testWithUtm() {
  console.log('\n' + '='.repeat(80))
  console.log('🔍 TESTE: IMPACTO DO UTM_SOURCE NA CAMPANHA')
  console.log('='.repeat(80) + '\n')

  const slug = 'xesnbg6q' // Campanha "seguro" que exige utm_source=tiktok

  for (const testCase of TEST_CASES) {
    console.log(`\n📱 ${testCase.name}`)
    
    const url = testCase.utmSource 
      ? `http://localhost:3000/api/campaign-tracking?slug=${slug}&utm_source=${testCase.utmSource}`
      : `http://localhost:3000/api/campaign-tracking?slug=${slug}`
    
    console.log(`   URL: ${url}`)

    try {
      const response = await fetch(url, {
        headers: {
          'User-Agent': testCase.userAgent,
          'X-Forwarded-For': testCase.ip
        }
      })

      const data = await response.json()

      if (response.ok && data.redirectUrl) {
        const redirectedTo = data.redirectUrl.includes('vinotiktok.shop/nori') ? 'OFFER PAGE ✅' : 'SAFE PAGE ❌'
        
        console.log(`   Resultado: ${data.isBot ? 'BOT' : 'USUÁRIO REAL'}`)
        console.log(`   Redirecionou para: ${redirectedTo}`)
        console.log(`   Razão: ${data.detectionInfo?.reason}`)
        
        if (data.detectionInfo?.blockedBy) {
          console.log(`   🚫 BLOQUEADO POR FILTRO: ${data.detectionInfo.blockedBy}`)
        }
      }
    } catch (err) {
      console.log(`   ❌ ERRO:`, err)
    }
  }

  console.log('\n' + '='.repeat(80))
  console.log('💡 CONCLUSÃO')
  console.log('='.repeat(80))
  console.log('\n⚠️  Se usuários reais estão indo para SAFE PAGE:')
  console.log('   1. Verifique se a URL da campanha inclui utm_source correto')
  console.log('   2. Verifique se o filtro traffic_sources está configurado corretamente')
  console.log('   3. Considere usar traffic_sources: ["ALL"] para aceitar todas as fontes\n')
}

testWithUtm().catch(console.error)
