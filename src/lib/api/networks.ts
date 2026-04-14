import { createClient } from "@/lib/supabase/server"
import { Database } from "@/types/database"
import { isMockModeEnabled } from "@/lib/supabase/config"
import { getNetworkPreset, normalizeNetworkIcon } from "@/lib/network-presets"

type NetworkRow = Database["public"]["Tables"]["networks"]["Row"]

export type Network = NetworkRow & {
  activeDays: string[]
}
export type InsertNetwork = Database["public"]["Tables"]["networks"]["Insert"]
export type UpdateNetwork = Database["public"]["Tables"]["networks"]["Update"]

const MOCK_NETWORKS: Network[] = [
  { 
    id: "1", name: "Instagram", slug: "instagram", icon: "instagram",
    color: "#FF9E2C", active_days: ["Lundi", "Samedi", "Dimanche"],
    display_order: 0,
    activeDays: ["Lundi", "Samedi", "Dimanche"],
    created_at: new Date().toISOString(), updated_at: new Date().toISOString() 
  },
  { 
    id: "2", name: "TikTok", slug: "tiktok", icon: "tiktok",
    color: "#9D82CE", active_days: ["Vendredi", "Samedi"],
    display_order: 1,
    activeDays: ["Vendredi", "Samedi"],
    created_at: new Date().toISOString(), updated_at: new Date().toISOString() 
  },
  { 
    id: "3", name: "Pinterest", slug: "pinterest", icon: "pinterest",
    color: "#E09F9F", active_days: ["Mardi", "Jeudi"],
    display_order: 2,
    activeDays: ["Mardi", "Jeudi"],
    created_at: new Date().toISOString(), updated_at: new Date().toISOString() 
  },
  { 
    id: "4", name: "X", slug: "x", icon: "x",
    color: "#7297C1", active_days: ["Mardi", "Vendredi"],
    display_order: 3,
    activeDays: ["Mardi", "Vendredi"],
    created_at: new Date().toISOString(), updated_at: new Date().toISOString() 
  },
  { 
    id: "5", name: "LinkedIn", slug: "linkedin", icon: "linkedin",
    color: "#95B88B", active_days: ["Mercredi", "Jeudi"],
    display_order: 4,
    activeDays: ["Mercredi", "Jeudi"],
    created_at: new Date().toISOString(), updated_at: new Date().toISOString() 
  },
  { 
    id: "6", name: "YouTube", slug: "youtube", icon: "youtube",
    color: "#CC4E4E", active_days: ["Mercredi", "Dimanche"],
    display_order: 5,
    activeDays: ["Mercredi", "Dimanche"],
    created_at: new Date().toISOString(), updated_at: new Date().toISOString() 
  }
]

function isMissingNetworkColumnError(error: unknown, column: string) {
  const quotedColumn = `'${column}' column`
  const tableColumn = `networks.${column}`

  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    "message" in error &&
    (error.code === "PGRST204" || error.code === "42703") &&
    typeof error.message === "string" &&
    (error.message.includes(quotedColumn) || error.message.includes(tableColumn))
  )
}

function normalizeNetwork(network: NetworkRow): Network {
  const preset = getNetworkPreset(network.slug) ?? getNetworkPreset(network.name)

  return {
    ...network,
    icon: normalizeNetworkIcon(network.icon ?? preset?.icon ?? "generic"),
    color: network.color ?? preset?.color ?? null,
    activeDays: network.active_days ?? [],
  }
}

export async function getNetworks(): Promise<Network[]> {
  if (isMockModeEnabled()) {
    return MOCK_NETWORKS
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from("networks")
    .select("*")
    .order("display_order", { ascending: true })
    .order("name", { ascending: true })

  if (error && isMissingNetworkColumnError(error, "display_order")) {
    const { data: fallbackData, error: fallbackError } = await supabase
      .from("networks")
      .select("*")
      .order("name")

    if (fallbackError) {
      throw fallbackError
    }

    return (fallbackData ?? []).map(normalizeNetwork)
  }

  if (error) {
    throw error
  }

  return (data ?? []).map(normalizeNetwork)
}

export async function getNetwork(slug: string): Promise<Network | null> {
  if (isMockModeEnabled()) {
    return MOCK_NETWORKS.find(n => n.slug === slug) || null
  }

  const supabase = await createClient()
  const { data, error } = await supabase.from("networks").select("*").eq("slug", slug).maybeSingle()

  if (error) {
    throw error
  }

  return data ? normalizeNetwork(data) : null
}

export function getMockNetworkById(id: string): Network | null {
  return MOCK_NETWORKS.find((network) => network.id === id) ?? null
}

export async function createNetwork(network: InsertNetwork): Promise<Network | null> {
  const preset = getNetworkPreset(network.slug) ?? getNetworkPreset(network.name)
  const nextDisplayOrder = MOCK_NETWORKS.length
  const networkToCreate: InsertNetwork = {
    ...network,
    icon: normalizeNetworkIcon(network.icon ?? preset?.icon ?? "generic"),
    color: network.color ?? preset?.color ?? null,
    display_order: network.display_order ?? nextDisplayOrder,
  }

  if (isMockModeEnabled()) {
    const newNetwork: Network = {
      id: `n-mock-${Date.now()}`,
      name: networkToCreate.name,
      slug: networkToCreate.slug,
      icon: networkToCreate.icon ?? null,
      color: networkToCreate.color ?? null,
      active_days: networkToCreate.active_days ?? [],
      display_order: networkToCreate.display_order ?? nextDisplayOrder,
      activeDays: networkToCreate.active_days ?? [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    MOCK_NETWORKS.push(newNetwork)
    return normalizeNetwork(newNetwork)
  }

  const supabase = await createClient()
  const { count } = await supabase
    .from("networks")
    .select("*", { count: "exact", head: true })
  const insertPayload = {
    ...networkToCreate,
    display_order: network.display_order ?? count ?? nextDisplayOrder,
  }
  const { data, error } = await supabase.from("networks").insert([insertPayload]).select().single()

  if (error && isMissingNetworkColumnError(error, "display_order")) {
    const { display_order, ...fallbackInsert } = insertPayload
    void display_order

    const { data: fallbackData, error: fallbackError } = await supabase
      .from("networks")
      .insert([fallbackInsert])
      .select()
      .single()

    if (fallbackError) {
      throw fallbackError
    }

    return fallbackData ? normalizeNetwork(fallbackData) : null
  }

  if (error) {
    throw error
  }

  return data ? normalizeNetwork(data) : null
}

export async function updateNetwork(
  networkId: string,
  updates: UpdateNetwork
): Promise<Network | null> {
  if (isMockModeEnabled()) {
    const index = MOCK_NETWORKS.findIndex((network) => network.id === networkId)

    if (index === -1) {
      return null
    }

    const currentNetwork = MOCK_NETWORKS[index]
    const preset = getNetworkPreset(updates.slug ?? updates.name ?? currentNetwork.slug)
    const nextNetwork = normalizeNetwork({
      ...currentNetwork,
      ...updates,
      icon: normalizeNetworkIcon(updates.icon ?? preset?.icon ?? currentNetwork.icon),
      color: updates.color ?? preset?.color ?? currentNetwork.color,
      updated_at: new Date().toISOString(),
    })

    MOCK_NETWORKS[index] = nextNetwork
    return nextNetwork
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from("networks")
    .update(updates)
    .eq("id", networkId)
    .select()
    .single()

  if (error && isMissingNetworkColumnError(error, "display_order")) {
    const { display_order, ...fallbackUpdates } = updates
    void display_order

    const { data: fallbackData, error: fallbackError } = await supabase
      .from("networks")
      .update(fallbackUpdates)
      .eq("id", networkId)
      .select()
      .single()

    if (fallbackError) {
      throw fallbackError
    }

    return fallbackData ? normalizeNetwork(fallbackData) : null
  }

  if (error) {
    throw error
  }

  return data ? normalizeNetwork(data) : null
}

export async function deleteNetwork(networkId: string): Promise<boolean> {
  if (isMockModeEnabled()) {
    const index = MOCK_NETWORKS.findIndex((network) => network.id === networkId)

    if (index === -1) {
      return false
    }

    MOCK_NETWORKS.splice(index, 1)
    MOCK_NETWORKS.forEach((network, orderIndex) => {
      network.display_order = orderIndex
    })
    return true
  }

  const supabase = await createClient()
  const { error } = await supabase.from("networks").delete().eq("id", networkId)

  if (error) {
    throw error
  }

  return true
}

export async function swapNetworkDisplayOrder(
  networkId: string,
  targetNetworkId: string
): Promise<boolean> {
  if (isMockModeEnabled()) {
    const currentIndex = MOCK_NETWORKS.findIndex((network) => network.id === networkId)
    const targetIndex = MOCK_NETWORKS.findIndex((network) => network.id === targetNetworkId)

    if (currentIndex === -1 || targetIndex === -1) {
      return false
    }

    const currentOrder = MOCK_NETWORKS[currentIndex].display_order
    MOCK_NETWORKS[currentIndex].display_order = MOCK_NETWORKS[targetIndex].display_order
    MOCK_NETWORKS[targetIndex].display_order = currentOrder
    MOCK_NETWORKS.sort((left, right) => left.display_order - right.display_order)
    return true
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from("networks")
    .select("*")
    .in("id", [networkId, targetNetworkId])

  if (error && isMissingNetworkColumnError(error, "display_order")) {
    throw new Error("La migration de l'ordre des cartes reseaux n'est pas encore appliquee.")
  }

  if (error) {
    throw error
  }

  const currentNetwork = data?.find((network) => network.id === networkId)
  const targetNetwork = data?.find((network) => network.id === targetNetworkId)

  if (!currentNetwork || !targetNetwork) {
    return false
  }

  const swappedNetworks = data.map((network) =>
    network.id === currentNetwork.id
      ? { ...network, display_order: targetNetwork.display_order }
      : { ...network, display_order: currentNetwork.display_order }
  )

  const { error: swapError } = await supabase
    .from("networks")
    .upsert(swappedNetworks)

  if (swapError) {
    throw swapError
  }

  return true
}
