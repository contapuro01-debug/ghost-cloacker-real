"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { DashboardStats } from "@/components/dashboard-stats"
import { DashboardFilters } from "@/components/dashboard-filters"
import { CampaignsTable } from "@/components/campaigns-table"
import { PerformanceChart } from "@/components/performance-chart"
import { Button } from "@/components/ui/button"
import { Plus, Crown } from "lucide-react"
import Link from "next/link"
import type { Campaign } from "@/types/campaign"

interface Click {
  created_at: string
  is_bot: boolean
  country: string
  device_type: string
  browser: string
  campaign_id: string
}

interface Subscription {
  planType: string
  planExpiresAt: string
  isAdmin: boolean
}

export default function DashboardPage() {
  const router = useRouter()
  const supabase = createClient()
  
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [clicksData, setClicksData] = useState<Click[]>([])
  const [loading, setLoading] = useState(true)
  const [subscription, setSubscription] = useState<Subscription | null>(null)
  const [subLoading, setSubLoading] = useState(true)
  
  // Estados dos filtros
  const [selectedCampaign, setSelectedCampaign] = useState<string>("all")
  const [selectedDateRange, setSelectedDateRange] = useState<string>("30")

  // Check auth and load subscription
  useEffect(() => {
    const loadUserData = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push("/auth/login")
        return
      }

      // Buscar subscription direto do Supabase (sem API)
      const { data: subData } = await supabase
        .from("user_subscriptions")
        .select("plan_type, plan_expires_at, is_admin")
        .eq("user_id", user.id)
        .single()

      if (subData) {
        setSubscription({
          planType: subData.plan_type || 'free',
          planExpiresAt: subData.plan_expires_at,
          isAdmin: subData.is_admin || false
        })
      }
      
      setSubLoading(false)
    }
    
    loadUserData()
  }, [router, supabase])

  // Load campaigns
  useEffect(() => {
    const loadCampaigns = async () => {
      const { data } = await supabase
        .from("campaigns")
        .select("*")
        .order("created_at", { ascending: false })
      
      if (data) {
        setCampaigns(data)
      }
    }
    loadCampaigns()
  }, [supabase])

  // Load clicks data with filters
  useEffect(() => {
    const loadClicksData = async () => {
      setLoading(true)
      
      const daysAgo = selectedDateRange === "all" 
        ? 365 
        : parseInt(selectedDateRange)
      
      const startDate = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString()
      
      let query = supabase
        .from("clicks")
        .select("created_at, is_bot, country, device_type, browser, campaign_id")
        .gte("created_at", startDate)
        .order("created_at", { ascending: true })
      
      if (selectedCampaign !== "all") {
        query = query.eq("campaign_id", selectedCampaign)
      }
      
      const { data } = await query
      
      if (data) {
        setClicksData(data as Click[])
      }
      
      setLoading(false)
    }
    
    loadClicksData()
  }, [supabase, selectedCampaign, selectedDateRange])

  const filteredCampaigns = selectedCampaign === "all"
    ? campaigns
    : campaigns.filter(c => c.id === selectedCampaign)

  // Formatar nome do plano
  const getPlanName = () => {
    if (!subscription) return 'Carregando...'
    if (subscription.isAdmin) return 'Admin'
    
    const planNames: Record<string, string> = {
      free: 'Free Trial',
      mensal: 'Mensal',
      trimestral: 'Trimestral',
      anual: 'Anual',
    }
    
    return planNames[subscription.planType || 'free'] || 'Free Trial'
  }

  // Formatar data de expiração
  const getExpirationDate = () => {
    if (!subscription?.planExpiresAt) return 'Não definido'
    
    const date = new Date(subscription.planExpiresAt)
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    })
  }

  return (
    <div className="space-y-6">
      {/* Header com Plano - REORGANIZADO DESKTOP */}
      <div className="flex flex-col gap-4">
        {/* Título e Descrição - Centralizados */}
        <div className="space-y-2 text-center">
          <h1 className="text-2xl font-bold text-white sm:text-3xl">Dashboard</h1>
          <p className="text-sm text-slate-400 sm:text-base">Análise completa de performance e cloaking</p>
        </div>
        
        {/* Info do Plano + Botão Nova Campanha - Desktop Layout */}
        {!subLoading && subscription && (
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Info do Plano - Esquerda no Desktop */}
            <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
              <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800/50 border border-slate-700">
                <Crown className="h-4 w-4 text-yellow-500" />
                <span className="text-sm text-slate-300">
                  Plano: <strong className="text-white">{getPlanName()}</strong>
                </span>
              </div>
              
              {!subscription.isAdmin && (
                <>
                  <div className="px-4 py-2 rounded-lg bg-slate-800/50 border border-slate-700">
                    <span className="text-sm text-slate-300">
                      Expira: <strong className="text-white">{getExpirationDate()}</strong>
                    </span>
                  </div>
                  
                  <Link href="/#pricing">
                    <Button 
                      size="sm"
                      className="bg-purple-600 hover:bg-purple-700 border-0"
                    >
                      Fazer Upgrade
                    </Button>
                  </Link>
                </>
              )}
            </div>
            
            {/* Botão Nova Campanha - Direita no Desktop */}
            <div className="flex justify-center lg:justify-end">
              <Link href="/dashboard/campaigns/new" className="w-full sm:w-auto">
                <Button className="bg-green-600 hover:bg-green-700 w-full sm:w-auto">
                  <Plus className="h-4 w-4 mr-2" />
                  Nova Campanha
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Stats Cards - MOVIDOS PARA CIMA */}
      <DashboardStats campaigns={filteredCampaigns} clicksData={clicksData} />

      {/* Filtros - MOVIDOS PARA BAIXO DOS STATS - Compactos */}
      <DashboardFilters
        campaigns={campaigns}
        selectedCampaign={selectedCampaign}
        selectedDateRange={selectedDateRange}
        onCampaignChange={setSelectedCampaign}
        onDateRangeChange={setSelectedDateRange}
      />

      {/* Campaigns Table */}
      <CampaignsTable campaigns={campaigns} />

      {/* Análise Detalhada de Cliques */}
      <PerformanceChart clicksData={clicksData} loading={loading} />
    </div>
  )
}