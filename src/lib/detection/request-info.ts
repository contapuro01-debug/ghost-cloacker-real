/**
 * ============================================================================
 * REQUEST INFO - Serviço Centralizado de Informações de Request
 * ============================================================================
 * Coleta e centraliza todas as informações da requisição em um único lugar
 * 
 * Features:
 * - Bot detection
 * - Device detection  
 * - Geolocation
 * - UTM parameters
 * - Headers analysis
 * - IP extraction
 */

import { NextRequest } from 'next/server'
import { botDetector, BotDetectionResult } from './bot-detection'
import { deviceDetector, DeviceInfo } from './device-detection'

export interface GeoLocation {
  city: string
  country: string
  countryCode: string
  region?: string
  latitude?: number
  longitude?: number
}

export interface UTMParameters {
  utm_source: string | null
  utm_medium: string | null
  utm_campaign: string | null
  utm_content: string | null
  utm_term: string | null
  fbclid: string | null
  gclid: string | null
  ttclid: string | null
  referrer: string | null
}

export interface RequestInfo {
  // Network
  ip: string
  userAgent: string
  referer: string | null
  
  // Bot Detection
  botDetection: BotDetectionResult
  
  // Device Info
  deviceInfo: DeviceInfo
  
  // Geolocation
  geoLocation: GeoLocation
  
  // UTM & Tracking
  utmParams: UTMParameters
  
  // Query Params
  queryParams: Record<string, string>
  
  // Cookies
  cookies: Record<string, string>
  
  // Headers
  headers: Record<string, string>
  
  // Timestamp
  timestamp: Date
}

/**
 * Classe principal de extração de informações de request
 */
export class RequestInfoService {
  /**
   * Extrai todas as informações da requisição
   */
  public async getRequestInfo(request: NextRequest): Promise<RequestInfo> {
    // 1. Extrair IP
    const ip = this.extractIP(request)
    
    // 2. Extrair User Agent
    const userAgent = request.headers.get('user-agent') || 'Unknown'
    
    // 3. Extrair Referer
    const referer = request.headers.get('referer') || null
    
    // 🔥 NOVO: Extrair Accept-Language para detecção de idioma
    const acceptLanguage = request.headers.get('accept-language') || undefined
    
    // 4. Detecção de Bot
    const botDetection = botDetector.detect(userAgent, ip)
    
    // 5. Detecção de Dispositivo (com idioma)
    const deviceInfo = deviceDetector.detect(userAgent, acceptLanguage)
    
    // 6. Geolocalização
    const geoLocation = await this.getGeoLocation(ip, request)
    
    // 7. UTM Parameters
    const utmParams = this.extractUTMParams(request)
    
    // 8. Query Params
    const queryParams = this.extractQueryParams(request)
    
    // 9. Cookies
    const cookies = this.extractCookies(request)
    
    // 10. Headers importantes
    const headers = this.extractHeaders(request)
    
    return {
      ip,
      userAgent,
      referer,
      botDetection,
      deviceInfo,
      geoLocation,
      utmParams,
      queryParams,
      cookies,
      headers,
      timestamp: new Date()
    }
  }
  
  /**
   * Extrai o IP real da requisição
   */
  private extractIP(request: NextRequest): string {
    // Prioridade de headers
    const forwarded = request.headers.get('x-forwarded-for')
    const realIp = request.headers.get('x-real-ip')
    const cfConnectingIp = request.headers.get('cf-connecting-ip')
    const vercelForwarded = request.headers.get('x-vercel-forwarded-for')
    
    // x-forwarded-for pode ter múltiplos IPs, pegar o primeiro
    if (forwarded) {
      const ips = forwarded.split(',').map(ip => ip.trim())
      return ips[0]
    }
    
    // Cloudflare
    if (cfConnectingIp) {
      return cfConnectingIp
    }
    
    // Vercel
    if (vercelForwarded) {
      return vercelForwarded
    }
    
    // x-real-ip
    if (realIp) {
      return realIp
    }
    
    // Fallback
    return 'Unknown'
  }
  
  /**
   * Obtém geolocalização a partir do IP
   */
  private async getGeoLocation(ip: string, request: NextRequest): Promise<GeoLocation> {
    // Se IP inválido ou localhost
    if (!ip || ip === 'Unknown' || ip.includes('127.0.0.1') || ip.includes('::1') || ip.includes('localhost')) {
      return {
        city: 'Unknown',
        country: 'Unknown',
        countryCode: 'XX'
      }
    }
    
    // 🔥 PRIORIDADE 1: Headers do Cloudflare/Vercel (mais rápido)
    const cfCountry = request.headers.get('cf-ipcountry') || request.headers.get('x-vercel-ip-country')
    const cfCity = request.headers.get('cf-ipcity') || request.headers.get('x-vercel-ip-city')
    const cfRegion = request.headers.get('cf-region') || request.headers.get('x-vercel-ip-country-region')
    
    if (cfCountry && cfCountry !== 'XX' && cfCountry !== 'T1' && cfCountry.length === 2) {
      return {
        city: cfCity || 'Unknown',
        country: this.getCountryName(cfCountry),
        countryCode: cfCountry,
        region: cfRegion || undefined
      }
    }
    
    // 🔥 PRIORIDADE 2: API ipapi.co
    try {
      const response = await fetch(`https://ipapi.co/${ip}/json/`, {
        headers: { 'User-Agent': 'Ghost-Cloaking/2.0' },
        signal: AbortSignal.timeout(3000)
      })
      
      if (response.ok) {
        const data = await response.json()
        
        if (!data.error && data.country_code && data.country_code !== 'XX') {
          return {
            city: data.city || 'Unknown',
            country: data.country_name || 'Unknown',
            countryCode: data.country_code || 'XX',
            region: data.region || undefined,
            latitude: data.latitude || undefined,
            longitude: data.longitude || undefined
          }
        }
      }
    } catch (error) {
      console.warn('[RequestInfo] ipapi.co falhou:', error instanceof Error ? error.message : String(error))
    }
    
    // 🔥 PRIORIDADE 3: API ip-api.com (backup)
    try {
      const response = await fetch(`http://ip-api.com/json/${ip}?fields=status,country,countryCode,city,regionName,lat,lon`, {
        signal: AbortSignal.timeout(3000)
      })
      
      if (response.ok) {
        const data = await response.json()
        
        if (data.status === 'success' && data.countryCode) {
          return {
            city: data.city || 'Unknown',
            country: data.country || 'Unknown',
            countryCode: data.countryCode || 'XX',
            region: data.regionName || undefined,
            latitude: data.lat || undefined,
            longitude: data.lon || undefined
          }
        }
      }
    } catch (error) {
      console.warn('[RequestInfo] ip-api.com falhou:', error instanceof Error ? error.message : String(error))
    }
    
    // Fallback
    return {
      city: 'Unknown',
      country: 'Unknown',
      countryCode: 'XX'
    }
  }
  
  /**
   * Extrai parâmetros UTM
   */
  private extractUTMParams(request: NextRequest): UTMParameters {
    const searchParams = request.nextUrl.searchParams
    
    return {
      utm_source: searchParams.get('utm_source'),
      utm_medium: searchParams.get('utm_medium'),
      utm_campaign: searchParams.get('utm_campaign'),
      utm_content: searchParams.get('utm_content'),
      utm_term: searchParams.get('utm_term'),
      fbclid: searchParams.get('fbclid'),
      gclid: searchParams.get('gclid'),
      ttclid: searchParams.get('ttclid'),
      referrer: request.headers.get('referer')
    }
  }
  
  /**
   * Extrai todos os query parameters
   */
  private extractQueryParams(request: NextRequest): Record<string, string> {
    const params: Record<string, string> = {}
    
    request.nextUrl.searchParams.forEach((value, key) => {
      params[key] = value
    })
    
    return params
  }
  
  /**
   * Extrai cookies
   */
  private extractCookies(request: NextRequest): Record<string, string> {
    const cookies: Record<string, string> = {}
    
    request.cookies.getAll().forEach(cookie => {
      cookies[cookie.name] = cookie.value
    })
    
    return cookies
  }
  
  /**
   * Extrai headers importantes
   */
  private extractHeaders(request: NextRequest): Record<string, string> {
    const importantHeaders = [
      'accept-language',
      'accept-encoding',
      'accept',
      'connection',
      'upgrade-insecure-requests',
      'sec-fetch-mode',
      'sec-fetch-site',
      'sec-fetch-dest',
      'sec-ch-ua',
      'sec-ch-ua-mobile',
      'sec-ch-ua-platform'
    ]
    
    const headers: Record<string, string> = {}
    
    importantHeaders.forEach(header => {
      const value = request.headers.get(header)
      if (value) {
        headers[header] = value
      }
    })
    
    return headers
  }
  
  /**
   * Helper: Mapear código do país para nome
   */
  private getCountryName(code: string): string {
    const countryMap: Record<string, string> = {
      BR: 'Brazil', US: 'United States', UK: 'United Kingdom', GB: 'United Kingdom',
      CA: 'Canada', MX: 'Mexico', AR: 'Argentina', CL: 'Chile', CO: 'Colombia',
      DE: 'Germany', FR: 'France', ES: 'Spain', IT: 'Italy', PT: 'Portugal',
      JP: 'Japan', CN: 'China', IN: 'India', AU: 'Australia', NZ: 'New Zealand',
      SG: 'Singapore', HK: 'Hong Kong', TH: 'Thailand', VN: 'Vietnam',
      PE: 'Peru', VE: 'Venezuela', UY: 'Uruguay', PY: 'Paraguay', BO: 'Bolivia',
      EC: 'Ecuador', PA: 'Panama', CR: 'Costa Rica', GT: 'Guatemala', HN: 'Honduras',
      NL: 'Netherlands', BE: 'Belgium', CH: 'Switzerland', AT: 'Austria', SE: 'Sweden',
      NO: 'Norway', DK: 'Denmark', FI: 'Finland', PL: 'Poland', CZ: 'Czech Republic',
      RU: 'Russia', UA: 'Ukraine', TR: 'Turkey', GR: 'Greece', RO: 'Romania',
      ZA: 'South Africa', EG: 'Egypt', NG: 'Nigeria', KE: 'Kenya', MA: 'Morocco',
      KR: 'South Korea', ID: 'Indonesia', MY: 'Malaysia', PH: 'Philippines', TW: 'Taiwan'
    }
    return countryMap[code.toUpperCase()] || code
  }
}

// Singleton instance
export const requestInfoService = new RequestInfoService()