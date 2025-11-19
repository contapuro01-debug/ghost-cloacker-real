import useSWR from "swr"
import type { Campaign } from "@/types/campaign"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export function useCampaigns() {
  const { data, error, isLoading, mutate } = useSWR<{ campaigns: Campaign[] }>("/api/campaigns", fetcher, {
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    dedupingInterval: 5000, // Cache por 5 segundos
  })

  return {
    campaigns: data?.campaigns || [],
    isLoading,
    isError: error,
    mutate,
  }
}

export function useCampaign(id: string) {
  const { campaigns, isLoading, isError, mutate } = useCampaigns()

  const campaign = campaigns.find((c) => c.id === id)

  return {
    campaign,
    isLoading,
    isError,
    mutate,
  }
}