// Utilitários para trabalhar com IPs e operadoras móveis
// Baseado nos dados do Keitaro TDS

import { operators } from './operators'

/**
 * Converte um endereço IP para número inteiro
 */
export function ipToNumber(ip: string): number {
  const parts = ip.split('.').map(Number)
  if (parts.length !== 4 || parts.some(isNaN)) {
    return 0
  }
  return (parts[0] << 24) + (parts[1] << 16) + (parts[2] << 8) + parts[3]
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
  ].join('.')
}

/**
 * Verifica se um IP está em um range específico
 */
export function isIPInRange(
  ip: string,
  rangeStart: number,
  rangeEnd: number
): boolean {
  const ipNum = ipToNumber(ip)
  return ipNum >= rangeStart && ipNum <= rangeEnd
}

/**
 * Encontra a operadora móvel para um IP específico
 * Retorna null se não encontrar ou se for datacenter/AWS
 */
export function findOperatorByIP(
  ip: string
): { operator: string; tld: string } | null {
  const ipNum = ipToNumber(ip)

  for (const [operatorName, operatorData] of Object.entries(operators)) {
    for (const range of operatorData.ranges) {
      const [start, end] = range
      if (ipNum >= start && ipNum <= end) {
        return {
          operator: operatorName,
          tld: operatorData.tld,
        }
      }
    }
  }

  return null
}

/**
 * Obtém todas as operadoras de um país (TLD)
 */
export function getOperatorsByTLD(tld: string): string[] {
  return Object.entries(operators)
    .filter(([_, data]) => data.tld === tld)
    .map(([name]) => name)
}

/**
 * Verifica se um IP pertence a uma operadora móvel legítima
 * Usado para aumentar confiança de que é humano real
 */
export function isMobileOperatorIP(ip: string): boolean {
  return findOperatorByIP(ip) !== null
}

/**
 * Verifica se um IP pertence a datacenters conhecidos (AWS, GCP, Azure, etc)
 * IPs de datacenter são suspeitos se não estiverem na lista de operadoras
 */
export function isDatacenterIP(ip: string): boolean {
  // AWS IP ranges (parcial - principais que aparecem em bots)
  const datacenterPatterns = [
    /^18\.(130|156|157|184|185|228|230|231|136|183)\./,  // AWS us-east-1, eu-central-1, sa-east-1
    /^52\.(67|95)\./,                                      // AWS sa-east-1
    /^54\.(207|233)\./,                                    // AWS sa-east-1
    /^56\.(124|125)\./,                                    // AWS
    /^15\.(188|229|237)\./,                                // AWS eu-central-1
    /^176\.(34|9)\./,                                      // AWS eu-west-1
    /^178\.(63|213)\./,                                    // Hetzner
    /^148\.251\./,                                         // Hetzner
    /^159\.(65|89|203)\./,                                 // DigitalOcean
    /^104\.130\./,                                         // Rackspace
    /^172\.104\./,                                         // Linode
  ]

  return datacenterPatterns.some((pattern) => pattern.test(ip))
}
