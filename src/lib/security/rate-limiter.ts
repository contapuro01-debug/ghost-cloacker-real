/**
 * =============================================
 * Rate Limiter - Proteção contra abusos
 * =============================================
 */

interface RateLimitConfig {
  uniqueTokenPerInterval: number;
  interval: number;
}

interface RateLimitInfo {
  count: number;
  resetTime: number;
}

const rateLimitMap = new Map<string, RateLimitInfo>();

export class RateLimiter {
  private config: RateLimitConfig;

  constructor(config: RateLimitConfig = { uniqueTokenPerInterval: 10, interval: 60000 }) {
    this.config = config;
  }

  async check(identifier: string): Promise<{ success: boolean; remaining: number; resetTime: number }> {
    const now = Date.now();
    const limitInfo = rateLimitMap.get(identifier);

    // Se não existe ou passou o intervalo, reset
    if (!limitInfo || now > limitInfo.resetTime) {
      rateLimitMap.set(identifier, {
        count: 1,
        resetTime: now + this.config.interval,
      });

      return {
        success: true,
        remaining: this.config.uniqueTokenPerInterval - 1,
        resetTime: now + this.config.interval,
      };
    }

    // Incrementar contador
    limitInfo.count += 1;

    // Verificar se excedeu o limite
    if (limitInfo.count > this.config.uniqueTokenPerInterval) {
      return {
        success: false,
        remaining: 0,
        resetTime: limitInfo.resetTime,
      };
    }

    return {
      success: true,
      remaining: this.config.uniqueTokenPerInterval - limitInfo.count,
      resetTime: limitInfo.resetTime,
    };
  }

  // Limpar registros expirados periodicamente
  static cleanup() {
    const now = Date.now();
    for (const [key, value] of rateLimitMap.entries()) {
      if (now > value.resetTime) {
        rateLimitMap.delete(key);
      }
    }
  }
}

// Configurações padrão por tipo de endpoint
export const rateLimiters = {
  auth: new RateLimiter({ uniqueTokenPerInterval: 5, interval: 60000 }), // 5 req/min
  api: new RateLimiter({ uniqueTokenPerInterval: 30, interval: 60000 }), // 30 req/min
  public: new RateLimiter({ uniqueTokenPerInterval: 100, interval: 60000 }), // 100 req/min
  webhook: new RateLimiter({ uniqueTokenPerInterval: 50, interval: 60000 }), // 50 req/min
};

// Cleanup a cada 5 minutos
setInterval(() => RateLimiter.cleanup(), 5 * 60 * 1000);
