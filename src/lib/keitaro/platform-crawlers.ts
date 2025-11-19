/**
 * ============================================================================
 * PLATFORM CRAWLERS IP RANGES
 * ============================================================================
 * Ranges de IPs de crawlers de plataformas de ads
 * Facebook, Google, TikTok/ByteDance
 * 
 * ⚠️ CRÍTICO: Esses crawlers são BOTs de moderação das plataformas
 * Devem SEMPRE ser detectados e redirecionados para safe page
 * ============================================================================
 */

import { isIPInCIDR } from './cidr-utils';

export interface PlatformCrawler {
  platform: string;
  ranges: string[]; // CIDR notation
  userAgentPatterns: RegExp[];
  asn?: string[];
  reverseDnsPatterns?: string[];
  description: string;
}

/**
 * Ranges de crawlers de plataformas de ads
 * Atualizado: Janeiro 2025
 * Fontes:
 * - Google: https://developers.google.com/static/search/apis/ipranges/goog.json (atualizado diariamente)
 * - Facebook: ASN32934 + reverse DNS
 * - TikTok: User-Agent based (IPs não públicos)
 */
export const platformCrawlers: PlatformCrawler[] = [
  // ============================================================================
  // GOOGLE / GOOGLEBOT
  // ============================================================================
  {
    platform: 'Google',
    description: 'Googlebot e Google Ads Bot - Atualizado diariamente desde Mar 2025',
    asn: ['AS15169'],
    reverseDnsPatterns: ['googlebot.com', 'google.com', 'googleapis.com'],
    userAgentPatterns: [
      /googlebot/i,
      /adsbot-google/i,
      /google-adwords/i,
      /mediapartners-google/i,
      /google-site-verification/i,
    ],
    ranges: [
      // Googlebot oficial (atualizado Mar 2025)
      '192.178.5.0/27',      // 32 IPs - Googlebot verificado
      '66.249.74.128/27',    // 32 IPs - Googlebot
      '192.178.6.0/27',      // 32 IPs - Googlebot verificado
      
      // Ranges principais do Googlebot
      '66.249.64.0/19',      // 8,192 IPs - Googlebot range principal
      '66.102.0.0/20',       // 4,096 IPs - Google
      
      // Google Cloud (onde crawlers rodam)
      '34.64.0.0/10',        // 4M IPs - GCP global
      '34.80.0.0/15',        // 131K IPs - GCP asia
      '34.96.0.0/14',        // 262K IPs - GCP us
      '34.100.0.0/16',       // 65K IPs - GCP
      '34.104.0.0/14',       // 262K IPs - GCP
      '34.124.0.0/16',       // 65K IPs - GCP
      '34.126.0.0/18',       // 16K IPs - GCP
      '34.127.0.0/17',       // 32K IPs - GCP
      
      // Ranges adicionais conhecidos
      '35.247.0.0/16',       // 65K IPs - GCP
      '35.240.0.0/13',       // 524K IPs - GCP asia-south1
      
      // Google Ads Bot específico
      '216.239.32.0/19',     // 8K IPs - Google infrastructure
    ]
  },
  
  // ============================================================================
  // FACEBOOK / META
  // ============================================================================
  {
    platform: 'Facebook',
    description: 'Facebook External Hit e Meta crawlers',
    asn: ['AS32934', 'AS63293'],
    reverseDnsPatterns: ['fbsv.net', 'fbcdn.net', 'facebook.com'],
    userAgentPatterns: [
      /facebookexternalhit/i,
      /facebookbot/i,
      /facebot/i,
      /meta-externalagent/i,
    ],
    ranges: [
      // Facebook ASN32934 ranges principais
      '31.13.24.0/21',       // 2K IPs - Facebook
      '31.13.64.0/18',       // 16K IPs - Facebook
      '45.64.40.0/22',       // 1K IPs - Facebook
      '57.141.5.0/24',       // 256 IPs - Facebook crawler
      '66.220.144.0/20',     // 4K IPs - Facebook
      '66.220.149.0/25',     // 128 IPs - Facebook External Hit
      '69.63.176.0/20',      // 4K IPs - Facebook
      '69.63.184.0/25',      // 128 IPs - Facebook crawler
      '69.171.224.0/19',     // 8K IPs - Facebook
      '74.119.76.0/22',      // 1K IPs - Facebook
      '102.132.96.0/20',     // 4K IPs - Facebook Africa
      '103.4.96.0/22',       // 1K IPs - Facebook
      '129.134.0.0/16',      // 65K IPs - Facebook
      '157.240.0.0/16',      // 65K IPs - Facebook global
      '173.252.64.0/18',     // 16K IPs - Facebook
      '179.60.192.0/22',     // 1K IPs - Facebook Brasil
      '185.60.216.0/22',     // 1K IPs - Facebook
      '204.15.20.0/22',      // 1K IPs - Facebook
      
      // Meta ASN63293
      '163.70.128.0/17',     // 32K IPs - Meta
      '185.89.216.0/22',     // 1K IPs - Meta
      
      // Ranges específicos de crawlers
      '69.63.178.0/24',      // 256 IPs - FB crawler range
      '69.63.184.0/24',      // 256 IPs - FB crawler range
    ]
  },
  
  // ============================================================================
  // TIKTOK / BYTEDANCE
  // ============================================================================
  {
    platform: 'TikTok',
    description: 'ByteSpider - TikTok AI crawler (MUITO AGRESSIVO, não respeita robots.txt)',
    asn: ['AS139021', 'AS45090', 'AS138915'],
    userAgentPatterns: [
      /bytespider/i,
      /tiktokbot/i,
      /\bttbot\b/i,
      /bytedance/i,
    ],
    ranges: [
      // ⚠️ ATENÇÃO: TikTok/ByteDance NÃO publica ranges oficiais
      // IPs mudam frequentemente, detecção por User-Agent é mais confiável
      
      // Alguns ranges conhecidos (ASN139021 - ByteDance)
      '110.242.68.0/24',     // 256 IPs - ByteDance China
      '111.225.148.0/24',    // 256 IPs - ByteDance
      '220.243.135.0/24',    // 256 IPs - ByteDance
      
      // ASN45090 - ByteDance
      '103.27.148.0/22',     // 1K IPs
      '118.107.176.0/20',    // 4K IPs
      
      // Ranges adicionais observados
      '47.246.0.0/16',       // 65K IPs - Alibaba (usado por ByteDance)
      '47.88.0.0/16',        // 65K IPs - Alibaba
      
      // NOTA: Para TikTok, preferir detecção por User-Agent!
      // User-Agent: "Bytespider" é muito mais confiável que IP
    ]
  },
  
  // ============================================================================
  // BING / MICROSOFT
  // ============================================================================
  {
    platform: 'Bing',
    description: 'Bingbot e Microsoft crawlers',
    asn: ['AS8075'],
    reverseDnsPatterns: ['search.msn.com', 'msnbot.msn.com'],
    userAgentPatterns: [
      /\bbingbot\b/i,
      /msnbot/i,
      /bingpreview/i,
    ],
    ranges: [
      // Bing crawler ranges (Microsoft ASN8075)
      '13.66.139.0/24',      // 256 IPs - Bing
      '13.67.0.0/16',        // 65K IPs - Azure (where Bing runs)
      '20.0.0.0/11',         // 2M IPs - Azure
      '40.77.167.0/24',      // 256 IPs - Bing crawler
      '157.55.39.0/24',      // 256 IPs - Bing
      '207.46.13.0/24',      // 256 IPs - MSN/Bing
      
      // Azure ranges (Microsoft)
      '13.64.0.0/11',        // 2M IPs
      '20.33.0.0/16',        // 65K IPs
      '20.40.0.0/13',        // 524K IPs
      '40.64.0.0/10',        // 4M IPs
      '52.160.0.0/11',       // 2M IPs
    ]
  },
  
  // ============================================================================
  // YAHOO / SLURP
  // ============================================================================
  {
    platform: 'Yahoo',
    description: 'Yahoo Slurp crawler',
    userAgentPatterns: [
      /\bslurp\b/i,
      /yahoo/i,
    ],
    ranges: [
      '66.196.64.0/18',      // 16K IPs - Yahoo
      '66.228.160.0/19',     // 8K IPs - Yahoo
      '67.195.0.0/16',       // 65K IPs - Yahoo
      '68.180.224.0/19',     // 8K IPs - Yahoo
      '72.30.0.0/16',        // 65K IPs - Yahoo
      '74.6.0.0/16',         // 65K IPs - Yahoo
      '98.136.0.0/14',       // 262K IPs - Yahoo
      '202.160.176.0/20',    // 4K IPs - Yahoo Asia
      '209.191.64.0/18',     // 16K IPs - Yahoo
    ]
  },
  
  // ============================================================================
  // PINTEREST
  // ============================================================================
  {
    platform: 'Pinterest',
    description: 'Pinterestbot',
    userAgentPatterns: [
      /pinterest/i,
    ],
    ranges: [
      '54.236.1.0/24',       // 256 IPs - Pinterest AWS
      '54.236.37.0/24',      // 256 IPs - Pinterest
    ]
  },
  
  // ============================================================================
  // LINKEDIN
  // ============================================================================
  {
    platform: 'LinkedIn',
    description: 'LinkedIn Bot',
    userAgentPatterns: [
      /linkedinbot/i,
      /linkedin/i,
    ],
    ranges: [
      '108.174.0.0/16',      // 65K IPs - LinkedIn
    ]
  },
  
  // ============================================================================
  // SEMRUSH / AHREFS (SEO Crawlers)
  // ============================================================================
  {
    platform: 'SEO Tools',
    description: 'SEO crawlers (Ahrefs, SEMrush, etc)',
    userAgentPatterns: [
      /ahrefs/i,
      /semrush/i,
      /mj12bot/i,
      /dotbot/i,
      /rogerbot/i,
    ],
    ranges: [
      '54.36.148.0/22',      // 1K IPs - OVH (usado por Ahrefs)
      '54.36.149.0/24',      // 256 IPs - Ahrefs
      '195.154.122.0/24',    // 256 IPs - SEMrush
      '195.154.126.0/24',    // 256 IPs - SEMrush
      '185.191.171.0/24',    // 256 IPs - SEMrush
    ]
  }
];

/**
 * Obter ranges de uma plataforma específica
 */
export function getPlatformRanges(platformName: string): string[] {
  const platform = platformCrawlers.find(
    p => p.platform.toLowerCase() === platformName.toLowerCase()
  );
  return platform?.ranges || [];
}

/**
 * Obter patterns de User-Agent de uma plataforma
 */
export function getPlatformUserAgentPatterns(platformName: string): RegExp[] {
  const platform = platformCrawlers.find(
    p => p.platform.toLowerCase() === platformName.toLowerCase()
  );
  return platform?.userAgentPatterns || [];
}

/**
 * Obter todos os ranges de todas as plataformas (consolidado)
 */
export function getAllPlatformRanges(): string[] {
  return platformCrawlers.flatMap(p => p.ranges);
}

/**
 * Obter todos os patterns de User-Agent de todas as plataformas
 */
export function getAllPlatformUserAgentPatterns(): RegExp[] {
  return platformCrawlers.flatMap(p => p.userAgentPatterns);
}

/**
 * Identificar qual plataforma baseado em User-Agent
 */
export function identifyPlatformByUserAgent(userAgent: string): string | null {
  for (const platform of platformCrawlers) {
    for (const pattern of platform.userAgentPatterns) {
      if (pattern.test(userAgent)) {
        return platform.platform;
      }
    }
  }
  return null;
}

/**
 * Lista simplificada dos crawlers mais críticos (apenas ranges essenciais)
 */
export const criticalCrawlerRanges = [
  // Google
  '66.249.64.0/19',
  '192.178.5.0/27',
  '192.178.6.0/27',
  
  // Facebook
  '69.63.184.0/25',
  '66.220.149.0/25',
  '157.240.0.0/16',
  
  // Bing
  '40.77.167.0/24',
  '207.46.13.0/24',
];

/**
 * ============================================================================
 * FUNÇÕES DE DETECÇÃO POR IP
 * ============================================================================
 */

/**
 * Verifica se o IP pertence aos ranges do Facebook/Meta
 */
export function isFacebookCrawler(ip: string): boolean {
  const facebookPlatform = platformCrawlers.find(p => p.platform === 'Facebook');
  if (!facebookPlatform) return false;
  
  return facebookPlatform.ranges.some(range => isIPInCIDR(ip, range));
}

/**
 * Verifica se o IP pertence aos ranges do Google
 */
export function isGoogleCrawler(ip: string): boolean {
  const googlePlatform = platformCrawlers.find(p => p.platform === 'Google');
  if (!googlePlatform) return false;
  
  return googlePlatform.ranges.some(range => isIPInCIDR(ip, range));
}

/**
 * Verifica se o IP pertence aos ranges do TikTok/ByteDance
 */
export function isTikTokCrawler(ip: string): boolean {
  const tiktokPlatform = platformCrawlers.find(p => p.platform === 'TikTok');
  if (!tiktokPlatform) return false;
  
  return tiktokPlatform.ranges.some(range => isIPInCIDR(ip, range));
}

/**
 * Verifica se o IP pertence a QUALQUER crawler de plataforma
 */
export function isPlatformCrawler(ip: string): { isCrawler: boolean; platform?: string } {
  for (const platform of platformCrawlers) {
    const matches = platform.ranges.some(range => isIPInCIDR(ip, range));
    if (matches) {
      return { isCrawler: true, platform: platform.platform };
    }
  }
  return { isCrawler: false };
}

/**
 * Exports para compatibilidade com imports antigos
 */
export const FACEBOOK_CIDR_RANGES = getPlatformRanges('Facebook');
export const GOOGLE_CIDR_RANGES = getPlatformRanges('Google');
export const TIKTOK_CIDR_RANGES = getPlatformRanges('TikTok');