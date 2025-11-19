"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { LayoutDashboard, Target, BarChart3, Globe, LogOut, Menu, Zap, User, Languages, Crown, CreditCard } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { useState, useEffect } from "react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu"
import { GhostLayerLogo } from "@/components/ghostlayer-logo"
import { useSubscriptionLimits } from "@/hooks/use-subscription-limits"
import { Badge } from "@/components/ui/badge"

interface User {
  id: string
  email?: string
}

interface Profile {
  full_name?: string
  email: string
  is_admin?: boolean
}

export function DashboardNav({ user, profile }: { user: User; profile: Profile | null }) {
  const pathname = usePathname()
  const router = useRouter()
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [language, setLanguage] = useState<"pt" | "en">("pt")
  const [isBillingLoading, setIsBillingLoading] = useState(false)
  
  // Hook de limites - estrutura corrigida
  const { subscription, usage, isLoading } = useSubscriptionLimits()

  useEffect(() => {
    const savedLanguage = localStorage.getItem("language") as "pt" | "en" || "pt"
    setLanguage(savedLanguage)
  }, [])

  const handleLogout = async () => {
    setIsLoggingOut(true)
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/auth/login")
  }

  const handleLanguageChange = (lang: "pt" | "en") => {
    setLanguage(lang)
    localStorage.setItem("language", lang)
    router.refresh()
  }

  const handleBillingPortal = async () => {
    setIsBillingLoading(true)
    
    try {
      const response = await fetch('/api/stripe/portal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      })

      const data = await response.json()

      if (data.error) {
        alert(data.error)
        return
      }

      if (data.url) {
        window.open(data.url, '_blank')
      }
    } catch (error) {
      console.error('Billing portal error:', error)
      alert('Erro ao abrir portal de assinatura. Tente novamente.')
    } finally {
      setIsBillingLoading(false)
    }
  }

  const getPlanBadge = () => {
    if (subscription?.isAdmin) {
      return { label: 'ADMIN', color: 'bg-yellow-600' }
    }
    
    const planType = subscription?.planType || 'free'
    
    const planConfig = {
      free: { label: 'Free Trial', color: 'bg-slate-500' },
      mensal: { label: 'Mensal', color: 'bg-blue-500' },
      trimestral: { label: 'Trimestral', color: 'bg-purple-500' },
      anual: { label: 'Anual', color: 'bg-green-500' },
    }

    return planConfig[planType as keyof typeof planConfig] || planConfig.free
  }

  const planBadge = getPlanBadge()

  const navItems = [
    { href: "/dashboard", label: language === "pt" ? "Painel" : "Dashboard", icon: LayoutDashboard },
    { href: "/dashboard/campaigns", label: language === "pt" ? "Campanhas" : "Campaigns", icon: Target },
    { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3 },
    { href: "/dashboard/pixels", label: language === "pt" ? "Pixels & Tracking" : "Pixels & Tracking", icon: Zap },
    { href: "/dashboard/domains", label: language === "pt" ? "Domínios" : "Domains", icon: Globe },
  ]

  if (profile?.is_admin) {
    navItems.push({
      href: "/admin",
      label: "Admin",
      icon: LayoutDashboard,
    })
  }

  return (
    <nav className="border-b border-primary/20 bg-black/80 backdrop-blur-xl sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/dashboard" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <GhostLayerLogo size="sm" showTagline={true} />
            </Link>
            <div className="hidden md:flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon
                const isActive = pathname === item.href || (pathname.startsWith(item.href + "/") && item.href !== "/dashboard")
                return (
                  <Link key={item.href} href={item.href} prefetch={true}>
                    <Button
                      variant="ghost"
                      className={`gap-2 transition-all ${
                        isActive
                          ? "text-primary bg-primary/10 hover:bg-primary/20"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </Button>
                  </Link>
                )
              })}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Badge de Plano + Billing Portal */}
            {!isLoading && subscription && (
              <div className="hidden lg:flex items-center gap-2">
                <Badge className={`${planBadge.color} text-white border-0 px-3 py-1 flex items-center gap-1.5`}>
                  <Crown className="h-3 w-3" />
                  {planBadge.label}
                </Badge>
                
                {!subscription.isAdmin && subscription.planType !== 'free' && subscription.stripeCustomerId && (
                  <Button
                    onClick={handleBillingPortal}
                    disabled={isBillingLoading}
                    size="sm"
                    variant="outline"
                    className="border-primary/30 text-primary hover:bg-primary/10"
                  >
                    <CreditCard className="h-4 w-4 mr-1.5" />
                    {isBillingLoading ? 'Carregando...' : 'Gerenciar'}
                  </Button>
                )}
              </div>
            )}

            <div className="hidden md:block text-right">
              <p className="text-sm text-foreground font-medium">{profile?.full_name || (language === "pt" ? "Usuário" : "User")}</p>
              <p className="text-xs text-muted-foreground">{user.email}</p>
            </div>

            {/* Language Selector */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-muted-foreground hover:text-foreground hover:bg-muted"
                  title={language === "pt" ? "Idioma" : "Language"}
                >
                  <Languages className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-card border-border">
                <DropdownMenuItem 
                  onClick={() => handleLanguageChange("pt")}
                  className={`text-foreground cursor-pointer ${language === "pt" ? "bg-primary/10" : ""}`}
                >
                  🇧🇷 Português
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => handleLanguageChange("en")}
                  className={`text-foreground cursor-pointer ${language === "en" ? "bg-primary/10" : ""}`}
                >
                  🇺🇸 English
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-muted-foreground hover:text-foreground hover:bg-muted"
                  title={language === "pt" ? "Menu do usuário" : "User menu"}
                >
                  <User className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-card border-border w-56">
                {/* Mostrar plano no mobile */}
                {!isLoading && subscription && (
                  <div className="px-2 py-2 lg:hidden border-b border-border mb-2">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-muted-foreground">Plano Atual:</span>
                      <Badge className={`${planBadge.color} text-white border-0 text-xs`}>
                        <Crown className="h-3 w-3 mr-1" />
                        {planBadge.label}
                      </Badge>
                    </div>
                    {usage && (
                      <div className="text-xs text-muted-foreground">
                        <div>Campanhas: {usage.campaignsCount}/{subscription.maxCampaigns === -1 ? '∞' : subscription.maxCampaigns}</div>
                        <div>Cliques: {usage.clicksThisMonth}/{subscription.maxClicksPerMonth === -1 ? '∞' : subscription.maxClicksPerMonth}</div>
                      </div>
                    )}
                  </div>
                )}

                <DropdownMenuItem asChild className="text-foreground cursor-pointer">
                  <Link href="/dashboard/profile" className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    {language === "pt" ? "Meu Perfil" : "My Profile"}
                  </Link>
                </DropdownMenuItem>
                
                {!isLoading && subscription && !subscription.isAdmin && subscription.planType !== 'free' && subscription.stripeCustomerId && (
                  <DropdownMenuItem
                    onClick={handleBillingPortal}
                    disabled={isBillingLoading}
                    className="text-foreground cursor-pointer"
                  >
                    <CreditCard className="h-4 w-4 mr-2" />
                    {isBillingLoading ? 'Carregando...' : (language === "pt" ? "Gerenciar Assinatura" : "Manage Subscription")}
                  </DropdownMenuItem>
                )}
                
                <DropdownMenuSeparator className="bg-border" />
                <DropdownMenuItem
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="text-red-400 hover:text-red-300 hover:bg-red-900/20 cursor-pointer"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  {language === "pt" ? "Sair" : "Logout"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild className="md:hidden">
                <Button variant="ghost" size="icon" className="text-muted-foreground">
                  <Menu className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-card border-border w-48">
                {navItems.map((item) => {
                  const Icon = item.icon
                  return (
                    <DropdownMenuItem key={item.href} asChild className="text-foreground">
                      <Link href={item.href} className="flex items-center gap-2">
                        <Icon className="h-4 w-4" />
                        {item.label}
                      </Link>
                    </DropdownMenuItem>
                  )
                })}
                <DropdownMenuSeparator className="bg-border" />
                <DropdownMenuItem asChild className="text-foreground">
                  <Link href="/dashboard/profile" className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    {language === "pt" ? "Meu Perfil" : "My Profile"}
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </nav>
  )
}