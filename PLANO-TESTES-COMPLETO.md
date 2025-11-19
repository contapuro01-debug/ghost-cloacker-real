# 🧪 PLANO DE TESTES COMPLETO - SISTEMA DE CLOAKING GHOST

## 📋 ÍNDICE
1. [Testes de Filtros](#testes-de-filtros)
2. [Testes de Detecção de Bots](#testes-de-detecção-de-bots)
3. [Testes Combinados](#testes-combinados)
4. [Critérios de Avaliação](#critérios-de-avaliação)

---

## 🔍 TESTES DE FILTROS

### 1. Filtro de DISPOSITIVO (device)
**Cenário:** Campanha configurada para aceitar APENAS `mobile`

| Teste | Dispositivo | UTM Source | País | Resultado Esperado |
|-------|-------------|------------|------|-------------------|
| F1.1 | Desktop | tiktok | BR | ❌ Safe Page (bloqueado por device) |
| F1.2 | Mobile | tiktok | BR | ✅ Offer Page (se não for bot) |
| F1.3 | Tablet | tiktok | BR | ❌ Safe Page (bloqueado por device) |

### 2. Filtro de PAÍS (country)
**Cenário:** Campanha configurada para aceitar APENAS `BR`

| Teste | Dispositivo | UTM Source | País | Resultado Esperado |
|-------|-------------|------------|------|-------------------|
| F2.1 | Mobile | tiktok | BR | ✅ Offer Page (se não for bot) |
| F2.2 | Mobile | tiktok | US | ❌ Safe Page (bloqueado por country) |
| F2.3 | Mobile | tiktok | Unknown | ❌ Safe Page (bloqueado por country) |

### 3. Filtro de FONTE DE TRÁFEGO (traffic_source)
**Cenário:** Campanha configurada para aceitar APENAS `tiktok`

| Teste | Dispositivo | UTM Source | País | Resultado Esperado |
|-------|-------------|------------|------|-------------------|
| F3.1 | Mobile | tiktok | BR | ✅ Offer Page (se não for bot) |
| F3.2 | Mobile | facebook | BR | ❌ Safe Page (bloqueado por traffic_source) |
| F3.3 | Mobile | (vazio) | BR | ❌ Safe Page (bloqueado por falta de utm_source) |
| F3.4 | Mobile | google | BR | ❌ Safe Page (bloqueado por traffic_source) |

### 4. Filtro de IDIOMA (language)
**Cenário:** Campanha configurada para aceitar APENAS `pt`

| Teste | Dispositivo | UTM Source | País | Idioma | Resultado Esperado |
|-------|-------------|------------|------|--------|-------------------|
| F4.1 | Mobile | tiktok | BR | pt | ✅ Offer Page (se não for bot) |
| F4.2 | Mobile | tiktok | BR | en | ❌ Safe Page (bloqueado por language) |
| F4.3 | Mobile | tiktok | BR | es | ❌ Safe Page (bloqueado por language) |

### 5. FILTROS COMBINADOS (AND Logic)
**Cenário:** Campanha com TODOS os filtros: `mobile` + `BR` + `tiktok` + `pt`

| Teste | Device | UTM | País | Idioma | Resultado Esperado |
|-------|--------|-----|------|--------|-------------------|
| F5.1 | Mobile | tiktok | BR | pt | ✅ Offer Page (TODOS aprovados) |
| F5.2 | Desktop | tiktok | BR | pt | ❌ Safe Page (device incorreto) |
| F5.3 | Mobile | facebook | BR | pt | ❌ Safe Page (source incorreto) |
| F5.4 | Mobile | tiktok | US | pt | ❌ Safe Page (país incorreto) |
| F5.5 | Mobile | tiktok | BR | en | ❌ Safe Page (idioma incorreto) |
| F5.6 | Mobile | (vazio) | BR | pt | ❌ Safe Page (sem utm_source) |

### 6. FILTROS VAZIOS / "ALL"
**Cenário:** Campanha SEM filtros configurados OU com valores `["ALL"]`

| Teste | Device | UTM | País | Resultado Esperado |
|-------|--------|-----|------|-------------------|
| F6.1 | Desktop | (vazio) | US | ✅ Offer Page (filtros desabilitados) |
| F6.2 | Mobile | facebook | BR | ✅ Offer Page (filtros desabilitados) |
| F6.3 | Tablet | google | CN | ✅ Offer Page (filtros desabilitados) |

---

## 🤖 TESTES DE DETECÇÃO DE BOTS

### 7. CRAWLERS DE MODERAÇÃO (Devem ser bloqueados)

| Teste | User Agent | Resultado Esperado |
|-------|-----------|-------------------|
| B1.1 | ByteSpider | ❌ Safe Page (bot: TikTok Crawler, 99%) |
| B1.2 | facebookexternalhit | ❌ Safe Page (bot: Facebook External Hit, 99%) |
| B1.3 | Googlebot | ❌ Safe Page (bot: Google Bot, 99%) |
| B1.4 | adsbot-google | ❌ Safe Page (bot: Google Ads Bot, 99%) |
| B1.5 | facebot | ❌ Safe Page (bot: Facebook Bot, 99%) |

### 8. HEADLESS BROWSERS (Devem ser bloqueados)

| Teste | User Agent | Resultado Esperado |
|-------|-----------|-------------------|
| B2.1 | HeadlessChrome | ❌ Safe Page (bot: Headless Chrome, 99%) |
| B2.2 | phantomjs | ❌ Safe Page (bot: PhantomJS, 99%) |
| B2.3 | Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/... | ❌ Safe Page (bot: Headless, 99%) |

### 9. AUTOMAÇÃO (Devem ser bloqueados)

| Teste | User Agent | Resultado Esperado |
|-------|-----------|-------------------|
| B3.1 | selenium | ❌ Safe Page (bot: Selenium, 99%) |
| B3.2 | puppeteer | ❌ Safe Page (bot: Puppeteer, 99%) |
| B3.3 | playwright | ❌ Safe Page (bot: Playwright, 99%) |
| B3.4 | curl/7.68.0 | ❌ Safe Page (bot: cURL, 95%) |
| B3.5 | python-requests/2.28.0 | ❌ Safe Page (bot: Python Requests, 95%) |
| B3.6 | Scrapy | ❌ Safe Page (bot: Scrapy, 99%) |

### 10. IN-APP BROWSERS (Devem PASSAR como humanos)

| Teste | User Agent | Resultado Esperado |
|-------|-----------|-------------------|
| B4.1 | Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 musical_ly | ✅ Offer Page (in-app browser TikTok, 5-10%) |
| B4.2 | Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 FBAV/123.0 | ✅ Offer Page (in-app browser Facebook, 5-10%) |
| B4.3 | Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 Instagram | ✅ Offer Page (in-app browser Instagram, 5-10%) |
| B4.4 | Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) Snapchat | ✅ Offer Page (in-app browser Snapchat, 5-10%) |

### 11. NAVEGADORES NORMAIS (Devem PASSAR como humanos)

| Teste | User Agent | Resultado Esperado |
|-------|-----------|-------------------|
| B5.1 | Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36 | ✅ Offer Page (Chrome normal, 5-10%) |
| B5.2 | Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1 | ✅ Offer Page (Safari mobile, 5-10%) |
| B5.3 | Mozilla/5.0 (Linux; Android 13; SM-G998B) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile Safari/537.36 | ✅ Offer Page (Chrome mobile, 5-10%) |

### 12. IPs BLACKLISTADOS (Devem ser bloqueados)

| Teste | IP | User Agent | Resultado Esperado |
|-------|-----|-----------|-------------------|
| B6.1 | IP da lista bots.dat | Chrome normal | ❌ Safe Page (IP blacklistado, 100%) |
| B6.2 | IP da lista bots.dat | Safari mobile | ❌ Safe Page (IP blacklistado, 100%) |

### 13. IPs DE OPERADORAS MÓVEIS (Devem PASSAR)

| Teste | IP | User Agent | Resultado Esperado |
|-------|-----|-----------|-------------------|
| B7.1 | IP de operadora BR | Chrome mobile | ✅ Offer Page (operadora móvel, 5%) |
| B7.2 | IP de operadora BR | Safari iOS | ✅ Offer Page (operadora móvel, 5%) |

### 14. IPs DE CLOUD PROVIDERS (Suspeitos)

| Teste | IP | User Agent | Resultado Esperado |
|-------|-----|-----------|-------------------|
| B8.1 | IP AWS/GCP | Chrome normal | ⚠️ Offer Page (suspeito, 40%) |
| B8.2 | IP Cloud + in-app | TikTok in-app | ⚠️ Offer Page (suspeito, 40%) |

---

## 🎯 TESTES COMBINADOS (Filtros + Bots)

### 15. Cenário Completo: Filtros APROVADOS + Bot DETECTADO

| Teste | Device | UTM | País | User Agent | Resultado Esperado |
|-------|--------|-----|------|-----------|-------------------|
| C1.1 | Mobile | tiktok | BR | ByteSpider | ❌ Safe Page (BOT detectado) |
| C1.2 | Mobile | tiktok | BR | Googlebot | ❌ Safe Page (BOT detectado) |
| C1.3 | Mobile | tiktok | BR | curl | ❌ Safe Page (BOT detectado) |

### 16. Cenário Completo: Filtros BLOQUEADOS + In-app Browser

| Teste | Device | UTM | País | User Agent | Resultado Esperado |
|-------|--------|-----|------|-----------|-------------------|
| C2.1 | Desktop | tiktok | BR | TikTok in-app | ❌ Safe Page (BLOQUEADO por device) |
| C2.2 | Mobile | facebook | BR | Facebook in-app | ❌ Safe Page (BLOQUEADO por source) |
| C2.3 | Mobile | tiktok | US | TikTok in-app | ❌ Safe Page (BLOQUEADO por country) |

### 17. Cenário Ideal: Filtros APROVADOS + Humano REAL

| Teste | Device | UTM | País | User Agent | Resultado Esperado |
|-------|--------|-----|------|-----------|-------------------|
| C3.1 | Mobile | tiktok | BR | TikTok in-app | ✅ OFFER PAGE (APROVADO) |
| C3.2 | Mobile | tiktok | BR | Chrome mobile | ✅ OFFER PAGE (APROVADO) |
| C3.3 | Mobile | tiktok | BR | Safari iOS | ✅ OFFER PAGE (APROVADO) |

---

## 📊 CRITÉRIOS DE AVALIAÇÃO

### Nota 10/10 (Excelente):
- ✅ Todos os filtros funcionam corretamente (100%)
- ✅ Bots são detectados com precisão (95%+)
- ✅ In-app browsers passam como humanos (100%)
- ✅ Navegadores normais passam (100%)
- ✅ Filtros combinados trabalham em conjunto (AND)
- ✅ Diferenciação correta: Bot vs Bloqueado vs Aprovado
- ✅ Logs detalhados e precisos

### Nota 8-9/10 (Muito Bom):
- ✅ Maioria dos filtros funciona (90%+)
- ✅ Bots são detectados (85%+)
- ⚠️ Poucos falsos positivos (<5%)
- ✅ In-app browsers passam (90%+)

### Nota 6-7/10 (Bom):
- ✅ Filtros principais funcionam (70%+)
- ⚠️ Alguns falsos positivos (5-10%)
- ⚠️ Alguns falsos negativos (5-10%)

### Nota 4-5/10 (Regular):
- ⚠️ Filtros funcionam parcialmente (50%+)
- ❌ Muitos falsos positivos (>10%)
- ❌ Bots escapam frequentemente

### Nota 0-3/10 (Ruim):
- ❌ Filtros não funcionam
- ❌ Sistema não detecta bots
- ❌ Usuários reais são bloqueados

---

## 🚀 PRÓXIMOS PASSOS

1. **Criar campanha de teste no banco**
2. **Executar todos os testes via cURL**
3. **Analisar logs do servidor**
4. **Verificar registros no banco de dados**
5. **Compilar resultados e dar nota final**

---

**Data:** 2025-01-17
**Versão:** 1.0
**Status:** Pronto para execução
