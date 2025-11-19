/**
 * ============================================================================
 * CLOUD PROVIDERS IP RANGES
 * ============================================================================
 * Ranges completos de datacenters e cloud providers
 * Fonte: Pesquisa atualizada 2024-2025
 * 
 * ⚠️ CRÍTICO: Cloud provider IPs são ALTAMENTE SUSPEITOS em cloaking
 * Bots frequentemente usam AWS/GCP/Azure para mascarar identidade
 * ============================================================================
 */

export interface CloudProviderRange {
  provider: string;
  ranges: string[]; // CIDR notation
  description: string;
}

/**
 * Ranges de Cloud Providers em formato CIDR
 * Atualizado: Jan 2025
 * Fontes: 
 * - AWS: https://ip-ranges.amazonaws.com/ip-ranges.json (atualizado diariamente)
 * - GCP: https://www.gstatic.com/ipranges/goog.json (atualizado diariamente)
 * - Azure: https://www.microsoft.com/download/details.aspx?id=56519
 */
export const cloudProviderRanges: CloudProviderRange[] = [
  // ============================================================================
  // AWS (Amazon Web Services) - MAIOR CLOUD DO MUNDO
  // ============================================================================
  {
    provider: 'AWS',
    description: 'Amazon Web Services - EC2, Lambda, etc',
    ranges: [
      // Ranges principais (Class A)
      '18.0.0.0/8',        // 16.7M IPs - us-east-1, eu-central-1, sa-east-1
      '52.0.0.0/8',        // 16.7M IPs - sa-east-1, global
      '54.0.0.0/8',        // 16.7M IPs - sa-east-1, us-east-1
      '3.0.0.0/8',         // 16.7M IPs - Global AWS
      '13.32.0.0/12',      // 1M IPs - CloudFront
      '15.177.0.0/18',     // 16K IPs - Global edge
      '15.188.0.0/16',     // 65K IPs - eu-central-1
      '15.230.0.0/16',     // 65K IPs - sa-east-1 (Brasil)
      '15.237.0.0/16',     // 65K IPs - eu-west-3
      
      // Ranges secundários críticos
      '34.192.0.0/10',     // 4M IPs - us-east-1
      '35.72.0.0/13',      // 524K IPs - ap-northeast-1
      '43.192.0.0/12',     // 1M IPs - ap-southeast-1
      '44.192.0.0/10',     // 4M IPs - us-west-2
      '50.16.0.0/14',      // 256K IPs - us-east-1
      '99.77.0.0/16',      // 65K IPs - CloudFront
      
      // Brasil específico (sa-east-1 São Paulo)
      '177.71.128.0/17',   // 32K IPs - Brasil
      '18.228.0.0/16',     // 65K IPs - sa-east-1
      '52.67.0.0/16',      // 65K IPs - sa-east-1
      '54.207.0.0/16',     // 65K IPs - sa-east-1
      '177.72.240.0/21',   // 2K IPs - sa-east-1
    ]
  },
  
  // ============================================================================
  // GOOGLE CLOUD PLATFORM (GCP)
  // ============================================================================
  {
    provider: 'GCP',
    description: 'Google Cloud Platform + Googlebot crawlers',
    ranges: [
      // GCP Compute
      '34.0.0.0/8',        // 16.7M IPs - Global GCP
      '35.184.0.0/13',     // 524K IPs - us-central1
      '35.192.0.0/12',     // 1M IPs - Global
      '35.208.0.0/12',     // 1M IPs - Global
      '35.224.0.0/12',     // 1M IPs - Global
      
      // Googlebot Crawlers (CRÍTICO para ad platforms)
      '66.249.64.0/19',    // 8K IPs - Googlebot
      '66.102.0.0/20',     // 4K IPs - Google
      '192.178.5.0/27',    // 32 IPs - Googlebot oficial
      '192.178.6.0/27',    // 32 IPs - Googlebot oficial
      '66.249.74.128/27',  // 32 IPs - Googlebot
      
      // Brasil específico
      '35.198.0.0/16',     // 65K IPs - southamerica-east1 (Brasil)
      '34.95.128.0/17',    // 32K IPs - southamerica-east1
    ]
  },
  
  // ============================================================================
  // MICROSOFT AZURE
  // ============================================================================
  {
    provider: 'Azure',
    description: 'Microsoft Azure Cloud',
    ranges: [
      // Azure principais
      '13.0.0.0/8',        // 16.7M IPs - Global
      '20.0.0.0/8',        // 16.7M IPs - Global
      '40.64.0.0/10',      // 4M IPs - Global
      '51.0.0.0/8',        // 16.7M IPs - Europe
      '52.96.0.0/12',      // 1M IPs - Global
      '104.40.0.0/13',     // 524K IPs - Global
      '137.116.0.0/15',    // 131K IPs - Global
      '168.61.0.0/16',     // 65K IPs - US
      '191.232.0.0/13',    // 524K IPs - Brasil
      
      // Brasil específico
      '191.232.0.0/13',    // 524K IPs - brazilsouth
      '104.41.0.0/18',     // 16K IPs - brazilsouth
    ]
  },
  
  // ============================================================================
  // DIGITALOCEAN
  // ============================================================================
  {
    provider: 'DigitalOcean',
    description: 'DigitalOcean VPS (muito usado por bots)',
    ranges: [
      '159.65.0.0/16',     // 65K IPs - Global
      '159.89.0.0/16',     // 65K IPs - Global
      '159.203.0.0/16',    // 65K IPs - Global
      '104.131.0.0/16',    // 65K IPs - NYC
      '142.93.0.0/16',     // 65K IPs - Global
      '147.182.0.0/16',    // 65K IPs - Global
      '157.230.0.0/16',    // 65K IPs - Global
      '161.35.0.0/16',     // 65K IPs - Global
      '164.90.0.0/16',     // 65K IPs - Global
      '165.227.0.0/16',    // 65K IPs - Global
      '167.71.0.0/16',     // 65K IPs - Global
      '167.99.0.0/16',     // 65K IPs - Global
      '178.128.0.0/16',    // 65K IPs - Global
      '188.166.0.0/16',    // 65K IPs - Amsterdam
      '206.189.0.0/16',    // 65K IPs - Global
    ]
  },
  
  // ============================================================================
  // HETZNER (Alemanha - muito usado por bots)
  // ============================================================================
  {
    provider: 'Hetzner',
    description: 'Hetzner Online GmbH (datacenter alemão)',
    ranges: [
      '5.9.0.0/16',        // 65K IPs
      '46.4.0.0/16',       // 65K IPs
      '78.46.0.0/15',      // 131K IPs
      '88.198.0.0/16',     // 65K IPs
      '138.201.0.0/16',    // 65K IPs
      '144.76.0.0/16',     // 65K IPs
      '148.251.0.0/16',    // 65K IPs
      '176.9.0.0/16',      // 65K IPs
      '178.63.0.0/16',     // 65K IPs
      '188.40.0.0/16',     // 65K IPs
      '213.133.96.0/19',   // 8K IPs
    ]
  },
  
  // ============================================================================
  // LINODE (Akamai)
  // ============================================================================
  {
    provider: 'Linode',
    description: 'Linode (agora Akamai)',
    ranges: [
      '45.33.0.0/16',      // 65K IPs
      '45.56.0.0/16',      // 65K IPs
      '50.116.0.0/16',     // 65K IPs
      '66.175.208.0/20',   // 4K IPs
      '72.14.176.0/20',    // 4K IPs
      '96.126.96.0/19',    // 8K IPs
      '139.162.0.0/16',    // 65K IPs
      '172.104.0.0/15',    // 131K IPs
      '173.230.128.0/17',  // 32K IPs
      '192.155.80.0/20',   // 4K IPs
    ]
  },
  
  // ============================================================================
  // VULTR
  // ============================================================================
  {
    provider: 'Vultr',
    description: 'Vultr Holdings',
    ranges: [
      '45.32.0.0/16',      // 65K IPs
      '45.63.0.0/16',      // 65K IPs
      '45.76.0.0/16',      // 65K IPs
      '45.77.0.0/16',      // 65K IPs
      '66.42.0.0/16',      // 65K IPs
      '95.179.128.0/17',   // 32K IPs
      '108.61.0.0/16',     // 65K IPs
      '140.82.0.0/16',     // 65K IPs
      '144.202.0.0/16',    // 65K IPs
      '149.28.0.0/16',     // 65K IPs
      '155.138.128.0/17',  // 32K IPs
      '207.148.0.0/16',    // 65K IPs
    ]
  },
  
  // ============================================================================
  // OVH (França)
  // ============================================================================
  {
    provider: 'OVH',
    description: 'OVH Hosting (França)',
    ranges: [
      '5.39.0.0/16',       // 65K IPs
      '37.59.0.0/16',      // 65K IPs
      '46.105.0.0/16',     // 65K IPs
      '51.68.0.0/16',      // 65K IPs
      '51.75.0.0/16',      // 65K IPs
      '51.77.0.0/16',      // 65K IPs
      '51.79.0.0/16',      // 65K IPs
      '51.81.0.0/16',      // 65K IPs
      '51.83.0.0/16',      // 65K IPs
      '54.36.0.0/16',      // 65K IPs
      '54.37.0.0/16',      // 65K IPs
      '91.121.0.0/16',     // 65K IPs
      '92.222.0.0/16',     // 65K IPs
      '94.23.0.0/16',       // 65K IPs
      '137.74.0.0/16',     // 65K IPs
      '141.94.0.0/16',     // 65K IPs
      '141.95.0.0/16',     // 65K IPs
      '145.239.0.0/16',    // 65K IPs
      '147.135.0.0/16',    // 65K IPs
      '151.80.0.0/16',     // 65K IPs
      '152.228.128.0/17',  // 32K IPs
      '167.114.0.0/16',    // 65K IPs
      '178.32.0.0/15',     // 131K IPs
      '188.165.0.0/16',    // 65K IPs
      '193.70.0.0/16',     // 65K IPs
      '198.27.64.0/18',    // 16K IPs
      '213.186.32.0/19',   // 8K IPs
    ]
  },
  
  // ============================================================================
  // CLOUDFLARE (CDN/Proxy - CUIDADO: pode ser legítimo)
  // ============================================================================
  {
    provider: 'Cloudflare',
    description: 'Cloudflare CDN/Proxy (pode ser tráfego legítimo)',
    ranges: [
      '103.21.244.0/22',   // 1K IPs
      '103.22.200.0/22',   // 1K IPs
      '103.31.4.0/22',     // 1K IPs
      '104.16.0.0/13',     // 524K IPs
      '104.24.0.0/14',     // 256K IPs
      '108.162.192.0/18',  // 16K IPs
      '131.0.72.0/22',     // 1K IPs
      '141.101.64.0/18',   // 16K IPs
      '162.158.0.0/15',    // 131K IPs
      '172.64.0.0/13',     // 524K IPs
      '173.245.48.0/20',   // 4K IPs
      '188.114.96.0/20',   // 4K IPs
      '190.93.240.0/20',   // 4K IPs
      '197.234.240.0/22',  // 1K IPs
      '198.41.128.0/17',   // 32K IPs
    ]
  }
];

/**
 * Lista simplificada para verificação rápida
 * Apenas os ranges mais críticos e comuns
 */
export const criticalCloudRanges = [
  // AWS principais
  '18.0.0.0/8',
  '52.0.0.0/8',
  '54.0.0.0/8',
  
  // GCP principais
  '34.0.0.0/8',
  '35.192.0.0/12',
  
  // Azure principais
  '13.0.0.0/8',
  '20.0.0.0/8',
  '40.64.0.0/10',
  
  // DigitalOcean
  '159.65.0.0/16',
  '159.89.0.0/16',
  '104.131.0.0/16',
  
  // Hetzner
  '148.251.0.0/16',
  '178.63.0.0/16',
  '176.9.0.0/16',
  
  // Linode
  '172.104.0.0/15',
  '139.162.0.0/16',
];

/**
 * Obter todos os ranges de um provider específico
 */
export function getProviderRanges(providerName: string): string[] {
  const provider = cloudProviderRanges.find(
    p => p.provider.toLowerCase() === providerName.toLowerCase()
  );
  return provider?.ranges || [];
}

/**
 * Obter nome do provider se IP estiver em range conhecido
 */
export function getCloudProviderName(ip: string): string | null {
  // Implementação será feita na função isIPInCloudProvider
  return null;
}
