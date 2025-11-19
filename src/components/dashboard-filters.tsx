"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar, Zap } from "lucide-react"
import type { Campaign } from "@/types/campaign"

interface DashboardFiltersProps {
  campaigns: Campaign[]
  selectedCampaign: string
  selectedDateRange: string
  onCampaignChange: (value: string) => void
  onDateRangeChange: (value: string) => void
}

export function DashboardFilters({
  campaigns,
  selectedCampaign,
  selectedDateRange,
  onCampaignChange,
  onDateRangeChange,
}: DashboardFiltersProps) {
  return (
    <Card className="border-slate-700 bg-slate-800/50 backdrop-blur">
      <CardContent className="py-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
          {/* Filtro por Campanha - Compacto */}
          <div className="flex-1 sm:max-w-[280px]">
            <Select value={selectedCampaign} onValueChange={onCampaignChange}>
              <SelectTrigger className="h-9 w-full bg-slate-900/50 border-slate-600 text-white text-sm">
                <Zap className="h-3.5 w-3.5 mr-2" />
                <SelectValue placeholder="Selecione uma campanha" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">📊 Todas as Campanhas</SelectItem>
                {campaigns.map((campaign) => (
                  <SelectItem key={campaign.id} value={campaign.id}>
                    {campaign.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Filtro por Período - EXPANDIDO com mais opções */}
          <div className="sm:w-[200px]">
            <Select value={selectedDateRange} onValueChange={onDateRangeChange}>
              <SelectTrigger className="h-9 w-full bg-slate-900/50 border-slate-600 text-white text-sm">
                <Calendar className="h-3.5 w-3.5 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">📅 Hoje</SelectItem>
                <SelectItem value="3">📅 Últimos 3 dias</SelectItem>
                <SelectItem value="7">📅 Últimos 7 dias</SelectItem>
                <SelectItem value="15">📅 Últimos 15 dias</SelectItem>
                <SelectItem value="30">📅 Últimos 30 dias</SelectItem>
                <SelectItem value="60">📅 Últimos 60 dias</SelectItem>
                <SelectItem value="90">📅 Últimos 90 dias</SelectItem>
                <SelectItem value="180">📅 Últimos 6 meses</SelectItem>
                <SelectItem value="365">📅 Último ano</SelectItem>
                <SelectItem value="all">📅 Todo período</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          {/* Info do filtro ativo - Compacta */}
          {(selectedCampaign !== "all" || selectedDateRange !== "30") && (
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="hidden sm:inline">🔍</span>
              {selectedCampaign !== "all" && (
                <span className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded text-xs">
                  {campaigns.find(c => c.id === selectedCampaign)?.name || "Campanha"}
                </span>
              )}
              {selectedDateRange !== "30" && (
                <span className="px-2 py-1 bg-purple-500/20 text-purple-400 rounded text-xs">
                  {selectedDateRange === "all" ? "Todo período" : selectedDateRange === "365" ? "1 ano" : selectedDateRange === "180" ? "6 meses" : `${selectedDateRange}d`}
                </span>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}