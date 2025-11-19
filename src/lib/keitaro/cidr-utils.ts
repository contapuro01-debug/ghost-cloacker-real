/**
 * ============================================================================
 * CIDR UTILITIES
 * ============================================================================
 * Funções para trabalhar com ranges de IP em notação CIDR
 * Essencial para detecção eficiente de cloud providers e datacenters
 * ============================================================================
 */

/**
 * Converte um endereço IP para número inteiro (32-bit)
 */
export function ipToNumber(ip: string): number {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some(isNaN)) {
    return 0;
  }
  return (parts[0] << 24) + (parts[1] << 16) + (parts[2] << 8) + parts[3];
}

/**
 * Converte um número inteiro para endereço IP
 */
export function numberToIP(num: number): string {
  return [
    (num >>> 24) & 255,
    (num >>> 16) & 255,
    (num >>> 8) & 255,
    num & 255,
  ].join('.');
}

/**
 * Converte CIDR para range de IPs (start e end como números)
 * Exemplo: "192.168.1.0/24" -> [3232235776, 3232236031]
 */
export function cidrToRange(cidr: string): [number, number] {
  const [ip, prefixLengthStr] = cidr.split('/');
  const prefixLength = parseInt(prefixLengthStr, 10);
  
  if (isNaN(prefixLength) || prefixLength < 0 || prefixLength > 32) {
    throw new Error(`Invalid CIDR prefix: ${cidr}`);
  }
  
  const ipNum = ipToNumber(ip);
  const mask = (0xFFFFFFFF << (32 - prefixLength)) >>> 0;
  const start = (ipNum & mask) >>> 0;
  const end = (start | (~mask >>> 0)) >>> 0;
  
  return [start, end];
}

/**
 * Verifica se um IP está dentro de um range CIDR
 * Exemplo: isIPInCIDR("192.168.1.100", "192.168.1.0/24") -> true
 */
export function isIPInCIDR(ip: string, cidr: string): boolean {
  try {
    const ipNum = ipToNumber(ip);
    const [start, end] = cidrToRange(cidr);
    return ipNum >= start && ipNum <= end;
  } catch (error) {
    console.error(`[CIDR] Erro ao verificar IP ${ip} em CIDR ${cidr}:`, error);
    return false;
  }
}

/**
 * Verifica se um IP está em qualquer um dos ranges CIDR fornecidos
 * Exemplo: isIPInAnyCIDR("18.184.0.1", ["18.0.0.0/8", "52.0.0.0/8"]) -> true
 */
export function isIPInAnyCIDR(ip: string, cidrs: string[]): boolean {
  const ipNum = ipToNumber(ip);
  
  for (const cidr of cidrs) {
    try {
      const [start, end] = cidrToRange(cidr);
      if (ipNum >= start && ipNum <= end) {
        return true;
      }
    } catch (error) {
      // Continuar para o próximo CIDR se houver erro
      continue;
    }
  }
  
  return false;
}

/**
 * Encontra qual CIDR contém o IP fornecido
 * Retorna o CIDR ou null se não encontrado
 */
export function findMatchingCIDR(ip: string, cidrs: string[]): string | null {
  const ipNum = ipToNumber(ip);
  
  for (const cidr of cidrs) {
    try {
      const [start, end] = cidrToRange(cidr);
      if (ipNum >= start && ipNum <= end) {
        return cidr;
      }
    } catch (error) {
      continue;
    }
  }
  
  return null;
}

/**
 * Calcula quantos IPs existem em um range CIDR
 * Exemplo: getCIDRSize("192.168.1.0/24") -> 256
 */
export function getCIDRSize(cidr: string): number {
  try {
    const [start, end] = cidrToRange(cidr);
    return end - start + 1;
  } catch (error) {
    return 0;
  }
}

/**
 * Verifica se um IP está em um range numérico [start, end]
 * Compatível com formato antigo do sistema
 */
export function isIPInRange(ip: string, rangeStart: number, rangeEnd: number): boolean {
  const ipNum = ipToNumber(ip);
  return ipNum >= rangeStart && ipNum <= rangeEnd;
}

/**
 * Valida se uma string é um CIDR válido
 */
export function isValidCIDR(cidr: string): boolean {
  const cidrPattern = /^(\d{1,3}\.){3}\d{1,3}\/\d{1,2}$/;
  if (!cidrPattern.test(cidr)) {
    return false;
  }
  
  try {
    cidrToRange(cidr);
    return true;
  } catch {
    return false;
  }
}

/**
 * Converte um range numérico [start, end] para CIDR aproximado
 * Útil para converter dados antigos para novo formato
 */
export function rangeToCIDR(start: number, end: number): string {
  const startIP = numberToIP(start);
  const totalIPs = end - start + 1;
  
  // Calcular prefix length baseado no número de IPs
  // 2^(32-prefix) = totalIPs
  // prefix = 32 - log2(totalIPs)
  const prefixLength = 32 - Math.ceil(Math.log2(totalIPs));
  
  return `${startIP}/${prefixLength}`;
}

/**
 * Otimização: Cache de ranges CIDR convertidos para números
 * Evita recalcular ranges frequentemente usados
 */
const cidrRangeCache = new Map<string, [number, number]>();

/**
 * Versão otimizada com cache
 */
export function isIPInCIDRCached(ip: string, cidr: string): boolean {
  const ipNum = ipToNumber(ip);
  
  let range = cidrRangeCache.get(cidr);
  if (!range) {
    try {
      range = cidrToRange(cidr);
      cidrRangeCache.set(cidr, range);
    } catch (error) {
      return false;
    }
  }
  
  const [start, end] = range;
  return ipNum >= start && ipNum <= end;
}

/**
 * Limpa o cache de ranges (útil se houver atualizações)
 */
export function clearCIDRCache(): void {
  cidrRangeCache.clear();
}

/**
 * Obtém estatísticas do cache
 */
export function getCIDRCacheStats() {
  return {
    size: cidrRangeCache.size,
    entries: Array.from(cidrRangeCache.keys())
  };
}
