"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Shield, TrendingUp, MousePointerClick } from "lucide-react"
import type { Campaign } from "@/types/campaign"
import { useMemo } from "react"

interface Click {
  created_at: string
  is_bot: boolean
  campaign_id: string
}

interface DashboardStatsProps {
  campaigns: Campaign[]
  clicksData: Click[]
}

export function DashboardStats({ campaigns, clicksData }: DashboardStatsProps) {
  // 🔥 NOVO: Calcular stats dos clicksData filtrados
  const stats = useMemo(() => {
    const totalClicks = clicksData.length
    const botClicks = clicksData.filter(c => c.is_bot).length
    const realClicks = totalClicks - botClicks
    
    // Conversões vêm das campanhas
    const conversions = campaigns.reduce(
      (acc, campaign) => acc + (campaign.conversions || 0),
      0
    )
    
    return { totalClicks, botClicks, realClicks, conversions }
  }, [clicksData, campaigns])

  const botRate = stats.totalClicks > 0 ? Math.round((stats.botClicks / stats.totalClicks) * 100) : 0
  const conversionRate = stats.realClicks > 0 ? ((stats.conversions / stats.realClicks) * 100).toFixed(1) : "0.0"
  const protectionRate = 100 - botRate

  return (
    <div className="flex justify-center">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 max-w-6xl w-full">
        <Card className="border-slate-700 bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-slate-400">Total de Cliques</CardTitle>
            <MousePointerClick className="h-5 w-5 text-blue-400" />
          </CardHeader>
          <CardContent className="text-center pt-2">
            <div className="text-4xl font-bold text-white mb-1">{stats.totalClicks.toLocaleString()}</div>
            <p className="text-xs text-slate-400">Todos os acessos recebidos</p>
          </CardContent>
        </Card>

        <Card className="border-green-700/50 bg-gradient-to-br from-green-900/20 to-slate-900/50 backdrop-blur">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-slate-400">Usuários Reais</CardTitle>
            <Users className="h-5 w-5 text-green-400" />
          </CardHeader>
          <CardContent className="text-center pt-2">
            <div className="text-4xl font-bold text-green-400 mb-1">{stats.realClicks.toLocaleString()}</div>
            <p className="text-xs text-green-300/70">{protectionRate}% taxa de proteção</p>
          </CardContent>
        </Card>

        <Card className="border-red-700/50 bg-gradient-to-br from-red-900/20 to-slate-900/50 backdrop-blur">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-slate-400">Bots Bloqueados</CardTitle>
            <Shield className="h-5 w-5 text-red-400" />
          </CardHeader>
          <CardContent className="text-center pt-2">
            <div className="text-4xl font-bold text-red-400 mb-1">{stats.botClicks.toLocaleString()}</div>
            <p className="text-xs text-red-300/70">{botRate}% detectados como bots</p>
          </CardContent>
        </Card>

        <Card className="border-purple-700/50 bg-gradient-to-br from-purple-900/20 to-slate-900/50 backdrop-blur">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-slate-400">Conversões</CardTitle>
            <TrendingUp className="h-5 w-5 text-purple-400" />
          </CardHeader>
          <CardContent className="text-center pt-2">
            <div className="text-4xl font-bold text-purple-400 mb-1">{conversionRate}%</div>
            <p className="text-xs text-purple-300/70">{stats.conversions} conversões totais</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}