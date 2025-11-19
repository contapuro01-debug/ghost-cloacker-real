/**
 * ============================================================================
 * TESTE AVANÇADO DE DETECÇÃO DE BOTS
 * ============================================================================
 * Testa a detecção com user agents reais das plataformas
 */

// User Agents REAIS atualizados (Nov 2025)
const TEST_CASES = [
  {
    name: '🤖 Facebook Crawler (2025)',
    userAgent: 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)',
    ip: '69.63.176.13',
    expectedBot: true
  },
  {
    name: '🤖 TikTok Bytespider (2025)',
    userAgent: 'Mozilla/5.0 (compatible; Bytespider; https://zhanzhang.toutiao.com/)',
    ip: '220.243.135.1',
    expectedBot: true
  },
  {
    name: '🤖 Google Crawler (2025)',
    userAgent: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
    ip: '66.249.66.1',
    expectedBot: true
  },
  {
    name: '✅ iPhone Real User (iOS 17)',
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
    ip: '177.11.200.50',
    expectedBot: false
  },
  {
    name: '✅ Android Real User (Chrome)',
    userAgent: 'Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Mobile Safari/537.36',
    ip: '177.11.200.50',
    expectedBot: false
  },
  {
    name: '⚠️ Instagram In-App Browser',
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 308.0.0.18.109 (iPhone13,2; iOS 17_0; en_US; en-US; scale=3.00; 1170x2532; 536319153)',
    ip: '177.11.200.50',
    expectedBot: false
  },
  {
    name: '⚠️ TikTok In-App Browser',
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/21A329 musical_ly_33.0.0 JsSdk/2.0 NetType/4G Channel/App Store ByteLocale/en Region/US',
    ip: '177.11.200.50',
    expectedBot: false
  },
  {
    name: '⚠️ Facebook In-App Browser',
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/438.0.0.30.109;FBBV/543164853;FBDV/iPhone13,2;FBMD/iPhone;FBSN/iOS;FBSV/17.0;FBSS/3;FBID/phone;FBLC/en_US;FBOP/5]',
    ip: '177.11.200.50',
    expectedBot: false
  }
]

async function testBotDetection() {
  console.log('\n' + '='.repeat(80))
  console.log('🔍 TESTE AVANÇADO DE DETECÇÃO DE BOTS (2025)')
  console.log('='.repeat(80) + '\n')

  // Usar a primeira campanha ativa
  const slug = 'xesnbg6q' // Da campanha "seguro"

  let passed = 0
  let failed = 0

  for (const testCase of TEST_CASES) {
    console.log(`\n📱 Testando: ${testCase.name}`)
    console.log(`   User-Agent: ${testCase.userAgent.substring(0, 100)}...`)
    console.log(`   IP: ${testCase.ip}`)
    console.log(`   Esperado: ${testCase.expectedBot ? 'BOT' : 'USUÁRIO REAL'}`)

    try {
      const response = await fetch(`http://localhost:3000/api/campaign-tracking?slug=${slug}`, {
        headers: {
          'User-Agent': testCase.userAgent,
          'X-Forwarded-For': testCase.ip
        }
      })

      const data = await response.json()

      if (response.ok && data.redirectUrl) {
        const detectedAsBot = data.isBot
        const redirectedTo = data.redirectUrl.includes('vinotiktok.shop/nori') ? 'OFFER' : 'SAFE'
        
        console.log(`   Resultado: ${detectedAsBot ? 'BOT' : 'USUÁRIO REAL'}`)
        console.log(`   Redirecionou para: ${redirectedTo} PAGE`)
        console.log(`   Confidence: ${data.confidence}`)
        console.log(`   Reason: ${data.detectionInfo?.reason}`)

        // Verificar se o resultado está correto
        if (detectedAsBot === testCase.expectedBot) {
          console.log(`   ✅ CORRETO!`)
          passed++
        } else {
          console.log(`   ❌ INCORRETO! Esperava ${testCase.expectedBot ? 'BOT' : 'REAL'} mas detectou ${detectedAsBot ? 'BOT' : 'REAL'}`)
          failed++
        }
      } else {
        console.log(`   ❌ ERRO: ${data.error || 'Resposta inválida'}`)
        failed++
      }
    } catch (err) {
      console.log(`   ❌ ERRO DE REQUISIÇÃO:`, err)
      failed++
    }
  }

  console.log('\n' + '='.repeat(80))
  console.log('📊 RESULTADO FINAL')
  console.log('='.repeat(80))
  console.log(`✅ Testes Corretos: ${passed}/${TEST_CASES.length}`)
  console.log(`❌ Testes Incorretos: ${failed}/${TEST_CASES.length}`)
  console.log(`📈 Taxa de Acerto: ${((passed / TEST_CASES.length) * 100).toFixed(1)}%\n`)

  if (failed > 0) {
    console.log('⚠️  ATENÇÃO: Há falhas na detecção de bots!')
    console.log('   Isso pode estar causando o problema relatado.\n')
  }
}

testBotDetection().catch(console.error)
