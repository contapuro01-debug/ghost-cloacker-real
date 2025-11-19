import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { CampaignForm } from "@/components/campaign-form"

export default async function NewCampaignPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    redirect("/auth/login")
  }

  return (
    <div className="w-full max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white">Criar Nova Campanha</h1>
        <p className="text-slate-400 mt-2 text-lg">Configure uma nova campanha de cloaking com todos os recursos disponíveis</p>
      </div>

      <CampaignForm />
    </div>
  )
}