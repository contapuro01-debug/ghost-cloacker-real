/**
 * ============================================================================
 * FILTER OPERATORS - Sistema Avançado de Operadores de Filtro
 * ============================================================================
 * Inspirado no Keitaro TDS - Sistema de filtros flexível e poderoso
 * 
 * Operadores suportados:
 * - equals: Igual a
 * - not_equals: Diferente de
 * - contains: Contém
 * - not_contains: Não contém
 * - in: Está em (array)
 * - not_in: Não está em (array)
 * - starts_with: Começa com
 * - ends_with: Termina com
 * - regex: Expressão regular
 * - greater_than: Maior que (números)
 * - less_than: Menor que (números)
 */

export type FilterOperator =
  | 'equals'
  | 'not_equals'
  | 'contains'
  | 'not_contains'
  | 'in'
  | 'not_in'
  | 'starts_with'
  | 'ends_with'
  | 'regex'
  | 'greater_than'
  | 'less_than'

export interface FilterRule {
  field: string
  operator: FilterOperator
  value: string | string[] | number
}

export interface FilterResult {
  passed: boolean
  reason: string
}

/**
 * Classe de aplicação de filtros
 */
export class FilterEngine {
  /**
   * Aplica um filtro a um valor
   */
  public apply(actual: string | number | null | undefined, operator: FilterOperator, expected: string | string[] | number): FilterResult {
    // Normalizar valor atual
    const actualStr = this.normalizeValue(actual)
    
    // Se valor atual é null/undefined e operador não é not_equals/not_contains/not_in
    if (actualStr === null && !['not_equals', 'not_contains', 'not_in'].includes(operator)) {
      return {
        passed: false,
        reason: 'Value is null or undefined'
      }
    }
    
    // Aplicar operador
    switch (operator) {
      case 'equals':
        return this.applyEquals(actualStr, expected)
      
      case 'not_equals':
        return this.applyNotEquals(actualStr, expected)
      
      case 'contains':
        return this.applyContains(actualStr, expected)
      
      case 'not_contains':
        return this.applyNotContains(actualStr, expected)
      
      case 'in':
        return this.applyIn(actualStr, expected)
      
      case 'not_in':
        return this.applyNotIn(actualStr, expected)
      
      case 'starts_with':
        return this.applyStartsWith(actualStr, expected)
      
      case 'ends_with':
        return this.applyEndsWith(actualStr, expected)
      
      case 'regex':
        return this.applyRegex(actualStr, expected)
      
      case 'greater_than':
        return this.applyGreaterThan(actual, expected)
      
      case 'less_than':
        return this.applyLessThan(actual, expected)
      
      default:
        return {
          passed: false,
          reason: `Unknown operator: ${operator}`
        }
    }
  }
  
  /**
   * Aplica múltiplos filtros (AND logic)
   */
  public applyMultiple(data: Record<string, any>, filters: FilterRule[]): FilterResult {
    for (const filter of filters) {
      const actualValue = data[filter.field]
      const result = this.apply(actualValue, filter.operator, filter.value)
      
      if (!result.passed) {
        return {
          passed: false,
          reason: `Filter failed for field '${filter.field}': ${result.reason}`
        }
      }
    }
    
    return {
      passed: true,
      reason: 'All filters passed'
    }
  }
  
  // ============================================================================
  // OPERADORES INDIVIDUAIS
  // ============================================================================
  
  private applyEquals(actual: string | null, expected: string | string[] | number): FilterResult {
    const expectedStr = this.toComparableString(expected)
    const actualLower = actual?.toLowerCase() || ''
    const expectedLower = expectedStr.toLowerCase()
    
    const passed = actualLower === expectedLower
    
    return {
      passed,
      reason: passed ? 'Values are equal' : `'${actual}' !== '${expectedStr}'`
    }
  }
  
  private applyNotEquals(actual: string | null, expected: string | string[] | number): FilterResult {
    const result = this.applyEquals(actual, expected)
    
    return {
      passed: !result.passed,
      reason: !result.passed ? 'Values are not equal' : `'${actual}' === '${expected}'`
    }
  }
  
  private applyContains(actual: string | null, expected: string | string[] | number): FilterResult {
    if (!actual) {
      return {
        passed: false,
        reason: 'Actual value is null'
      }
    }
    
    const expectedStr = this.toComparableString(expected)
    const actualLower = actual.toLowerCase()
    const expectedLower = expectedStr.toLowerCase()
    
    const passed = actualLower.includes(expectedLower)
    
    return {
      passed,
      reason: passed ? `'${actual}' contains '${expectedStr}'` : `'${actual}' does not contain '${expectedStr}'`
    }
  }
  
  private applyNotContains(actual: string | null, expected: string | string[] | number): FilterResult {
    const result = this.applyContains(actual, expected)
    
    return {
      passed: !result.passed,
      reason: !result.passed ? `Value does not contain '${expected}'` : `Value contains '${expected}'`
    }
  }
  
  private applyIn(actual: string | null, expected: string | string[] | number): FilterResult {
    if (!actual) {
      return {
        passed: false,
        reason: 'Actual value is null'
      }
    }
    
    const expectedArray = this.toArray(expected)
    const actualLower = actual.toLowerCase()
    
    const passed = expectedArray.some(val => val.toLowerCase() === actualLower)
    
    return {
      passed,
      reason: passed ? `'${actual}' is in [${expectedArray.join(', ')}]` : `'${actual}' is not in [${expectedArray.join(', ')}]`
    }
  }
  
  private applyNotIn(actual: string | null, expected: string | string[] | number): FilterResult {
    const result = this.applyIn(actual, expected)
    
    return {
      passed: !result.passed,
      reason: !result.passed ? `Value is not in list` : `Value is in list`
    }
  }
  
  private applyStartsWith(actual: string | null, expected: string | string[] | number): FilterResult {
    if (!actual) {
      return {
        passed: false,
        reason: 'Actual value is null'
      }
    }
    
    const expectedStr = this.toComparableString(expected)
    const actualLower = actual.toLowerCase()
    const expectedLower = expectedStr.toLowerCase()
    
    const passed = actualLower.startsWith(expectedLower)
    
    return {
      passed,
      reason: passed ? `'${actual}' starts with '${expectedStr}'` : `'${actual}' does not start with '${expectedStr}'`
    }
  }
  
  private applyEndsWith(actual: string | null, expected: string | string[] | number): FilterResult {
    if (!actual) {
      return {
        passed: false,
        reason: 'Actual value is null'
      }
    }
    
    const expectedStr = this.toComparableString(expected)
    const actualLower = actual.toLowerCase()
    const expectedLower = expectedStr.toLowerCase()
    
    const passed = actualLower.endsWith(expectedLower)
    
    return {
      passed,
      reason: passed ? `'${actual}' ends with '${expectedStr}'` : `'${actual}' does not end with '${expectedStr}'`
    }
  }
  
  private applyRegex(actual: string | null, expected: string | string[] | number): FilterResult {
    if (!actual) {
      return {
        passed: false,
        reason: 'Actual value is null'
      }
    }
    
    try {
      const expectedStr = this.toComparableString(expected)
      const regex = new RegExp(expectedStr, 'i') // case insensitive
      
      const passed = regex.test(actual)
      
      return {
        passed,
        reason: passed ? `'${actual}' matches regex '${expectedStr}'` : `'${actual}' does not match regex '${expectedStr}'`
      }
    } catch (error) {
      return {
        passed: false,
        reason: `Invalid regex: ${expected}`
      }
    }
  }
  
  private applyGreaterThan(actual: string | number | null | undefined, expected: string | string[] | number): FilterResult {
    const actualNum = typeof actual === 'number' ? actual : parseFloat(String(actual))
    const expectedNum = typeof expected === 'number' ? expected : parseFloat(String(expected))
    
    if (isNaN(actualNum) || isNaN(expectedNum)) {
      return {
        passed: false,
        reason: 'Cannot compare non-numeric values'
      }
    }
    
    const passed = actualNum > expectedNum
    
    return {
      passed,
      reason: passed ? `${actualNum} > ${expectedNum}` : `${actualNum} <= ${expectedNum}`
    }
  }
  
  private applyLessThan(actual: string | number | null | undefined, expected: string | string[] | number): FilterResult {
    const actualNum = typeof actual === 'number' ? actual : parseFloat(String(actual))
    const expectedNum = typeof expected === 'number' ? expected : parseFloat(String(expected))
    
    if (isNaN(actualNum) || isNaN(expectedNum)) {
      return {
        passed: false,
        reason: 'Cannot compare non-numeric values'
      }
    }
    
    const passed = actualNum < expectedNum
    
    return {
      passed,
      reason: passed ? `${actualNum} < ${expectedNum}` : `${actualNum} >= ${expectedNum}`
    }
  }
  
  // ============================================================================
  // HELPERS
  // ============================================================================
  
  private normalizeValue(value: string | number | null | undefined): string | null {
    if (value === null || value === undefined) {
      return null
    }
    
    return String(value)
  }
  
  private toComparableString(value: string | string[] | number): string {
    if (Array.isArray(value)) {
      return value[0] || ''
    }
    
    return String(value)
  }
  
  private toArray(value: string | string[] | number): string[] {
    if (Array.isArray(value)) {
      return value
    }
    
    return [String(value)]
  }
}

// Singleton instance
export const filterEngine = new FilterEngine()
