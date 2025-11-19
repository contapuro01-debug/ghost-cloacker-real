"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Textarea } from "@/components/ui/textarea"
import { CheckCircle2, Copy, Sparkles, X, AlertCircle, Crown, Infinity, Loader2 } from "lucide-react"
import type { Campaign } from "@/types/campaign"
import { useSubscriptionLimits } from "@/hooks/use-subscription-limits"
import { UpgradeModal } from "@/components/upgrade-modal"

interface PlatformUTMTemplate {
  name: string
  description: string
  macros: string
}

const PLATFORM_INFO: Record<string, PlatformUTMTemplate> = {
  tiktok: {
    name: "TikTok Ads",
    description: "Template otimizado para TikTok Ads com rastreamento de campanha, grupo de anúncios e criativo",
    macros: "Macros TikTok: {{campaign.name}}, {{adgroup.name}}, {{creative.id}}",
  },
  facebook: {
    name: "Meta Ads (Facebook/Instagram)",
    description: "Template otimizado para Meta Ads com rastreamento completo de campanha, conjunto e anúncio",
    macros: "Macros Meta: {{campaign.name}}, {{adset.name}}, {{ad.name}}",
  },
  google: {
    name: "Google Ads",
    description: "Template otimizado para Google Ads com ValueTrack parameters",
    macros: "Macros Google: {campaignid}, {adgroupid}, {keyword}",
  },
  instagram: {
    name: "Instagram Ads",
    description: "Template específico para Instagram Ads",
    macros: "Macros Instagram: {{campaign.name}}, {{adset.name}}, {{ad.name}}",
  },
  youtube: {
    name: "YouTube Ads",
    description: "Template para YouTube Ads com rastreamento de vídeo",
    macros: "Macros YouTube: {campaignid}, {creative}, {placement}",
  },
  twitter: {
    name: "Twitter/X Ads",
    description: "Template para Twitter/X Ads",
    macros: "Macros Twitter: {{campaign_name}}, {{line_item_name}}, {{creative_id}}",
  },
}

// UTM TEMPLATES PROFISSIONAIS POR PLATAFORMA
const PLATFORM_UTM_TEMPLATES: Record<string, Record<string, string>> = {
  tiktok: {
    utm_source: "tiktok",
    utm_medium: "cpc",
    utm_campaign: "{{campaign.name}}",
    utm_content: "{{adgroup.name}}",
    utm_term: "{{creative.id}}",
  },
  facebook: {
    utm_source: "facebook",
    utm_medium: "cpc",
    utm_campaign: "{{campaign.name}}",
    utm_content: "{{adset.name}}",
    utm_term: "{{ad.name}}",
  },
  instagram: {
    utm_source: "instagram",
    utm_medium: "cpc",
    utm_campaign: "{{campaign.name}}",
    utm_content: "{{adset.name}}",
    utm_term: "{{ad.name}}",
  },
  google: {
    utm_source: "google",
    utm_medium: "cpc",
    utm_campaign: "{campaignid}",
    utm_content: "{adgroupid}",
    utm_term: "{keyword}",
  },
  youtube: {
    utm_source: "youtube",
    utm_medium: "cpc",
    utm_campaign: "{campaignid}",
    utm_content: "{creative}",
    utm_term: "{placement}",
  },
  twitter: {
    utm_source: "twitter",
    utm_medium: "cpc",
    utm_campaign: "{{campaign_name}}",
    utm_content: "{{line_item_name}}",
    utm_term: "{{creative_id}}",
  },
}

interface Domain {
  id: string
  domain: string
  is_verified: boolean
}

const COUNTRIES = ["ALL", "US", "BR", "UK", "CA", "AU", "DE", "FR", "ES", "IT", "MX", "AR", "CL", "CO", "PE"]
const LANGUAGES = ["ALL", "en", "pt", "es", "fr", "de", "it"]
const DEVICES = ["ALL", "mobile", "desktop", "tablet"]
const TRAFFIC_SOURCES = ["ALL", "tiktok", "facebook", "google", "instagram", "twitter", "youtube"]

export function CampaignForm({ campaign }: { campaign?: Campaign }) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [verifiedDomains, setVerifiedDomains] = useState<Domain[]>([])
  const [showSuccess, setShowSuccess] = useState(false)
  const [generatedUrl, setGeneratedUrl] = useState("")
  const [copied, setCopied] = useState(false)
  const [newTag, setNewTag] = useState("")
  
  // Hook de limites de assinatura - estrutura corrigida
  const { limits, subscription, isLoading: limitsLoading, canCreateCampaign, refetch } = useSubscriptionLimits()
  const [showUpgradeModal, setShowUpgradeModal] = useState(false)

  // ✅ ADMIN FIX: Check if unlimited
  const isUnlimitedCampaigns = limits?.campaigns.limit === -1;
  const isAdmin = subscription?.isAdmin || subscription?.planType === 'admin';

  const [formData, setFormData] = useState<Campaign>({
    name: campaign?.name || "",
    slug: campaign?.slug || "",
    safe_page_url: campaign?.safe_page_url || "",
    offer_page_url: campaign?.offer_page_url || "",
    custom_domain: campaign?.custom_domain || null,
    countries: campaign?.countries || [],
    languages: campaign?.languages || [],
    devices: campaign?.devices || [],
    traffic_sources: campaign?.traffic_sources || [],
    is_active: campaign?.is_active ?? true,
    tags: campaign?.tags || [],
    group_name: campaign?.group_name || "",
    offer_name: campaign?.offer_name || "",
    notes: campaign?.notes || "",
    meta_pixel_id: campaign?.meta_pixel_id || "",
    meta_access_token: campaign?.meta_access_token || "",
    tiktok_pixel_id: campaign?.tiktok_pixel_id || "",
    tiktok_access_token: campaign?.tiktok_access_token || "",
    google_ads_id: campaign?.google_ads_id || "",
    google_conversion_label: campaign?.google_conversion_label || "",
  })

  useEffect(() => {
    const fetchDomains = async () => {
      try {
        const response = await fetch("/api/domains")
        if (response.ok) {
          const data = await response.json()
          const verified = data.domains?.filter((d: Domain) => d.is_verified) || []
          setVerifiedDomains(verified)
        }
      } catch (err) {
        console.error("Error fetching domains:", err)
        setVerifiedDomains([])
      }
    }
    fetchDomains()
  }, [])

  const generateSlug = () => {
    const random = Math.random().toString(36).substring(2, 10)
    setFormData({ ...formData, slug: random })
  }

  const toggleArrayItem = (array: string[], item: string) => {
    if (item === "ALL") {
      return array.includes("ALL") ? [] : ["ALL"]
    }

    const filtered = array.filter((i) => i !== "ALL")

    if (filtered.includes(item)) {
      return filtered.filter((i) => i !== item)
    }
    return [...filtered, item]
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // 🆕 NOVO: Verificar limites antes de criar (não aplicar para edição)
    if (!campaign?.id && !canCreateCampaign) {
      setShowUpgradeModal(true)
      return
    }
    
    setIsLoading(true)
    setError(null)

    try {
      const method = campaign?.id ? "PUT" : "POST"
      const response = await fetch("/api/campaigns", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          id: campaign?.id,
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || "Falha ao salvar campanha")
      }

      const { campaign: savedCampaign } = await response.json()

      const baseUrl = savedCampaign.custom_domain
        ? `https://${savedCampaign.custom_domain}`
        : "https://ghostlayer.vercel.app"

      const simpleUrl = `${baseUrl}/c/${savedCampaign.slug}`
      setGeneratedUrl(simpleUrl)
      setShowSuccess(true)

      setTimeout(() => {
        router.push("/dashboard/campaigns")
        router.refresh()
      }, 8000)
    } catch (err) {
      console.error("Error saving campaign:", err)
      setError(err instanceof Error ? err.message : "Ocorreu um erro ao salvar a campanha")
    } finally {
      setIsLoading(false)
    }
  }

  const copyUrl = (url: string) => {
    navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const addTag = () => {
    if (newTag.trim() && !formData.tags?.includes(newTag.trim())) {
      setFormData({
        ...formData,
        tags: [...(formData.tags || []), newTag.trim()],
      })
      setNewTag("")
    }
  }

  const removeTag = (tagToRemove: string) => {
    setFormData({
      ...formData,
      tags: formData.tags?.filter((tag) => tag !== tagToRemove) || [],
    })
  }

  // Renderizar alerta de limite atingido - ✅ FIXED: Skip for unlimited/admin
  if (!limitsLoading && !canCreateCampaign && !campaign?.id && !isUnlimitedCampaigns && !isAdmin) {
    return (
      <>
        <Alert className="border-red-700 bg-red-900/20">
          <AlertCircle className="h-5 w-5 text-red-500" />
          <AlertDescription className="text-red-300 ml-2">
            <div className="space-y-4">
              <p className="font-semibold text-lg">🚫 Limite de Campanhas Atingido</p>
              <p className="text-sm">
                Você atingiu o limite de <strong>{limits?.campaigns.limit} campanha(s)</strong> do seu plano atual ({subscription?.planType}).
              </p>
              <p className="text-sm">
                Para criar mais campanhas, faça upgrade para um plano superior.
              </p>
              <div className="flex gap-3 pt-2">
                <Button onClick={() => setShowUpgradeModal(true)} className="bg-primary hover:bg-primary/90">
                  <Crown className="mr-2 h-4 w-4" />
                  Fazer Upgrade
                </Button>
                <Button variant="outline" onClick={() => router.back()} className="border-red-700 text-red-300">
                  Voltar
                </Button>
              </div>
            </div>
          </AlertDescription>
        </Alert>

        <UpgradeModal
          open={showUpgradeModal}
          onClose={() => setShowUpgradeModal(false)}
          reason={`Você atingiu o limite de ${limits?.campaigns.limit} campanha(s) do plano ${subscription?.planType}. Faça upgrade para criar mais campanhas.`}
          currentPlan={subscription?.planType || "free"}
        />
      </>
    )
  }

  if (showSuccess && generatedUrl) {
    const platform = formData.traffic_sources[0]?.toLowerCase() || "tiktok"
    const platformInfo = PLATFORM_INFO[platform] || PLATFORM_INFO.tiktok
    
    // Gerar URL com UTMs profissionais baseadas na plataforma
    const utmTemplate = PLATFORM_UTM_TEMPLATES[platform] || PLATFORM_UTM_TEMPLATES.tiktok
    const urlWithUtms = new URL(generatedUrl)
    
    // Adicionar parâmetros UTM do template
    Object.entries(utmTemplate).forEach(([key, value]) => {
      urlWithUtms.searchParams.set(key, value)
    })
    
    const professionalUrl = urlWithUtms.toString()

    return (
      <div className="space-y-6">
        <Alert className="border-green-700 bg-green-900/20">
          <CheckCircle2 className="h-5 w-5 text-green-500" />
          <AlertDescription className="text-green-400 ml-2">
            <div className="space-y-4">
              <p className="font-semibold text-lg">✅ Campanha criada com sucesso!</p>

              <div className="space-y-2">
                <p className="text-sm font-medium">URL Base da Campanha:</p>
                <div className="flex gap-2 items-center bg-slate-900/50 p-3 rounded-lg">
                  <code className="text-white font-mono text-sm flex-1 break-all">{generatedUrl}</code>
                  <Button
                    onClick={() => copyUrl(generatedUrl)}
                    size="sm"
                    className="bg-green-600 hover:bg-green-700 shrink-0"
                  >
                    {copied ? <CheckCircle2 className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-yellow-400" />
                  <p className="text-sm font-medium">URL com UTMs Profissionais ({platformInfo.name}):</p>
                </div>
                <div className="flex gap-2 items-center bg-slate-900/50 p-3 rounded-lg">
                  <code className="text-green-400 font-mono text-xs flex-1 break-all">{professionalUrl}</code>
                  <Button
                    onClick={() => copyUrl(professionalUrl)}
                    size="sm"
                    className="bg-blue-600 hover:bg-blue-700 shrink-0"
                  >
                    {copied ? <CheckCircle2 className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              <div className="bg-blue-900/20 border border-blue-700 rounded-lg p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-yellow-400" />
                  <p className="text-sm font-medium text-blue-200">Template Detectado: {platformInfo.name}</p>
                </div>
                <p className="text-xs text-slate-300">💡 {platformInfo.description}</p>
                <p className="text-xs text-slate-400">📊 {platformInfo.macros}</p>
                
                <div className="mt-3 pt-3 border-t border-blue-700/50">
                  <p className="text-xs font-medium text-blue-200 mb-2">Parâmetros UTM Gerados:</p>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-slate-900/50 p-2 rounded">
                      <span className="text-slate-400">utm_source:</span>
                      <span className="text-green-400 ml-1">{utmTemplate.utm_source}</span>
                    </div>
                    <div className="bg-slate-900/50 p-2 rounded">
                      <span className="text-slate-400">utm_medium:</span>
                      <span className="text-green-400 ml-1">{utmTemplate.utm_medium}</span>
                    </div>
                    <div className="bg-slate-900/50 p-2 rounded">
                      <span className="text-slate-400">utm_campaign:</span>
                      <span className="text-green-400 ml-1">{utmTemplate.utm_campaign}</span>
                    </div>
                    <div className="bg-slate-900/50 p-2 rounded">
                      <span className="text-slate-400">utm_content:</span>
                      <span className="text-green-400 ml-1">{utmTemplate.utm_content}</span>
                    </div>
                    <div className="bg-slate-900/50 p-2 rounded col-span-2">
                      <span className="text-slate-400">utm_term:</span>
                      <span className="text-green-400 ml-1">{utmTemplate.utm_term}</span>
                    </div>
                  </div>
                </div>
              </div>

              <Alert className="border-yellow-700 bg-yellow-900/20">
                <AlertDescription className="text-yellow-200 text-sm">
                  ⚠️ <strong>Importante:</strong> Copie a URL com UTMs profissionais e cole diretamente na plataforma de anúncios.
                  As macros serão substituídas automaticamente pela plataforma durante a veiculação dos anúncios.
                </AlertDescription>
              </Alert>

              <p className="text-sm text-slate-300 mt-4">Redirecionando para o dashboard em 8 segundos...</p>
            </div>
          </AlertDescription>
        </Alert>
      </div>
    )
  }

  return (
    <>
      {/* Badge de uso de campanhas - ✅ FIXED: Show unlimited badge for admin */}
      {limits && !campaign?.id && (
        <Alert className={`mb-6 ${
          isUnlimitedCampaigns || isAdmin
            ? 'border-yellow-700 bg-yellow-900/20'
            : limits.campaigns.remaining === 0 
              ? 'border-red-700 bg-red-900/20' 
              : 'border-blue-700 bg-blue-900/20'
        }`}>
          <AlertDescription>
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                {isUnlimitedCampaigns || isAdmin ? (
                  <>
                    <p className="text-sm font-medium text-foreground flex items-center gap-2">
                      <Crown className="h-4 w-4 text-yellow-400" />
                      Campanhas: <strong>{limits.campaigns.current}</strong> de <strong className="flex items-center gap-1">
                        <Infinity className="h-4 w-4" /> Ilimitadas
                      </strong>
                    </p>
                    <p className="text-xs text-muted-foreground">
                      ✨ Você tem acesso ilimitado a campanhas (Plano {subscription?.planType})
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-sm font-medium text-foreground">
                      Campanhas: <strong>{limits.campaigns.current}</strong> de <strong>{limits.campaigns.limit}</strong>
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {limits.campaigns.remaining > 0 
                        ? `Você pode criar mais ${limits.campaigns.remaining} campanha(s)`
                        : "Limite atingido - Faça upgrade para criar mais campanhas"}
                    </p>
                  </>
                )}
              </div>
              {!isUnlimitedCampaigns && !isAdmin && limits.campaigns.remaining === 0 && (
                <Button size="sm" onClick={() => setShowUpgradeModal(true)} className="bg-primary hover:bg-primary/90">
                  <Crown className="mr-2 h-4 w-4" />
                  Upgrade
                </Button>
              )}
            </div>
          </AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        <Card className="border-slate-700 bg-slate-800/50">
          <CardHeader>
            <CardTitle className="text-white text-2xl">Informações Básicas</CardTitle>
            <CardDescription className="text-slate-400 text-base">Configure os detalhes da sua campanha</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-2">
              <Label htmlFor="name" className="text-slate-200">
                Nome da Campanha
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Minha Campanha TikTok"
                required
                className="bg-slate-900/50 border-slate-600 text-white"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="slug" className="text-slate-200">
                Slug da URL
              </Label>
              <div className="flex gap-2">
                <Input
                  id="slug"
                  value={formData.slug}
                  onChange={(e) =>
                    setFormData({ ...formData, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "") })
                  }
                  placeholder="minha-campanha"
                  required
                  className="bg-slate-900/50 border-slate-600 text-white"
                />
                <Button
                  type="button"
                  onClick={generateSlug}
                  variant="outline"
                  className="border-slate-600 text-slate-200 bg-transparent"
                >
                  Gerar
                </Button>
              </div>
              <p className="text-xs text-slate-400">
                URL da campanha:{" "}
                <code className="text-blue-400">
                  {formData.custom_domain ? `https://${formData.custom_domain}` : "https://ghostckr.vercel.app"}/c/
                  {formData.slug || "slug"}
                </code>
              </p>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="safe_page_url" className="text-slate-200">
                URL da Página Segura
              </Label>
              <Input
                id="safe_page_url"
                type="url"
                value={formData.safe_page_url}
                onChange={(e) => setFormData({ ...formData, safe_page_url: e.target.value })}
                placeholder="https://exemplo.com/pagina-segura"
                required
                className="bg-slate-900/50 border-slate-600 text-white"
              />
              <p className="text-xs text-slate-400">Bots serão redirecionados para aqui</p>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="offer_page_url" className="text-slate-200">
                URL da Página de Oferta
              </Label>
              <Input
                id="offer_page_url"
                type="url"
                value={formData.offer_page_url}
                onChange={(e) => setFormData({ ...formData, offer_page_url: e.target.value })}
                placeholder="https://exemplo.com/oferta"
                required
                className="bg-slate-900/50 border-slate-600 text-white"
              />
              <p className="text-xs text-slate-400">Usuários reais serão redirecionados para aqui</p>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="custom_domain" className="text-slate-200">
                Domínio Personalizado (Opcional)
              </Label>
              {verifiedDomains.length > 0 ? (
                <Select
                  value={formData.custom_domain || "system"}
                  onValueChange={(value) =>
                    setFormData({ ...formData, custom_domain: value === "system" ? null : value })
                  }
                >
                  <SelectTrigger className="bg-slate-900/50 border-slate-600 text-white">
                    <SelectValue placeholder="Usar domínio do sistema" />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700">
                    <SelectItem value="system" className="text-slate-200">
                      Usar domínio do sistema
                    </SelectItem>
                    {verifiedDomains.map((domain) => (
                      <SelectItem key={domain.id} value={domain.domain} className="text-slate-200">
                        {domain.domain}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <div className="bg-slate-900/50 border border-slate-600 rounded-lg p-3">
                  <p className="text-sm text-slate-400">
                    Nenhum domínio verificado.{" "}
                    <a href="/dashboard/domains" className="text-blue-400 hover:underline">
                      Adicione um domínio
                    </a>{" "}
                    primeiro.
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="is_active" className="text-slate-200">
                  Status da Campanha
                </Label>
                <p className="text-xs text-slate-400">Ativar ou desativar esta campanha</p>
              </div>
              <Switch
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-700 bg-slate-800/50">
          <CardHeader>
            <CardTitle className="text-white text-2xl">Segmentação</CardTitle>
            <CardDescription className="text-slate-400 text-base">
              Configure a filtragem de tráfego (selecione "ALL" para permitir todos)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* ✅ NOVO: Alerta de Configuração de Filtros */}
            <Alert className="border-yellow-700 bg-yellow-900/20">
              <AlertCircle className="h-5 w-5 text-yellow-400" />
              <AlertDescription className="text-yellow-200 text-sm ml-2">
                <div className="space-y-2">
                  <p className="font-semibold">⚠️ IMPORTANTE: Como os Filtros Funcionam</p>
                  <ul className="text-xs space-y-1 list-disc list-inside">
                    <li><strong>"ALL"</strong> ou <strong>nenhum selecionado</strong> = Aceita TODOS</li>
                    <li><strong>Valores específicos</strong> = Bloqueia quem NÃO corresponder</li>
                  </ul>
                  <p className="text-xs mt-2">
                    <strong>Exemplo:</strong> Se selecionar apenas "tiktok" em Traffic Sources, sua URL DEVE ter <code className="bg-yellow-900/40 px-1 rounded">?utm_source=tiktok</code>, caso contrário usuários reais serão bloqueados!
                  </p>
                  <p className="text-xs mt-2">
                    💡 <strong>Recomendação:</strong> Use "ALL" em Traffic Sources para máxima conversão, a menos que precise filtrar especificamente.
                  </p>
                </div>
              </AlertDescription>
            </Alert>

            <div className="grid gap-2">
              <Label className="text-slate-200">Países</Label>
              <div className="flex flex-wrap gap-2">
                {COUNTRIES.map((country) => (
                  <Badge
                    key={country}
                    variant={formData.countries.includes(country) ? "default" : "outline"}
                    className="cursor-pointer"
                    onClick={() =>
                      setFormData({
                        ...formData,
                        countries: toggleArrayItem(formData.countries, country),
                      })
                    }
                  >
                    {country === "ALL" ? "Todos" : country}
                  </Badge>
                ))}
              </div>
              <p className="text-xs text-slate-400">
                {formData.countries.includes("ALL") || formData.countries.length === 0
                  ? "Aceitando tráfego de todos os países"
                  : `Aceitando apenas: ${formData.countries.join(", ")}`}
              </p>
            </div>

            <div className="grid gap-2">
              <Label className="text-slate-200">Idiomas</Label>
              <div className="flex flex-wrap gap-2">
                {LANGUAGES.map((lang) => (
                  <Badge
                    key={lang}
                    variant={formData.languages.includes(lang) ? "default" : "outline"}
                    className="cursor-pointer"
                    onClick={() =>
                      setFormData({
                        ...formData,
                        languages: toggleArrayItem(formData.languages, lang),
                      })
                    }
                  >
                    {lang === "ALL" ? "Todos" : lang}
                  </Badge>
                ))}
              </div>
              <p className="text-xs text-slate-400">
                {formData.languages.includes("ALL") || formData.languages.length === 0
                  ? "Aceitando todos os idiomas"
                  : `Aceitando apenas: ${formData.languages.join(", ")}`}
              </p>
            </div>

            <div className="grid gap-2">
              <Label className="text-slate-200">Dispositivos</Label>
              <div className="flex flex-wrap gap-2">
                {DEVICES.map((device) => (
                  <Badge
                    key={device}
                    variant={formData.devices.includes(device) ? "default" : "outline"}
                    className="cursor-pointer capitalize"
                    onClick={() =>
                      setFormData({
                        ...formData,
                        devices: toggleArrayItem(formData.devices, device),
                      })
                    }
                  >
                    {device === "ALL" ? "Todos" : device}
                  </Badge>
                ))}
              </div>
              <p className="text-xs text-slate-400">
                {formData.devices.includes("ALL") || formData.devices.length === 0
                  ? "Aceitando todos os dispositivos"
                  : `Aceitando apenas: ${formData.devices.join(", ")}`}
              </p>
            </div>

            <div className="grid gap-2">
              <Label className="text-slate-200 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-yellow-400" />
                Fontes de Tráfego (define UTMs automáticas)
              </Label>
              <div className="flex flex-wrap gap-2">
                {TRAFFIC_SOURCES.map((source) => (
                  <Badge
                    key={source}
                    variant={formData.traffic_sources.includes(source) ? "default" : "outline"}
                    className="cursor-pointer capitalize"
                    onClick={() =>
                      setFormData({
                        ...formData,
                        traffic_sources: toggleArrayItem(formData.traffic_sources, source),
                      })
                    }
                  >
                    {source === "ALL" ? "Todos" : source}
                  </Badge>
                ))}
              </div>
              <p className="text-xs text-slate-400">
                {formData.traffic_sources.includes("ALL") || formData.traffic_sources.length === 0
                  ? "Aceitando tráfego de todas as fontes"
                  : `Aceitando apenas: ${formData.traffic_sources.join(", ")}`}
              </p>
              <p className="text-xs text-blue-400">
                💡 A primeira fonte selecionada será usada para gerar UTMs profissionais automaticamente
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-700 bg-slate-800/50">
          <CardHeader>
            <CardTitle className="text-white text-2xl">Organização</CardTitle>
            <CardDescription className="text-slate-400 text-base">
              Organize suas campanhas com tags, grupos e ofertas
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-2">
              <Label htmlFor="group_name" className="text-slate-200">
                Nome do Grupo
              </Label>
              <Input
                id="group_name"
                value={formData.group_name}
                onChange={(e) => setFormData({ ...formData, group_name: e.target.value })}
                placeholder="Ex: Campanhas TikTok Q1 2024"
                className="bg-slate-900/50 border-slate-600 text-white"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="offer_name" className="text-slate-200">
                Nome da Oferta
              </Label>
              <Input
                id="offer_name"
                value={formData.offer_name}
                onChange={(e) => setFormData({ ...formData, offer_name: e.target.value })}
                placeholder="Ex: Produto X - Promoção Verão"
                className="bg-slate-900/50 border-slate-600 text-white"
              />
            </div>

            <div className="grid gap-2">
              <Label className="text-slate-200">Tags</Label>
              <div className="flex gap-2">
                <Input
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addTag())}
                  placeholder="Adicionar tag..."
                  className="bg-slate-900/50 border-slate-600 text-white"
                />
                <Button
                  type="button"
                  onClick={addTag}
                  variant="outline"
                  className="border-slate-600 text-slate-200 bg-transparent"
                >
                  Adicionar
                </Button>
              </div>
              {formData.tags && formData.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {formData.tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="bg-blue-900/50 text-blue-200">
                      {tag}
                      <button type="button" onClick={() => removeTag(tag)} className="ml-2 hover:text-red-400">
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="notes" className="text-slate-200">
                Notas
              </Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Anotações sobre esta campanha..."
                className="bg-slate-900/50 border-slate-600 text-white min-h-[80px]"
              />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-700 bg-slate-800/50">
          <CardHeader>
            <CardTitle className="text-white text-2xl flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-yellow-400" />
              Pixels & Tracking Avançado
            </CardTitle>
            <CardDescription className="text-slate-400 text-base">
              Configure pixels para alimentar os algoritmos das plataformas de anúncios
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-slate-200">Meta Pixel (Facebook/Instagram)</h3>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="meta_pixel_id" className="text-slate-200">
                    Pixel ID
                  </Label>
                  <Input
                    id="meta_pixel_id"
                    value={formData.meta_pixel_id}
                    onChange={(e) => setFormData({ ...formData, meta_pixel_id: e.target.value })}
                    placeholder="123456789012345"
                    className="bg-slate-900/50 border-slate-600 text-white"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="meta_access_token" className="text-slate-200">
                    Access Token (Conversions API)
                  </Label>
                  <Input
                    id="meta_access_token"
                    type="password"
                    value={formData.meta_access_token}
                    onChange={(e) => setFormData({ ...formData, meta_access_token: e.target.value })}
                    placeholder="EAAxxxxx..."
                    className="bg-slate-900/50 border-slate-600 text-white"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-medium text-slate-200">TikTok Pixel</h3>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="tiktok_pixel_id" className="text-slate-200">
                    Pixel ID
                  </Label>
                  <Input
                    id="tiktok_pixel_id"
                    value={formData.tiktok_pixel_id}
                    onChange={(e) => setFormData({ ...formData, tiktok_pixel_id: e.target.value })}
                    placeholder="C9XXXXXXXXXXXXX"
                    className="bg-slate-900/50 border-slate-600 text-white"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="tiktok_access_token" className="text-slate-200">
                    Access Token (Events API)
                  </Label>
                  <Input
                    id="tiktok_access_token"
                    type="password"
                    value={formData.tiktok_access_token}
                    onChange={(e) => setFormData({ ...formData, tiktok_access_token: e.target.value })}
                    placeholder="xxxxx..."
                    className="bg-slate-900/50 border-slate-600 text-white"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-medium text-slate-200">Google Ads</h3>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="google_ads_id" className="text-slate-200">
                    Conversion ID
                  </Label>
                  <Input
                    id="google_ads_id"
                    value={formData.google_ads_id}
                    onChange={(e) => setFormData({ ...formData, google_ads_id: e.target.value })}
                    placeholder="AW-123456789"
                    className="bg-slate-900/50 border-slate-600 text-white"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="google_conversion_label" className="text-slate-200">
                    Conversion Label
                  </Label>
                  <Input
                    id="google_conversion_label"
                    value={formData.google_conversion_label}
                    onChange={(e) => setFormData({ ...formData, google_conversion_label: e.target.value })}
                    placeholder="AbCdEfGhIjKlMnOp"
                    className="bg-slate-900/50 border-slate-600 text-white"
                  />
                </div>
              </div>
            </div>

            <Alert className="border-blue-700 bg-blue-900/20">
              <AlertDescription className="text-blue-200 text-sm">
                💡 Os pixels serão disparados automaticamente antes do redirecionamento, alimentando os algoritmos das
                plataformas com dados de conversão para otimizar suas campanhas.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>

        {error && (
          <div className="p-4 bg-red-900/20 border border-red-700 rounded-lg">
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        {/* NOVO: Botões de ação em destaque */}
        <div className="sticky bottom-4 z-10 bg-gradient-to-t from-slate-900 via-slate-900/95 to-transparent pt-8 pb-4">
          <Card className="border-2 border-primary/30 bg-slate-800/90 backdrop-blur shadow-2xl">
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                <div className="text-center sm:text-left">
                  <p className="text-sm text-slate-400">
                    {campaign?.id ? "Atualize sua campanha para aplicar as alterações" : "Crie sua campanha e comece a proteger seu tráfego"}
                  </p>
                </div>
                <div className="flex gap-3 w-full sm:w-auto">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.back()}
                    className="border-slate-600 text-slate-200 hover:bg-slate-700 flex-1 sm:flex-none h-12 text-base"
                  >
                    Cancelar
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={isLoading || (!campaign?.id && !canCreateCampaign && !isUnlimitedCampaigns && !isAdmin)} 
                    className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg shadow-blue-900/50 flex-1 sm:flex-none h-12 text-base font-bold px-8"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        {campaign?.id ? "Atualizando..." : "Criando..."}
                      </>
                    ) : (
                      <>
                        {campaign?.id ? (
                          <>
                            <CheckCircle2 className="mr-2 h-5 w-5" />
                            Atualizar Campanha
                          </>
                        ) : (
                          <>
                            <Sparkles className="mr-2 h-5 w-5" />
                            Criar Campanha
                          </>
                        )}
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </form>

      <UpgradeModal
        open={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        reason={`Você atingiu o limite de ${limits?.campaigns.limit || 1} campanha(s) do plano ${subscription?.planType || "free"}. Faça upgrade para criar mais campanhas e expandir seu negócio.`}
        currentPlan={subscription?.planType || "free"}
      />
    </>
  )
}