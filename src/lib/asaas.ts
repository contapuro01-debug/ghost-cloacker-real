/**
 * Asaas Payment Gateway Client
 * API Documentation: https://docs.asaas.com/
 */

// Decodificar chave Base64 para evitar problemas com $ no .env
const getAsaasApiKey = (): string => {
  const base64Key = process.env.ASAAS_API_KEY_PROD_BASE64;
  
  if (!base64Key) {
    throw new Error('ASAAS_API_KEY_PROD_BASE64 not configured');
  }
  
  // Decodificar Base64
  const decoded = Buffer.from(base64Key, 'base64').toString('utf-8').trim();
  
  // DEBUG: Log temporário para verificar formato completo
  console.log('[ASAAS] Decoded key length:', decoded.length);
  console.log('[ASAAS] Decoded key starts with:', decoded.substring(0, 15));
  console.log('[ASAAS] Has colon separator?', decoded.includes(':'));
  console.log('[ASAAS] Key parts count:', decoded.split(':').length);
  
  return decoded;
};

function getAsaasConfig() {
  const ASAAS_API_URL = process.env.ASAAS_ENV === 'production'
    ? 'https://api.asaas.com/v3'
    : 'https://sandbox.asaas.com/api/v3';

  const ASAAS_API_KEY = process.env.ASAAS_ENV === 'production'
    ? getAsaasApiKey()
    : process.env.ASAAS_API_KEY_SANDBOX;

  return { ASAAS_API_URL, ASAAS_API_KEY };
}

export interface AsaasCustomer {
  id: string;
  name: string;
  email: string;
  cpfCnpj?: string;
  phone?: string;
}

export interface AsaasPayment {
  id: string;
  status: 'PENDING' | 'RECEIVED' | 'CONFIRMED' | 'OVERDUE' | 'REFUNDED' | 'RECEIVED_IN_CASH' | 'REFUND_REQUESTED' | 'CHARGEBACK_REQUESTED' | 'CHARGEBACK_DISPUTE' | 'AWAITING_CHARGEBACK_REVERSAL' | 'DUNNING_REQUESTED' | 'DUNNING_RECEIVED' | 'AWAITING_RISK_ANALYSIS';
  value: number;
  netValue: number;
  dueDate: string;
  customer: string;
  billingType: 'PIX' | 'BOLETO' | 'CREDIT_CARD';
  pixTransaction?: {
    qrCode: {
      encodedImage: string;
      payload: string;
      expirationDate: string;
    };
  };
  invoiceUrl: string;
}

export class AsaasClient {
  private apiKey: string;
  private baseUrl: string;

  constructor() {
    const { ASAAS_API_KEY, ASAAS_API_URL } = getAsaasConfig();
    
    if (!ASAAS_API_KEY) {
      throw new Error('ASAAS_API_KEY não configurada. Configure ASAAS_API_KEY_SANDBOX ou ASAAS_API_KEY_PROD no .env');
    }
    this.apiKey = ASAAS_API_KEY;
    this.baseUrl = ASAAS_API_URL;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'access_token': this.apiKey,
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Asaas API Error:', {
        status: response.status,
        statusText: response.statusText,
        error: errorData,
      });
      throw new Error(
        errorData.errors?.[0]?.description || 
        `Asaas API error: ${response.statusText}`
      );
    }

    return response.json();
  }

  /**
   * Criar ou buscar cliente
   */
  async getOrCreateCustomer(data: {
    name: string;
    email: string;
    cpfCnpj?: string;
    phone?: string;
  }): Promise<AsaasCustomer> {
    // Buscar por email primeiro
    const searchResult = await this.request<{ data: AsaasCustomer[] }>(
      `/customers?email=${encodeURIComponent(data.email)}`
    );

    if (searchResult.data && searchResult.data.length > 0) {
      const existingCustomer = searchResult.data[0];
      
      // Se o cliente já existe MAS não tem CPF, atualizar
      if (data.cpfCnpj && !existingCustomer.cpfCnpj) {
        return this.request<AsaasCustomer>(`/customers/${existingCustomer.id}`, {
          method: 'POST',
          body: JSON.stringify({
            name: data.name,
            email: data.email,
            cpfCnpj: data.cpfCnpj,
            phone: data.phone,
          }),
        });
      }
      
      return existingCustomer;
    }

    // Criar novo cliente
    return this.request<AsaasCustomer>('/customers', {
      method: 'POST',
      body: JSON.stringify({
        name: data.name,
        email: data.email,
        cpfCnpj: data.cpfCnpj,
        phone: data.phone,
      }),
    });
  }

  /**
   * Criar cobrança PIX
   */
  async createPixPayment(data: {
    customerId: string;
    value: number;
    description: string;
    externalReference?: string;
  }): Promise<AsaasPayment> {
    return this.request<AsaasPayment>('/payments', {
      method: 'POST',
      body: JSON.stringify({
        customer: data.customerId,
        billingType: 'PIX',
        value: data.value,
        dueDate: new Date().toISOString().split('T')[0], // Hoje
        description: data.description,
        externalReference: data.externalReference,
      }),
    });
  }

  /**
   * Gerar QR Code PIX
   */
  async getPixQrCode(paymentId: string): Promise<{
    encodedImage: string;
    payload: string;
    expirationDate: string;
  }> {
    const response = await this.request<{
      encodedImage: string;
      payload: string;
      expirationDate: string;
    }>(`/payments/${paymentId}/pixQrCode`);

    return response;
  }

  /**
   * Verificar status do pagamento
   */
  async getPaymentStatus(paymentId: string): Promise<AsaasPayment> {
    return this.request<AsaasPayment>(`/payments/${paymentId}`);
  }

  /**
   * Cancelar cobrança
   */
  async cancelPayment(paymentId: string): Promise<{ deleted: boolean }> {
    return this.request<{ deleted: boolean }>(`/payments/${paymentId}`, {
      method: 'DELETE',
    });
  }
}

// Lazy instantiation - only creates client when actually used
let asaasInstance: AsaasClient | null = null;

export function getAsaasClient(): AsaasClient {
  if (!asaasInstance) {
    asaasInstance = new AsaasClient();
  }
  return asaasInstance;
}

// For backwards compatibility
export const asaas = {
  get client() {
    return getAsaasClient();
  },
  getOrCreateCustomer: (...args: Parameters<AsaasClient['getOrCreateCustomer']>) => 
    getAsaasClient().getOrCreateCustomer(...args),
  createPixPayment: (...args: Parameters<AsaasClient['createPixPayment']>) => 
    getAsaasClient().createPixPayment(...args),
  getPixQrCode: (...args: Parameters<AsaasClient['getPixQrCode']>) => 
    getAsaasClient().getPixQrCode(...args),
  getPaymentStatus: (...args: Parameters<AsaasClient['getPaymentStatus']>) => 
    getAsaasClient().getPaymentStatus(...args),
  cancelPayment: (...args: Parameters<AsaasClient['cancelPayment']>) => 
    getAsaasClient().cancelPayment(...args),
};