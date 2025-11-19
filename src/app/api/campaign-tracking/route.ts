import { NextRequest, NextResponse } from "next/server"
import { createServiceRoleClient } from "@/lib/supabase/server"
import { botDetector } from "@/lib/detection/bot-detection"

/**
 * ===================================================================
 * API DE TRACKING & REDIRECIONAMENTO DE CAMPANHAS
 * ===================================================================
 * ✅ RESTAURADO: Validação completa de filtros de campanha
 * ===================================================================
 */

// ============================================================================
// PARSER DE USER-AGENT
// ============================================================================
interface DeviceInfo {
  deviceType: string
  browser: string
  os: string
}

function parseUserAgent(userAgent: string): DeviceInfo {
  const ua = userAgent.toLowerCase()
  
  let deviceType = "desktop"
  if (/(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(userAgent)) {
    deviceType = "tablet"
  } else if (/Mobile|Android|iP(hone|od)|IEMobile|BlackBerry|Kindle|Silk-Accelerated|(hpw|web)OS|Opera M(obi|ini)/.test(userAgent)) {
    deviceType = "mobile"
  }
  
  let browser = "Unknown"
  if (ua.includes("edg/")) browser = "Edge"
  else if (ua.includes("opr/")) browser = "Opera"
  else if (ua.includes("chrome/")) browser = "Chrome"
  else if (ua.includes("safari/") && !ua.includes("chrome")) browser = "Safari"
  else if (ua.includes("firefox/")) browser = "Firefox"
  
  let os = "Unknown"
  if (ua.includes("windows")) os = "Windows"
  else if (ua.includes("mac os x")) os = "macOS"
  else if (ua.includes("android")) os = "Android"
  else if (ua.includes("iphone") || ua.includes("ipad")) os = "iOS"
  else if (ua.includes("linux")) os = "Linux"
  
  return { deviceType, browser, os }
}

// ============================================================================
// GEOLOCALIZAÇÃO POR IP
// ============================================================================
interface GeoLocation {
  city: string
  country: string
  countryCode: string
  language: string
}

async function getGeoLocation(ip: string): Promise<GeoLocation> {
  if (!ip || ip === "Unknown" || ip.includes("127.0.0.1") || ip.includes("::1")) {
    return { city: "Unknown", country: "Unknown", countryCode: "Unknown", language: "Unknown" }
  }

  try {
    const response = await fetch(`https://ipapi.co/${ip}/json/`, {
      headers: { "User-Agent": "Ghost-Cloaking/1.0" },
      signal: AbortSignal.timeout(2000)
    })

    if (!response.ok) {
      return { city: "Unknown", country: "Unknown", countryCode: "Unknown", language: "Unknown" }
    }

    const data = await response.json()
    
    if (data.error) {
      return { city: "Unknown", country: "Unknown", countryCode: "Unknown", language: "Unknown" }
    }

    return {
      city: data.city || "Unknown",
      country: data.country_name || "Unknown",
      countryCode: data.country_code || "Unknown",
      language: data.languages?.split(',')[0] || "Unknown"
    }
  } catch (error) {
    return { city: "Unknown", country: "Unknown", countryCode: "Unknown", language: "Unknown" }
  }
}

// ============================================================================
// 🔥 VALIDAÇÃO DE FILTROS DA CAMPANHA - TRABALHAM EM CONJUNTO (AND)
// ============================================================================
interface FilterValidation {
  allowed: boolean
  reason: string
  blockedBy?: string
}

function validateCampaignFilters(
  campaign: any,
  deviceType: string,
  countryCode: string,
  language: string,
  utmSource: string
): FilterValidation {
  // 🔍 LOG DETALHADO: Mostrar configuração da campanha
  console.log(`[Filters] 📋 Configuração da Campanha:`, {
    devices: campaign.devices || [],
    countries: campaign.countries || [],
    languages: campaign.languages || [],
    traffic_sources: campaign.traffic_sources || []
  })

  console.log(`[Filters] 🔍 Dados Detectados:`, {
    deviceType,
    countryCode,
    language,
    utmSource: utmSource || "(vazio)"
  })

  // ✅ REGRA: Se array vazio OU contém "ALL" = Permite tudo (não valida)
  // ✅ REGRA: Se array tem valores específicos = Só permite esses valores
  const hasDeviceFilter = campaign.devices?.length > 0 && !campaign.devices.includes("ALL")
  const hasCountryFilter = campaign.countries?.length > 0 && !campaign.countries.includes("ALL")
  const hasLanguageFilter = campaign.languages?.length > 0 && !campaign.languages.includes("ALL")
  const hasTrafficSourceFilter = campaign.traffic_sources?.length > 0 && !campaign.traffic_sources.includes("ALL")

  console.log(`[Filters] 🎯 Filtros Ativos:`, {
    device: hasDeviceFilter,
    country: hasCountryFilter,
    language: hasLanguageFilter,
    traffic_source: hasTrafficSourceFilter
  })

  // ============================================================================
  // 1. VALIDAR DISPOSITIVO (mobile, desktop, tablet)
  // ============================================================================
  if (hasDeviceFilter) {
    console.log(`[Filters] 🔎 Validando DISPOSITIVO: "${deviceType}" vs ${JSON.stringify(campaign.devices)}`)
    
    const deviceMatch = campaign.devices.some((d: string) => 
      d.toLowerCase() === deviceType.toLowerCase()
    )
    
    if (!deviceMatch) {
      console.log(`[Filters] ❌ BLOQUEADO POR DISPOSITIVO!`)
      return {
        allowed: false,
        reason: `FILTRO BLOQUEOU: Dispositivo "${deviceType}" não permitido. Permitidos: ${campaign.devices.join(", ")}`,
        blockedBy: "device"
      }
    }
    console.log(`[Filters] ✅ Dispositivo aprovado`)
  } else {
    console.log(`[Filters] ⚪ Sem filtro de dispositivo - permitindo todos`)
  }

  // ============================================================================
  // 2. VALIDAR PAÍS (BR, US, etc)
  // ============================================================================
  if (hasCountryFilter) {
    console.log(`[Filters] 🔎 Validando PAÍS: "${countryCode}" vs ${JSON.stringify(campaign.countries)}`)
    
    const countryMatch = campaign.countries.some((c: string) => 
      c.toUpperCase() === countryCode.toUpperCase()
    )
    
    if (!countryMatch) {
      console.log(`[Filters] ❌ BLOQUEADO POR PAÍS!`)
      return {
        allowed: false,
        reason: `FILTRO BLOQUEOU: País "${countryCode}" não permitido. Permitidos: ${campaign.countries.join(", ")}`,
        blockedBy: "country"
      }
    }
    console.log(`[Filters] ✅ País aprovado`)
  } else {
    console.log(`[Filters] ⚪ Sem filtro de país - permitindo todos`)
  }

  // ============================================================================
  // 3. VALIDAR IDIOMA (pt, en, es, etc)
  // ============================================================================
  if (hasLanguageFilter) {
    console.log(`[Filters] 🔎 Validando IDIOMA: "${language}" vs ${JSON.stringify(campaign.languages)}`)
    
    const languageMatch = campaign.languages.some((l: string) => 
      l.toLowerCase() === language.toLowerCase()
    )
    
    if (!languageMatch) {
      console.log(`[Filters] ❌ BLOQUEADO POR IDIOMA!`)
      return {
        allowed: false,
        reason: `FILTRO BLOQUEOU: Idioma "${language}" não permitido. Permitidos: ${campaign.languages.join(", ")}`,
        blockedBy: "language"
      }
    }
    console.log(`[Filters] ✅ Idioma aprovado`)
  } else {
    console.log(`[Filters] ⚪ Sem filtro de idioma - permitindo todos`)
  }

  // ============================================================================
  // 4. VALIDAR FONTE DE TRÁFEGO (utm_source: tiktok, facebook, etc)
  // ============================================================================
  if (hasTrafficSourceFilter) {
    console.log(`[Filters] 🔎 Validando FONTE DE TRÁFEGO: "${utmSource || '(vazio)'}" vs ${JSON.stringify(campaign.traffic_sources)}`)
    
    // Se filtro existe mas utm_source está vazio = BLOQUEAR
    if (!utmSource || utmSource.trim() === "") {
      console.log(`[Filters] ❌ BLOQUEADO POR FALTA DE UTM_SOURCE!`)
      return {
        allowed: false,
        reason: `FILTRO BLOQUEOU: Fonte de tráfego ausente (sem utm_source). Fontes permitidas: ${campaign.traffic_sources.join(", ")}`,
        blockedBy: "traffic_source"
      }
    }
    
    const trafficSourceMatch = campaign.traffic_sources.some((ts: string) => 
      ts.toLowerCase() === utmSource.toLowerCase()
    )
    
    if (!trafficSourceMatch) {
      console.log(`[Filters] ❌ BLOQUEADO POR FONTE DE TRÁFEGO INCORRETA!`)
      return {
        allowed: false,
        reason: `FILTRO BLOQUEOU: Fonte de tráfego "${utmSource}" não permitida. Permitidas: ${campaign.traffic_sources.join(", ")}`,
        blockedBy: "traffic_source"
      }
    }
    console.log(`[Filters] ✅ Fonte de tráfego aprovada`)
  } else {
    console.log(`[Filters] ⚪ Sem filtro de fonte de tráfego - permitindo todos`)
  }

  // ============================================================================
  // ✅ TODOS OS FILTROS PASSARAM!
  // ============================================================================
  console.log(`[Filters] 🎉 TODOS OS FILTROS APROVADOS!`)
  return {
    allowed: true,
    reason: "Todos os filtros aprovados - usuário passou em todas as validações"
  }
}

// ============================================================================
// HANDLER PRINCIPAL
// ============================================================================
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const slug = searchParams.get("slug")
    const campaignId = searchParams.get("campaignId")

    if (!slug && !campaignId) {
      console.error("[Campaign-Tracking] ❌ Slug ou campaignId ausente")
      return NextResponse.json({ error: "Missing slug or campaignId" }, { status: 400 })
    }

    console.log(`[Campaign-Tracking] 📥 Request: ${slug || campaignId}`)

    // Buscar campanha no banco
    const supabase = createServiceRoleClient()
    
    let query = supabase
      .from("campaigns")
      .select("*")
      .eq("is_active", true)
      .single()

    if (slug) {
      query = query.eq("slug", slug)
    } else {
      query = query.eq("id", campaignId)
    }

    const { data: campaign, error: campaignError } = await query

    if (campaignError || !campaign) {
      console.error("[Campaign-Tracking] ❌ Campanha não encontrada:", campaignError)
      return NextResponse.json({ error: "Campaign not found" }, { status: 404 })
    }

    console.log(`[Campaign-Tracking] ✅ Campanha encontrada: ${campaign.name}`)

    // Extrair informações da requisição
    const userAgent = request.headers.get("user-agent") || "Unknown"
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
               request.headers.get("x-real-ip") || "Unknown"
    const referer = request.headers.get("referer") || ""
    
    // Parsear device, browser, OS
    const { deviceType, browser, os } = parseUserAgent(userAgent)
    
    // Obter geolocalização
    const geoLocation = await getGeoLocation(ip)
    
    // Extrair UTM params
    const originUrl = new URL(request.url)
    const utmParams: any = {}
    originUrl.searchParams.forEach((value, key) => {
      if (key.startsWith("utm_") || ["fbclid", "gclid", "ttclid"].includes(key)) {
        utmParams[key] = value
      }
    })
    
    const utmSource = utmParams.utm_source || ""

    // ============================================================================
    // 🔥 CORREÇÃO CRÍTICA: DETECTAR BOT PRIMEIRO (ANTES DOS FILTROS)
    // ============================================================================
    console.log(`[Campaign-Tracking] 🤖 Iniciando detecção de BOT...`)
    
    const detection = botDetector.detect(userAgent, ip)
    
    console.log(`[Bot Detection - Keitaro] Score: ${detection.confidence}/100 | Bot: ${detection.isBot}`)
    console.log(`[Bot Detection - Keitaro] Reason: ${detection.reason}`)
    if (detection.ipInfo) {
      console.log(`[Bot Detection - Keitaro] IP Info:`, {
        blacklisted: detection.ipInfo.isBlacklisted,
        mobileCarrier: detection.ipInfo.isMobileCarrier,
        cloudProvider: detection.ipInfo.isCloudProvider,
        carrier: detection.ipInfo.carrierName
      })
    }

    // Se for BOT, redirecionar para safe page IMEDIATAMENTE (ignora filtros)
    if (detection.isBot) {
      console.log(`[Campaign-Tracking] 🚫 BOT DETECTADO! Redirecionando para safe page...`)
      
      // Registrar click como BOT
      const clickData: any = {
        campaign_id: campaign.id,
        is_bot: true, // ✅ É BOT REAL
        blocked_by_filter: null, // ✅ Não foi bloqueado por filtro
        confidence_score: detection.confidence,
        detection_reason: detection.reason,
        fingerprint_hash: `bot_${Date.now()}_${Math.random().toString(36).substring(7)}`,
        user_agent: userAgent,
        ip_address: ip,
        referrer: referer,
        device_type: deviceType,
        browser: browser,
        os: os,
        city: geoLocation.city,
        country: geoLocation.country,
        ...utmParams
      }

      await supabase.from("clicks").insert(clickData)
      
      // Atualizar stats como BOT
      await supabase.rpc("increment_campaign_stats", {
        p_campaign_id: campaign.id,
        p_is_bot: true // ✅ Contar como BOT
      })

      console.log(`[Campaign-Tracking] 🔀 Redirecionando BOT para SAFE PAGE`)
      
      return NextResponse.json({
        success: true,
        redirectUrl: campaign.safe_page_url,
        isBot: true,
        confidence: detection.confidence,
        detectionInfo: {
          reason: detection.reason,
          ipInfo: detection.ipInfo
        }
      })
    }

    // ============================================================================
    // 🔥 AGORA SIM: VALIDAR FILTROS (apenas se NÃO for bot)
    // ============================================================================
    console.log(`[Campaign-Tracking] ✅ Não é bot - validando filtros da campanha...`)
    
    const filterValidation = validateCampaignFilters(
      campaign,
      deviceType,
      geoLocation.countryCode,
      geoLocation.language,
      utmSource
    )

    console.log(`[Campaign-Tracking] 🎯 Validação de Filtros:`, {
      allowed: filterValidation.allowed,
      reason: filterValidation.reason,
      blockedBy: filterValidation.blockedBy || "none"
    })

    // Se bloqueado por filtro, redirecionar para safe page
    if (!filterValidation.allowed) {
      console.log(`[Campaign-Tracking] 🚫 BLOQUEADO POR FILTRO: ${filterValidation.blockedBy}`)
      
      // ✅ Registrar como USUÁRIO BLOQUEADO (não como bot)
      const clickData: any = {
        campaign_id: campaign.id,
        is_bot: false, // ✅ NÃO é bot - é usuário real bloqueado por filtro
        blocked_by_filter: filterValidation.blockedBy, // ✅ NOVO CAMPO
        confidence_score: 0,
        detection_reason: filterValidation.reason,
        fingerprint_hash: `filter_${Date.now()}_${Math.random().toString(36).substring(7)}`,
        user_agent: userAgent,
        ip_address: ip,
        referrer: referer,
        device_type: deviceType,
        browser: browser,
        os: os,
        city: geoLocation.city,
        country: geoLocation.country,
        ...utmParams
      }

      await supabase.from("clicks").insert(clickData)
      
      // ✅ Atualizar stats como REAL (mas bloqueado)
      await supabase.rpc("increment_campaign_stats", {
        p_campaign_id: campaign.id,
        p_is_bot: false // ✅ Contar como usuário real (mas bloqueado)
      })

      console.log(`[Campaign-Tracking] 🔀 Redirecionando para SAFE PAGE (bloqueado por filtro)`)
      
      return NextResponse.json({
        success: true,
        redirectUrl: campaign.safe_page_url,
        isBot: false, // ✅ NÃO é bot
        blockedByFilter: filterValidation.blockedBy, // ✅ Mas foi bloqueado por filtro
        confidence: 0,
        detectionInfo: {
          reason: filterValidation.reason,
          blockedBy: filterValidation.blockedBy
        }
      })
    }

    // ============================================================================
    // ✅ USUÁRIO REAL APROVADO - Redirecionar para OFFER PAGE
    // ============================================================================
    console.log(`[Campaign-Tracking] 🎉 USUÁRIO REAL APROVADO! Redirecionando para offer page...`)
    
    // Registrar click como USUÁRIO REAL APROVADO
    const clickData: any = {
      campaign_id: campaign.id,
      is_bot: false,
      blocked_by_filter: null,
      confidence_score: detection.confidence,
      detection_reason: detection.reason,
      fingerprint_hash: `real_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      user_agent: userAgent,
      ip_address: ip,
      referrer: referer,
      device_type: deviceType,
      browser: browser,
      os: os,
      city: geoLocation.city,
      country: geoLocation.country,
      ...utmParams
    }

    console.log(`[Campaign-Tracking] 💾 Registrando click | Bot: false | Approved: true`)

    const { error: clickError } = await supabase
      .from("clicks")
      .insert(clickData)

    if (clickError) {
      console.error("[Campaign-Tracking] ⚠️ Erro ao registrar click:", clickError)
    } else {
      console.log("[Campaign-Tracking] ✅ Click registrado")
    }

    // Atualizar stats da campanha
    const { error: statsError } = await supabase.rpc("increment_campaign_stats", {
      p_campaign_id: campaign.id,
      p_is_bot: false
    })
    
    if (statsError) {
      console.error("[Campaign-Tracking] ⚠️ Erro ao atualizar stats:", statsError)
    }

    console.log(`[Campaign-Tracking] 🔀 Redirecionando para OFFER PAGE | URL: ${campaign.offer_page_url}`)

    return NextResponse.json({
      success: true,
      redirectUrl: campaign.offer_page_url,
      isBot: false,
      confidence: detection.confidence,
      detectionInfo: {
        reason: detection.reason,
        ipInfo: detection.ipInfo
      }
    })

  } catch (error) {
    console.error("[Campaign-Tracking] 💥 Erro geral:", error)
    return NextResponse.json({
      error: "Internal server error",
      details: String(error)
    }, { status: 500 })
  }
}