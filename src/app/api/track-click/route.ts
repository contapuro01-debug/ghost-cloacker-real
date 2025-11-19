import { type NextRequest, NextResponse } from "next/server"
import { createServiceRoleClient } from "@/lib/supabase/server"

// ============================================================================
// CACHE DE DEDUPLICAÇÃO - Evita tracking duplicado
// ============================================================================
interface CachedClick {
  timestamp: number
  campaignId: string
  fingerprint: string
}

const clickCache = new Map<string, CachedClick>()
const DEDUP_WINDOW = 5000 // 5 segundos - janela de deduplicação

function generateClickKey(campaignId: string, fingerprint: string, ip: string, userAgent: string): string {
  // Gera chave única baseada em campanha + fingerprint + IP + UA
  return `${campaignId}:${fingerprint}:${ip}:${userAgent.substring(0, 50)}`
}

function isDuplicateClick(campaignId: string, fingerprint: string, ip: string, userAgent: string): boolean {
  const key = generateClickKey(campaignId, fingerprint, ip, userAgent)
  const cached = clickCache.get(key)
  
  if (!cached) {
    console.log(`[Dedup] ✅ NOVO CLICK - Não está no cache`)
    return false
  }
  
  const age = Date.now() - cached.timestamp
  
  if (age > DEDUP_WINDOW) {
    console.log(`[Dedup] ⏰ CLICK EXPIRADO - ${Math.round(age / 1000)}s atrás (permitido)`)
    clickCache.delete(key)
    return false
  }
  
  console.log(`[Dedup] 🚫 CLICK DUPLICADO - ${Math.round(age)}ms atrás (BLOQUEADO)`)
  return true
}

function cacheClick(campaignId: string, fingerprint: string, ip: string, userAgent: string): void {
  const key = generateClickKey(campaignId, fingerprint, ip, userAgent)
  clickCache.set(key, {
    timestamp: Date.now(),
    campaignId,
    fingerprint
  })
  console.log(`[Dedup] 💾 Click cacheado - TTL: ${DEDUP_WINDOW / 1000}s`)
}

// Limpeza automática de cache expirado (roda a cada 1 minuto)
setInterval(() => {
  const now = Date.now()
  let cleaned = 0
  
  for (const [key, cached] of clickCache.entries()) {
    if (now - cached.timestamp > DEDUP_WINDOW) {
      clickCache.delete(key)
      cleaned++
    }
  }
  
  if (cleaned > 0) {
    console.log(`[Dedup] 🧹 CLEANUP - ${cleaned} clicks expirados removidos`)
  }
}, 60 * 1000)

// ============================================================================
// PARSER DE USER-AGENT - Extrai Device, Browser, OS
// ============================================================================
interface UserAgentInfo {
  deviceType: string
  browser: string
  os: string
}

function parseUserAgent(userAgent: string): UserAgentInfo {
  const ua = userAgent.toLowerCase()
  
  // Detectar Device Type
  let deviceType = "Desktop"
  if (/(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(userAgent)) {
    deviceType = "Tablet"
  } else if (/Mobile|Android|iP(hone|od)|IEMobile|BlackBerry|Kindle|Silk-Accelerated|(hpw|web)OS|Opera M(obi|ini)/.test(userAgent)) {
    deviceType = "Mobile"
  }
  
  // Detectar Browser
  let browser = "Unknown"
  if (ua.includes("edg/") || ua.includes("edge/")) {
    browser = "Edge"
  } else if (ua.includes("opr/") || ua.includes("opera")) {
    browser = "Opera"
  } else if (ua.includes("chrome/") && !ua.includes("edg") && !ua.includes("opr")) {
    browser = "Chrome"
  } else if (ua.includes("safari/") && !ua.includes("chrome")) {
    browser = "Safari"
  } else if (ua.includes("firefox/")) {
    browser = "Firefox"
  } else if (ua.includes("msie") || ua.includes("trident/")) {
    browser = "Internet Explorer"
  } else if (ua.includes("samsung")) {
    browser = "Samsung Internet"
  }
  
  // Detectar OS
  let os = "Unknown"
  if (ua.includes("windows nt 10")) {
    os = "Windows 10/11"
  } else if (ua.includes("windows nt 6.3")) {
    os = "Windows 8.1"
  } else if (ua.includes("windows nt 6.2")) {
    os = "Windows 8"
  } else if (ua.includes("windows nt 6.1")) {
    os = "Windows 7"
  } else if (ua.includes("windows")) {
    os = "Windows"
  } else if (ua.includes("mac os x")) {
    const match = userAgent.match(/Mac OS X ([\d_]+)/)
    if (match) {
      const version = match[1].replace(/_/g, ".")
      os = `macOS ${version}`
    } else {
      os = "macOS"
    }
  } else if (ua.includes("android")) {
    const match = userAgent.match(/Android ([\d.]+)/)
    if (match) {
      os = `Android ${match[1]}`
    } else {
      os = "Android"
    }
  } else if (ua.includes("iphone") || ua.includes("ipad")) {
    const match = userAgent.match(/OS ([\d_]+)/)
    if (match) {
      const version = match[1].replace(/_/g, ".")
      os = `iOS ${version}`
    } else {
      os = "iOS"
    }
  } else if (ua.includes("linux")) {
    os = "Linux"
  } else if (ua.includes("cros")) {
    os = "Chrome OS"
  }
  
  return { deviceType, browser, os }
}

// ============================================================================
// GEOLOCALIZAÇÃO POR IP - Usando API ipapi.co (gratuita)
// ============================================================================
interface GeoLocation {
  city: string
  country: string
}

async function getGeoLocationFromIP(ip: string): Promise<GeoLocation> {
  // Se IP for localhost ou inválido, retornar Unknown
  if (!ip || ip === "Unknown" || ip.includes("127.0.0.1") || ip.includes("::1") || ip.includes("localhost")) {
    return { city: "Unknown", country: "Unknown" }
  }

  try {
    // Usar API gratuita ipapi.co (até 1000 requests/dia)
    const response = await fetch(`https://ipapi.co/${ip}/json/`, {
      headers: {
        "User-Agent": "Ghost-Cloaking/1.0"
      },
      signal: AbortSignal.timeout(2000) // Timeout de 2s
    })

    if (!response.ok) {
      console.warn(`[GeoIP] ⚠️ Resposta não-OK: ${response.status}`)
      return { city: "Unknown", country: "Unknown" }
    }

    const data = await response.json()
    
    // Verificar se há erro na API
    if (data.error) {
      console.warn(`[GeoIP] ⚠️ Erro da API: ${data.reason}`)
      return { city: "Unknown", country: "Unknown" }
    }

    const city = data.city || "Unknown"
    const country = data.country_name || "Unknown"

    console.log(`[GeoIP] ✅ IP ${ip} → ${city}, ${country}`)
    
    return { city, country }
  } catch (error) {
    console.error(`[GeoIP] ❌ Erro ao buscar geolocalização:`, error)
    return { city: "Unknown", country: "Unknown" }
  }
}

// Suportar GET para image beacon fallback
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const campaignId = searchParams.get("campaign")
    const fingerprint = searchParams.get("fingerprint")
    
    if (!campaignId) {
      return NextResponse.json({ error: "Missing campaign ID" }, { status: 400 })
    }

    const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || 
               request.headers.get("x-real-ip") || 
               "Unknown"
    const userAgent = request.headers.get("user-agent") || "Unknown"
    const fingerprintHash = fingerprint || `img_${Date.now()}_${Math.random().toString(36).substring(7)}`

    // VERIFICAR DEDUPLICAÇÃO
    if (isDuplicateClick(campaignId, fingerprintHash, ip, userAgent)) {
      console.log("[Track-Click GET] 🚫 Click duplicado detectado - IGNORANDO")
      // Retornar pixel mesmo assim (sucesso silencioso)
      const pixel = Buffer.from(
        "R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",
        "base64"
      )
      return new Response(pixel, {
        headers: {
          "Content-Type": "image/gif",
          "Cache-Control": "no-store, no-cache, must-revalidate",
          "Access-Control-Allow-Origin": "*",
        },
      })
    }

    console.log("[Track-Click GET] 📥 Image beacon para campanha:", campaignId)

    const supabase = createServiceRoleClient()
    
    // Parsear User Agent para extrair device, browser, OS
    const { deviceType, browser, os } = parseUserAgent(userAgent)

    // NOVO: Buscar geolocalização por IP
    const geoLocation = await getGeoLocationFromIP(ip)

    // Inserir click com TODOS os parâmetros
    const clickData: any = {
      campaign_id: campaignId,
      is_bot: searchParams.get("bot") === "1",
      confidence_score: 50,
      detection_reason: "Image beacon fallback",
      fingerprint_hash: fingerprintHash,
      user_agent: userAgent,
      ip_address: ip,
      device_type: deviceType,
      browser: browser,
      os: os,
      city: geoLocation.city,
      country: geoLocation.country,
    }

    // Adicionar UTM params
    if (searchParams.get("utm_source")) clickData.utm_source = searchParams.get("utm_source")
    if (searchParams.get("utm_medium")) clickData.utm_medium = searchParams.get("utm_medium")
    if (searchParams.get("utm_campaign")) clickData.utm_campaign = searchParams.get("utm_campaign")
    if (searchParams.get("utm_content")) clickData.utm_content = searchParams.get("utm_content")
    if (searchParams.get("utm_term")) clickData.utm_term = searchParams.get("utm_term")
    if (searchParams.get("fbclid")) clickData.fbclid = searchParams.get("fbclid")
    if (searchParams.get("gclid")) clickData.gclid = searchParams.get("gclid")
    if (searchParams.get("ttclid")) clickData.ttclid = searchParams.get("ttclid")

    console.log("[Track-Click GET] 💾 Salvando click via GET:", {
      device: deviceType,
      browser: browser,
      os: os,
      city: geoLocation.city,
      country: geoLocation.country,
      utm_source: clickData.utm_source,
    })

    const { data: click, error: clickError } = await supabase
      .from("clicks")
      .insert(clickData)
      .select()
      .single()

    if (clickError) {
      console.error("[Track-Click GET] ❌ Erro ao inserir:", clickError)
    } else {
      console.log("[Track-Click GET] ✅ Click registrado:", click.id)
      
      // CACHEAR O CLICK PARA EVITAR DUPLICATAS
      cacheClick(campaignId, fingerprintHash, ip, userAgent)
      
      // Atualizar stats
      await supabase.rpc("increment_campaign_stats", {
        p_campaign_id: campaignId,
        p_is_bot: searchParams.get("bot") === "1",
      })
    }

    // Retornar imagem 1x1 transparente
    const pixel = Buffer.from(
      "R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",
      "base64"
    )
    
    return new Response(pixel, {
      headers: {
        "Content-Type": "image/gif",
        "Cache-Control": "no-store, no-cache, must-revalidate",
        "Access-Control-Allow-Origin": "*",
      },
    })
  } catch (error) {
    console.error("[Track-Click GET] 💥 Erro:", error)
    const pixel = Buffer.from(
      "R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",
      "base64"
    )
    return new Response(pixel, {
      headers: { 
        "Content-Type": "image/gif",
        "Access-Control-Allow-Origin": "*",
      },
    })
  }
}

export async function POST(request: NextRequest) {
  try {
    console.log("[Track-Click POST] 📥 Recebendo tracking...")

    // Ler body
    let body: any
    try {
      const text = await request.text()
      body = JSON.parse(text)
    } catch (parseError) {
      console.error("[Track-Click POST] ❌ Erro ao parsear body:", parseError)
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
    }

    const { 
      campaignId, 
      isBot, 
      confidence, 
      reason, 
      checks, 
      fingerprint, 
      geoLocation, 
      browserInfo, 
      utmParams, 
      redirectTime,
      userAgent,
      timestamp 
    } = body

    if (!campaignId) {
      console.error("[Track-Click POST] ❌ CampaignId ausente")
      return NextResponse.json({ error: "Missing campaignId" }, { status: 400 })
    }

    // Get IP from request
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || 
               request.headers.get("x-real-ip") || 
               "Unknown"

    // Gerar fingerprint se não existir
    const fingerprintHash = fingerprint?.hash || `post_${Date.now()}_${Math.random().toString(36).substring(7)}`
    
    // Parsear User Agent do servidor
    const serverUA = userAgent || fingerprint?.userAgent || request.headers.get("user-agent") || "Unknown"

    // VERIFICAR DEDUPLICAÇÃO
    if (isDuplicateClick(campaignId, fingerprintHash, ip, serverUA)) {
      console.log("[Track-Click POST] 🚫 Click duplicado detectado - IGNORANDO")
      return NextResponse.json({
        success: true,
        message: "Duplicate click ignored",
        duplicate: true
      }, {
        headers: {
          "Access-Control-Allow-Origin": "*",
        }
      })
    }

    const supabase = createServiceRoleClient()
    const { deviceType, browser, os } = parseUserAgent(serverUA)

    // NOVO: Buscar geolocalização por IP
    const geoFromIP = await getGeoLocationFromIP(ip)

    // Insert click record com geolocalização real
    const clickData: any = {
      campaign_id: campaignId,
      is_bot: isBot ?? false,
      confidence_score: confidence ?? 50,
      detection_reason: reason ?? "Basic tracking",
      fingerprint_hash: fingerprintHash,
      user_agent: serverUA,
      ip_address: ip,
      country: geoFromIP.country,
      city: geoFromIP.city,
      device_type: browserInfo?.deviceType || deviceType,
      browser: browserInfo?.browser || browser,
      os: browserInfo?.os || os,
    }

    // Adicionar UTM params
    if (utmParams) {
      if (utmParams.utm_source) clickData.utm_source = utmParams.utm_source
      if (utmParams.utm_medium) clickData.utm_medium = utmParams.utm_medium
      if (utmParams.utm_campaign) clickData.utm_campaign = utmParams.utm_campaign
      if (utmParams.utm_content) clickData.utm_content = utmParams.utm_content
      if (utmParams.utm_term) clickData.utm_term = utmParams.utm_term
      if (utmParams.referrer) clickData.referrer = utmParams.referrer
      if (utmParams.fbclid) clickData.fbclid = utmParams.fbclid
      if (utmParams.gclid) clickData.gclid = utmParams.gclid
      if (utmParams.ttclid) clickData.ttclid = utmParams.ttclid
    }

    console.log("[Track-Click POST] 💾 Salvando click:", {
      device: clickData.device_type,
      browser: clickData.browser,
      os: clickData.os,
      city: clickData.city,
      country: clickData.country,
      utm_source: clickData.utm_source,
    })

    const { data: click, error: clickError } = await supabase
      .from("clicks")
      .insert(clickData)
      .select()
      .single()

    if (clickError) {
      console.error("[Track-Click POST] ❌ Erro ao inserir click:", clickError)
      return NextResponse.json({ 
        error: "Failed to track click", 
        details: clickError.message 
      }, { 
        status: 500,
        headers: {
          "Access-Control-Allow-Origin": "*",
        }
      })
    }

    console.log("[Track-Click POST] ✅ Click registrado com ID:", click.id)
    
    // CACHEAR O CLICK PARA EVITAR DUPLICATAS
    cacheClick(campaignId, fingerprintHash, ip, serverUA)

    // Insert detailed bot detection data (se disponível)
    if (click && checks && fingerprint) {
      const { error: detectionError } = await supabase.from("bot_detections").insert({
        click_id: click.id,
        user_agent_check: checks.userAgent,
        referrer_check: checks.referrer,
        headless_check: checks.headless,
        webdriver_check: checks.webdriver,
        canvas_check: checks.canvas,
        webgl_check: checks.webgl,
        plugins_check: checks.plugins,
        storage_check: {
          localStorage: checks.localStorage,
          indexedDB: checks.indexedDB,
        },
        fonts_check: checks.fonts,
        screen_resolution: fingerprint.screenResolution,
        color_depth: fingerprint.colorDepth,
        timezone: fingerprint.timezone,
        language: fingerprint.language,
        platform: fingerprint.platform,
        cores: fingerprint.cores,
        memory: fingerprint.memory,
        webgl_vendor: fingerprint.webglVendor,
        webgl_renderer: fingerprint.webglRenderer,
        canvas_fingerprint: fingerprint.canvasFingerprint?.substring(0, 100),
        installed_fonts: fingerprint.installedFonts,
      })

      if (detectionError) {
        console.error("[Track-Click POST] ⚠️ Erro ao inserir bot_detection:", detectionError)
      } else {
        console.log("[Track-Click POST] ✅ Bot detection salvo")
      }
    }

    // Update campaign stats
    console.log("[Track-Click POST] 📈 Atualizando stats...")
    const { error: statsError } = await supabase.rpc("increment_campaign_stats", {
      p_campaign_id: campaignId,
      p_is_bot: isBot ?? false,
    })

    if (statsError) {
      console.error("[Track-Click POST] ⚠️ Erro ao atualizar stats:", statsError)
    } else {
      console.log("[Track-Click POST] ✅ Stats atualizadas")
    }

    return NextResponse.json({
      success: true,
      clickId: click.id,
      message: "Tracking registrado com sucesso"
    }, {
      headers: {
        "Access-Control-Allow-Origin": "*",
      }
    })
  } catch (error) {
    console.error("[Track-Click POST] 💥 Erro geral:", error)
    return NextResponse.json({ 
      error: "Internal server error", 
      details: String(error) 
    }, { 
      status: 500,
      headers: {
        "Access-Control-Allow-Origin": "*",
      }
    })
  }
}

// Suportar OPTIONS para CORS
export async function OPTIONS(request: NextRequest) {
  return new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Access-Control-Max-Age": "86400",
    },
  })
}