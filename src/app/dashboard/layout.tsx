"use client"

import type React from "react"
import { useEffect, useState, useRef } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { DashboardNav } from "@/components/dashboard-nav"

interface User {
  id: string
  email?: string
}

interface Profile {
  full_name?: string
  email: string
  is_admin?: boolean
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const hasLoadedRef = useRef(false)

  useEffect(() => {
    // Evitar re-fetch desnecessário
    if (hasLoadedRef.current) return

    const supabase = createClient()
    
    const loadUserData = async () => {
      const { data: { user: currentUser } } = await supabase.auth.getUser()
      
      if (!currentUser) {
        router.push("/auth/login")
        return
      }

      setUser(currentUser)

      // Carregar perfil e admin em paralelo
      const [{ data: profileData }, { data: subscription }] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", currentUser.id).single(),
        supabase.from("user_subscriptions").select("is_admin").eq("user_id", currentUser.id).single(),
      ])

      const profileWithAdmin = {
        ...profileData,
        is_admin: subscription?.is_admin || false,
      }

      setProfile(profileWithAdmin)
      setLoading(false)
      hasLoadedRef.current = true
    }

    loadUserData()
  }, [router])

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>
    )
  }

  if (!user || !profile) {
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardNav user={user} profile={profile} />
      <main className="container mx-auto px-4 py-8">{children}</main>
    </div>
  )
}