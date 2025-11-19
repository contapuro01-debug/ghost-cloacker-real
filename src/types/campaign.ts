// TIPO CENTRAL DE CAMPANHA - USAR EM TODO O PROJETO
export interface Campaign {
  id: string
  name: string
  slug: string
  safe_page_url: string
  offer_page_url: string
  custom_domain: string | null
  countries: string[]
  languages: string[]
  devices: string[]
  traffic_sources: string[]
  is_active: boolean
  total_clicks: number
  bot_clicks: number
  real_clicks: number
  conversions: number
  created_at: string
  updated_at: string
  // Campos opcionais para compatibilidade
  tags?: string[]
  group_name?: string
  offer_name?: string
  notes?: string
  // Pixels & Tracking
  meta_pixel_id?: string
  meta_access_token?: string
  tiktok_pixel_id?: string
  tiktok_access_token?: string
  google_ads_id?: string
  google_conversion_label?: string
}