// Utilitários para trabalhar com IPs e operadoras (baseado no Keitaro TDS)

import { operators } from './operators';
import { botIPs, isBotIP } from './bots';
import { cloudProviderRanges, criticalCloudRanges } from './cloud-providers';
import { platformCrawlers, criticalCrawlerRanges } from './platform-crawlers';
import { 
  ipToNumber as cidrIpToNumber, 
  isIPInCIDR, 
  isIPInAnyCIDR,
  findMatchingCIDR 
} from './cidr-utils';

/**
 * Converte um endereço IP para número inteiro
 */
export function ipToNumber(ip: string): number {
  return cidrIpToNumber(ip);
}

/**
 * Converte um número inteiro para endereço IP
 */
export function numberToIP(num: number): string {
  return [
    (num >>> 24) & 255,
    (num >>> 16) & 255,
    (num >>> 8) & 255,
    num & 255
  ].join('.');
}

/**
 * Verifica se um IP está em um range específico
 */
export function isIPInRange(ip: string, rangeStart: number, rangeEnd: number): boolean {
  const ipNum = ipToNumber(ip);
  return ipNum >= rangeStart && ipNum <= rangeEnd;
}

/**
 * Encontra a operadora móvel para um IP específico
 */
export function findOperatorByIP(ip: string): { operator: string; tld: string } | null {
  const ipNum = ipToNumber(ip);
  
  for (const [operatorName, operatorData] of Object.entries(operators)) {
    for (const range of operatorData.ranges) {
      const [start, end] = range;
      if (ipNum >= start && ipNum <= end) {
        return {
          operator: operatorName,
          tld: operatorData.tld
        };
      }
    }
  }
  
  return null;
}

/**
 * Obtém todas as operadoras de um país (TLD)
 */
export function getOperatorsByTLD(tld: string): string[] {
  return Object.entries(operators)
    .filter(([_, data]) => data.tld === tld)
    .map(([name]) => name);
}

/**
 * Obtém informações completas de uma operadora
 */
export function getOperatorInfo(operatorName: string) {
  return operators[operatorName] || null;
}

/**
 * ============================================================================
 * 🆕 DETECÇÃO DE CLOUD PROVIDERS - VERSÃO MELHORADA COM CIDR
 * ============================================================================
 */

/**
 * Verifica se um IP pertence a um cloud provider suspeito (AWS/GCP/Azure/etc)
 * NOVA VERSÃO: Usa ranges CIDR completos ao invés de cálculo manual
 */
export function isCloudProviderIP(ip: string): boolean {
  // Verificação rápida com ranges críticos
  return isIPInAnyCIDR(ip, criticalCloudRanges);
}

/**
 * Identifica QUAL cloud provider (AWS, GCP, Azure, etc)
 * Retorna o nome do provider ou null
 */
export function identifyCloudProvider(ip: string): string | null {
  for (const provider of cloudProviderRanges) {
    if (isIPInAnyCIDR(ip, provider.ranges)) {
      return provider.provider;
    }
  }
  return null;
}

/**
 * Obtém informações detalhadas se IP for de cloud provider
 */
export function getCloudProviderInfo(ip: string): {
  isCloud: boolean;
  provider?: string;
  description?: string;
  matchedRange?: string;
} {
  for (const provider of cloudProviderRanges) {
    const matchedRange = findMatchingCIDR(ip, provider.ranges);
    if (matchedRange) {
      return {
        isCloud: true,
        provider: provider.provider,
        description: provider.description,
        matchedRange
      };
    }
  }
  
  return { isCloud: false };
}

/**
 * ============================================================================
 * 🆕 DETECÇÃO DE CRAWLERS DE PLATAFORMAS (Google, Facebook, TikTok)
 * ============================================================================
 */

/**
 * Verifica se IP pertence a um crawler de plataforma de ads
 */
export function isPlatformCrawlerIP(ip: string): boolean {
  return isIPInAnyCIDR(ip, criticalCrawlerRanges);
}

/**
 * Identifica QUAL plataforma (Google, Facebook, TikTok, etc)
 */
export function identifyPlatformCrawler(ip: string, userAgent?: string): {
  isPlatformCrawler: boolean;
  platform?: string;
  matchedRange?: string;
  userAgentMatch?: boolean;
} {
  // Verificar por IP
  for (const crawler of platformCrawlers) {
    const matchedRange = findMatchingCIDR(ip, crawler.ranges);
    if (matchedRange) {
      return {
        isPlatformCrawler: true,
        platform: crawler.platform,
        matchedRange,
        userAgentMatch: false
      };
    }
  }
  
  // Verificar por User-Agent (importante para TikTok)
  if (userAgent) {
    for (const crawler of platformCrawlers) {
      for (const pattern of crawler.userAgentPatterns) {
        if (pattern.test(userAgent)) {
          return {
            isPlatformCrawler: true,
            platform: crawler.platform,
            userAgentMatch: true
          };
        }
      }
    }
  }
  
  return { isPlatformCrawler: false };
}

/**
 * ============================================================================
 * 🆕 BLACKLIST MELHORADA - IPs individuais do Keitaro
 * ============================================================================
 */

// 🔥 REMOVIDO: Função duplicada isBotIP (já existe em bots.ts)
// export function isBotIP(ip: string): boolean {
//   return botIPs.includes(ip);
// }

/**
 * ============================================================================
 * 🆕 FUNÇÃO UNIFICADA DE DETECÇÃO
 * ============================================================================
 */

/**
 * Análise completa de IP - Retorna todas as informações relevantes
 */
export function analyzeIP(ip: string, userAgent?: string) {
  const result = {
    ip,
    
    // Blacklist individual
    isBlacklisted: isBotIP(ip),
    
    // Operadora móvel (legítimo)
    mobileCarrier: findOperatorByIP(ip),
    
    // Cloud provider (suspeito)
    cloudProvider: getCloudProviderInfo(ip),
    
    // Platform crawler (bot de moderação)
    platformCrawler: identifyPlatformCrawler(ip, userAgent),
    
    // Classificação final
    classification: 'unknown' as 'legitimate_mobile' | 'cloud_datacenter' | 'platform_crawler' | 'blacklisted' | 'unknown',
    confidence: 0,
    reason: ''
  };
  
  // Lógica de classificação
  if (result.isBlacklisted) {
    result.classification = 'blacklisted';
    result.confidence = 100;
    result.reason = 'IP está na blacklist Keitaro';
  } else if (result.platformCrawler.isPlatformCrawler) {
    result.classification = 'platform_crawler';
    result.confidence = 99;
    result.reason = `Crawler detectado: ${result.platformCrawler.platform}`;
  } else if (result.cloudProvider.isCloud) {
    result.classification = 'cloud_datacenter';
    result.confidence = result.mobileCarrier ? 60 : 95; // Menor confiança se também for operadora
    result.reason = `Cloud provider: ${result.cloudProvider.provider}`;
  } else if (result.mobileCarrier) {
    result.classification = 'legitimate_mobile';
    result.confidence = 5; // Muito provável que seja usuário real
    result.reason = `Operadora móvel: ${result.mobileCarrier.operator}`;
  }
  
  return result;
}

/**
 * ============================================================================
 * COMPATIBILIDADE COM CÓDIGO ANTIGO
 * ============================================================================
 */

/**
 * @deprecated Use isCloudProviderIP() com ranges CIDR completos
 */
export function isDatacenterIP(ip: string): boolean {
  return isCloudProviderIP(ip);
}