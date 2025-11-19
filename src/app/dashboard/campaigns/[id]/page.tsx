import { redirect, notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { CampaignForm } from "@/components/campaign-form"
import { URLGenerator } from "@/components/url-generator"
import { CampaignUrlDisplay } from "@/components/campaign-url-display"

export default async function EditCampaignPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    redirect("/auth/login")
  }

  const { data: campaign } = await supabase.from("campaigns").select("*").eq("id", id).single()

  if (!campaign) {
    notFound()
  }

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white">Editar Campanha</h1>
        <p className="text-slate-400 mt-2 text-lg">Configure e atualize sua campanha de cloaking</p>
      </div>

      <CampaignForm campaign={campaign} />

      <CampaignUrlDisplay
        slug={campaign.slug}
        customDomain={campaign.custom_domain}
        campaignName={campaign.name}
        trafficSources={campaign.traffic_sources}
      />

      <URLGenerator campaigns={[campaign]} />
    </div>
  )
}