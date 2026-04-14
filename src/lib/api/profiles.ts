import { createClient } from "@/lib/supabase/server"
import { Database } from "@/types/database"
import { isMockModeEnabled } from "@/lib/supabase/config"
import { getMockNetworkById } from "@/lib/api/networks"
import { calculateWeeklyPublicationFrequency } from "@/lib/publication-plan"
import { formatDateForDatabase } from "@/lib/date"

export type Profile = Database["public"]["Tables"]["profiles"]["Row"]
export type InsertProfile = Database["public"]["Tables"]["profiles"]["Insert"]
export type ProfileWithNetwork = Profile & {
  networks: {
    name: string
    slug: string
  } | null
}

function isMissingProfileColumnError(error: unknown, column: string) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    "message" in error &&
    error.code === "PGRST204" &&
    typeof error.message === "string" &&
    error.message.includes(`'${column}' column`)
  )
}

// Mock Data Memory (since we only have SSR mockup setup)
const MOCK_PROFILES: Profile[] = [
  {
    id: "p1",
    network_id: "1",
    name: "Tech Channel",
    handle: "@techchannel",
    profile_url: "https://youtube.com/@techchannel",
    card_color: "#CC4E4E",
    description: "Main tech YouTube channel",
    planned_posts_count: 12,
    weekly_publication_frequency: 3,
    active_days: ["Mercredi", "Vendredi", "Dimanche"],
    posts_per_day: 1,
    publication_start_date: "2026-04-14",
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "p2",
    network_id: "1",
    name: "Shorts Channel",
    handle: "@techshorts",
    profile_url: "https://youtube.com/@techshorts",
    card_color: "#7297C1",
    description: "Daily tech shorts",
    planned_posts_count: 24,
    weekly_publication_frequency: 6,
    active_days: ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"],
    posts_per_day: 1,
    publication_start_date: "2026-04-13",
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "p3",
    network_id: "2",
    name: "Personal Instagram",
    handle: "@myname",
    profile_url: "https://instagram.com/myname",
    card_color: "#95B88B",
    description: "Personal photos",
    planned_posts_count: 8,
    weekly_publication_frequency: 2,
    active_days: ["Mardi", "Jeudi"],
    posts_per_day: 1,
    publication_start_date: "2026-04-16",
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
]

export async function getProfilesByNetwork(networkId: string): Promise<Profile[]> {
  if (isMockModeEnabled()) {
    return MOCK_PROFILES.filter(p => p.network_id === networkId)
  }

  const supabase = await createClient()
  const { data, error } = await supabase.from("profiles").select("*").eq("network_id", networkId).order("name")

  if (error) {
    throw error
  }

  return data ?? []
}

export async function getAllProfilesWithNetworks(): Promise<ProfileWithNetwork[]> {
  if (isMockModeEnabled()) {
    return MOCK_PROFILES.map((profile) => {
      const network = getMockNetworkById(profile.network_id)

      return {
        ...profile,
        networks: network ? { name: network.name, slug: network.slug } : null,
      }
    })
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from("profiles")
    .select("*, networks(name, slug)")
    .order("name")

  if (error) {
    throw error
  }

  return (data ?? []) as ProfileWithNetwork[]
}

export async function createProfile(profile: InsertProfile): Promise<Profile | null> {
  const plannedPostsCount = profile.planned_posts_count ?? null
  const weeklyPublicationFrequency =
    plannedPostsCount && plannedPostsCount > 0
      ? calculateWeeklyPublicationFrequency(plannedPostsCount)
      : profile.weekly_publication_frequency ?? null
  const publicationStartDate =
    profile.publication_start_date ?? formatDateForDatabase(new Date())
  const profileToCreate: InsertProfile = {
    ...profile,
    planned_posts_count: plannedPostsCount,
    weekly_publication_frequency: weeklyPublicationFrequency ?? null,
    publication_start_date: publicationStartDate,
  }

  if (isMockModeEnabled()) {
    const newProfile = {
      ...profileToCreate,
      id: "p-mock-" + Date.now(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      is_active: true,
      handle: profileToCreate.handle || null,
      profile_url: profileToCreate.profile_url || null,
      card_color: profileToCreate.card_color || null,
      description: profileToCreate.description || null,
    } as Profile
    MOCK_PROFILES.push(newProfile)
    return newProfile
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from("profiles")
    .insert([profileToCreate])
    .select()
    .single()

  if (error) {
    throw error
  }

  return data
}

export async function updateProfile(
  profileId: string,
  updates: Database["public"]["Tables"]["profiles"]["Update"]
): Promise<Profile | null> {
  if (isMockModeEnabled()) {
    const profileIndex = MOCK_PROFILES.findIndex((profile) => profile.id === profileId)

    if (profileIndex === -1) {
      return null
    }

    const updatedProfile = {
      ...MOCK_PROFILES[profileIndex],
      ...updates,
      updated_at: new Date().toISOString(),
    }

    MOCK_PROFILES[profileIndex] = updatedProfile
    return updatedProfile
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from("profiles")
    .update(updates)
    .eq("id", profileId)
    .select()
    .single()

  if (error && isMissingProfileColumnError(error, "card_color")) {
    const safeUpdates = { ...updates }
    delete safeUpdates.card_color

    if (Object.keys(safeUpdates).length === 0) {
      const { data: currentProfile, error: currentProfileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", profileId)
        .single()

      if (currentProfileError) {
        throw currentProfileError
      }

      return currentProfile
    }

    const { data: fallbackData, error: fallbackError } = await supabase
      .from("profiles")
      .update(safeUpdates)
      .eq("id", profileId)
      .select()
      .single()

    if (fallbackError) {
      throw fallbackError
    }

    return fallbackData
  }

  if (error) {
    throw error
  }

  return data
}

export async function deleteProfile(profileId: string): Promise<boolean> {
  if (isMockModeEnabled()) {
    const profileIndex = MOCK_PROFILES.findIndex((profile) => profile.id === profileId)

    if (profileIndex === -1) {
      return false
    }

    MOCK_PROFILES.splice(profileIndex, 1)
    return true
  }

  const supabase = await createClient()
  const { error } = await supabase.from("profiles").delete().eq("id", profileId)

  if (error) {
    throw error
  }

  return true
}

export async function getProfile(id: string): Promise<ProfileWithNetwork | null> {
  if (isMockModeEnabled()) {
    const p = MOCK_PROFILES.find(p => p.id === id)
    if (!p) return null
    const network = getMockNetworkById(p.network_id)
    return {
      ...p,
      networks: network ? { name: network.name, slug: network.slug } : null,
    }
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from("profiles")
    .select("*, networks(name, slug)")
    .eq("id", id)
    .maybeSingle()

  if (error) {
    throw error
  }

  return data as ProfileWithNetwork
}
