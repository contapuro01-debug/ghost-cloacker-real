/**
 * =============================================
 * Input Validator - Sanitização e validação
 * =============================================
 */

import validator from 'validator';

export class InputValidator {
  /**
   * Sanitizar string genérica (remove tags HTML, scripts)
   */
  static sanitizeString(input: string, maxLength: number = 1000): string {
    if (!input || typeof input !== 'string') return '';
    
    // Remover HTML tags
    let sanitized = input.replace(/<[^>]*>/g, '');
    
    // Remover caracteres perigosos
    sanitized = sanitized.replace(/[<>\"']/g, '');
    
    // Trim e limitar tamanho
    sanitized = sanitized.trim().substring(0, maxLength);
    
    return sanitized;
  }

  /**
   * Validar e sanitizar email
   */
  static validateEmail(email: string): { valid: boolean; sanitized: string; error?: string } {
    if (!email || typeof email !== 'string') {
      return { valid: false, sanitized: '', error: 'Email é obrigatório' };
    }

    const sanitized = email.trim().toLowerCase();

    if (!validator.isEmail(sanitized)) {
      return { valid: false, sanitized: '', error: 'Email inválido' };
    }

    if (sanitized.length > 255) {
      return { valid: false, sanitized: '', error: 'Email muito longo' };
    }

    return { valid: true, sanitized };
  }

  /**
   * Validar URL (safe page, offer page, custom domain)
   */
  static validateUrl(url: string, allowRelative: boolean = false): { valid: boolean; sanitized: string; error?: string } {
    if (!url || typeof url !== 'string') {
      return { valid: false, sanitized: '', error: 'URL é obrigatória' };
    }

    const sanitized = url.trim();

    // Verificar se é URL válida
    if (!allowRelative) {
      try {
        new URL(sanitized);
      } catch {
        return { valid: false, sanitized: '', error: 'URL inválida' };
      }
    }

    // Bloquear protocolos perigosos
    const dangerousProtocols = ['javascript:', 'data:', 'vbscript:', 'file:'];
    const lowerUrl = sanitized.toLowerCase();
    
    for (const protocol of dangerousProtocols) {
      if (lowerUrl.startsWith(protocol)) {
        return { valid: false, sanitized: '', error: 'Protocolo não permitido' };
      }
    }

    return { valid: true, sanitized };
  }

  /**
   * Validar slug (apenas letras, números, hífens)
   */
  static validateSlug(slug: string): { valid: boolean; sanitized: string; error?: string } {
    if (!slug || typeof slug !== 'string') {
      return { valid: false, sanitized: '', error: 'Slug é obrigatório' };
    }

    const sanitized = slug.trim().toLowerCase();

    // Apenas letras, números e hífens
    if (!/^[a-z0-9-]+$/.test(sanitized)) {
      return { valid: false, sanitized: '', error: 'Slug deve conter apenas letras, números e hífens' };
    }

    if (sanitized.length < 3 || sanitized.length > 100) {
      return { valid: false, sanitized: '', error: 'Slug deve ter entre 3 e 100 caracteres' };
    }

    return { valid: true, sanitized };
  }

  /**
   * Validar CPF (apenas números)
   */
  static validateCpf(cpf: string): { valid: boolean; sanitized: string; error?: string } {
    if (!cpf || typeof cpf !== 'string') {
      return { valid: false, sanitized: '', error: 'CPF é obrigatório' };
    }

    // Remover formatação
    const sanitized = cpf.replace(/\D/g, '');

    if (sanitized.length !== 11) {
      return { valid: false, sanitized: '', error: 'CPF deve conter 11 dígitos' };
    }

    // Validar dígitos verificadores
    if (!this.isValidCpf(sanitized)) {
      return { valid: false, sanitized: '', error: 'CPF inválido' };
    }

    return { valid: true, sanitized };
  }

  /**
   * Algoritmo de validação de CPF
   */
  private static isValidCpf(cpf: string): boolean {
    // Verificar se todos os dígitos são iguais
    if (/^(\d)\1{10}$/.test(cpf)) return false;

    // Validar primeiro dígito verificador
    let sum = 0;
    for (let i = 0; i < 9; i++) {
      sum += parseInt(cpf.charAt(i)) * (10 - i);
    }
    let checkDigit = 11 - (sum % 11);
    if (checkDigit === 10 || checkDigit === 11) checkDigit = 0;
    if (checkDigit !== parseInt(cpf.charAt(9))) return false;

    // Validar segundo dígito verificador
    sum = 0;
    for (let i = 0; i < 10; i++) {
      sum += parseInt(cpf.charAt(i)) * (11 - i);
    }
    checkDigit = 11 - (sum % 11);
    if (checkDigit === 10 || checkDigit === 11) checkDigit = 0;
    if (checkDigit !== parseInt(cpf.charAt(10))) return false;

    return true;
  }

  /**
   * Validar array de strings (countries, languages, etc)
   */
  static validateStringArray(arr: any, maxItems: number = 100): { valid: boolean; sanitized: string[]; error?: string } {
    if (!Array.isArray(arr)) {
      return { valid: false, sanitized: [], error: 'Deve ser um array' };
    }

    if (arr.length > maxItems) {
      return { valid: false, sanitized: [], error: `Máximo de ${maxItems} itens` };
    }

    const sanitized = arr
      .filter(item => typeof item === 'string')
      .map(item => this.sanitizeString(item, 50));

    return { valid: true, sanitized };
  }

  /**
   * Validar integer positivo
   */
  static validatePositiveInt(value: any, max: number = Number.MAX_SAFE_INTEGER): { valid: boolean; value: number; error?: string } {
    const num = parseInt(value);

    if (isNaN(num) || num < 0) {
      return { valid: false, value: 0, error: 'Deve ser um número inteiro positivo' };
    }

    if (num > max) {
      return { valid: false, value: 0, error: `Valor máximo: ${max}` };
    }

    return { valid: true, value: num };
  }

  /**
   * Validar boolean
   */
  static validateBoolean(value: any): boolean {
    return value === true || value === 'true' || value === 1 || value === '1';
  }
}
