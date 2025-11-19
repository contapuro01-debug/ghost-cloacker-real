/**
 * ============================================================================
 * DEVICE DETECTION - Detecção Avançada de Dispositivos
 * ============================================================================
 * Usando UAParser.js (mesma lib do Keitaro) para máxima precisão
 * 
 * Features:
 * - Device type (Desktop, Mobile, Tablet)
 * - OS + version
 * - Browser + version
 * - Engine + version
 * - CPU architecture
 */

import { UAParser } from 'ua-parser-js'

export interface DeviceInfo {
  // Device
  deviceType: 'desktop' | 'mobile' | 'tablet' | 'unknown'
  deviceVendor: string
  deviceModel: string
  
  // OS
  os: string
  osVersion: string
  
  // Browser
  browser: string
  browserVersion: string
  browserMajor: string
  browserLanguage: string // 🔥 NOVO: Idioma do browser
  
  // Engine
  engine: string
  engineVersion: string
  
  // CPU
  cpu: string
  
  // Flags
  isMobile: boolean
  isTablet: boolean
  isDesktop: boolean
}

/**
 * Classe de detecção de dispositivos
 */
export class DeviceDetector {
  /**
   * Detecta informações completas do dispositivo
   */
  public detect(userAgent: string | null | undefined, acceptLanguage?: string): DeviceInfo {
    if (!userAgent) {
      return this.getDefaultDeviceInfo()
    }
    
    const parser = new UAParser(userAgent)
    const result = parser.getResult()
    
    // Determinar tipo de dispositivo
    const deviceType = this.getDeviceType(result.device.type)
    
    // 🔥 NOVO: Extrair idioma do browser
    const browserLanguage = this.extractLanguage(acceptLanguage)
    
    return {
      // Device
      deviceType,
      deviceVendor: result.device.vendor || 'Unknown',
      deviceModel: result.device.model || 'Unknown',
      
      // OS
      os: result.os.name || 'Unknown',
      osVersion: result.os.version || 'Unknown',
      
      // Browser
      browser: result.browser.name || 'Unknown',
      browserVersion: result.browser.version || 'Unknown',
      browserMajor: result.browser.major || 'Unknown',
      browserLanguage, // 🔥 NOVO
      
      // Engine
      engine: result.engine.name || 'Unknown',
      engineVersion: result.engine.version || 'Unknown',
      
      // CPU
      cpu: result.cpu.architecture || 'Unknown',
      
      // Flags
      isMobile: deviceType === 'mobile',
      isTablet: deviceType === 'tablet',
      isDesktop: deviceType === 'desktop',
    }
  }
  
  /**
   * 🔥 NOVO: Extrai o idioma principal do header Accept-Language
   * Exemplo: "pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7" → "pt"
   */
  private extractLanguage(acceptLanguage?: string): string {
    if (!acceptLanguage) {
      return 'unknown'
    }
    
    // Pegar o primeiro idioma (mais preferido)
    const firstLang = acceptLanguage.split(',')[0]
    
    // Extrair apenas o código do idioma (antes do hífen)
    // "pt-BR" → "pt", "en-US" → "en"
    const langCode = firstLang.split('-')[0].split(';')[0].trim().toLowerCase()
    
    return langCode || 'unknown'
  }
  
  /**
   * Determina o tipo de dispositivo
   */
  private getDeviceType(uaDeviceType: string | undefined): 'desktop' | 'mobile' | 'tablet' | 'unknown' {
    if (!uaDeviceType) {
      return 'desktop' // Default para desktop se não detectado
    }
    
    switch (uaDeviceType.toLowerCase()) {
      case 'mobile':
        return 'mobile'
      case 'tablet':
        return 'tablet'
      case 'smarttv':
      case 'wearable':
      case 'embedded':
        return 'unknown'
      default:
        return 'desktop'
    }
  }
  
  /**
   * Retorna device info padrão para casos de erro
   */
  private getDefaultDeviceInfo(): DeviceInfo {
    return {
      deviceType: 'unknown',
      deviceVendor: 'Unknown',
      deviceModel: 'Unknown',
      os: 'Unknown',
      osVersion: 'Unknown',
      browser: 'Unknown',
      browserVersion: 'Unknown',
      browserMajor: 'Unknown',
      browserLanguage: 'unknown', // 🔥 NOVO
      engine: 'Unknown',
      engineVersion: 'Unknown',
      cpu: 'Unknown',
      isMobile: false,
      isTablet: false,
      isDesktop: true,
    }
  }
  
  /**
   * Helper: Apenas o tipo de dispositivo (retrocompatibilidade)
   */
  public getDeviceTypeOnly(userAgent: string | null | undefined): 'desktop' | 'mobile' | 'tablet' {
    const info = this.detect(userAgent)
    return info.deviceType === 'unknown' ? 'desktop' : info.deviceType
  }
  
  /**
   * Helper: Verifica se é mobile
   */
  public isMobileDevice(userAgent: string | null | undefined): boolean {
    return this.detect(userAgent).isMobile
  }
  
  /**
   * Helper: Verifica se é tablet
   */
  public isTabletDevice(userAgent: string | null | undefined): boolean {
    return this.detect(userAgent).isTablet
  }
}

// Singleton instance
export const deviceDetector = new DeviceDetector()