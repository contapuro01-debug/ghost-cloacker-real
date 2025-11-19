import { NextResponse } from "next/server"
import { createServiceRoleClient } from "@/lib/supabase/server"

/**
 * API de Debug para listar campanhas ativas no Supabase
 */
export async function GET() {
  try {
    const supabase = createServiceRoleClient()
    
    const { data: campaigns, error } = await supabase
      .from("campaigns")
      .select("id, name, slug, is_active, safe_page_url, offer_page_url, created_at")
      .order("created_at", { ascending: false })
      .limit(20)

    if (error) {
      return NextResponse.json({
        error: "Erro ao buscar campanhas",
        details: error
      }, { status: 500 })
    }

    const activeCampaigns = campaigns.filter(c => c.is_active)

    return NextResponse.json({
      success: true,
      total: campaigns.length,
      active: activeCampaigns.length,
      campaigns: campaigns.map(c => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        is_active: c.is_active,
        link: `https://ghostckr.vercel.app/c/${c.slug}?utm_source=debug&utm_medium=test`,
        safe_page: c.safe_page_url,
        offer_page: c.offer_page_url,
        created_at: c.created_at
      }))
    })

  } catch (error) {
    return NextResponse.json({
      error: "Erro interno",
      details: String(error)
    }, { status: 500 })
  }
}
