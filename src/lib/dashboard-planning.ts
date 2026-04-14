import { endOfMonth, endOfWeek, isWithinInterval, startOfMonth, startOfWeek } from "date-fns"

import { Content } from "@/lib/api/contents"
import { ProfileWithNetwork } from "@/lib/api/profiles"
import {
  calculateUnifiedQueue,
  getPlannedPublicationDateForIndex, 
  getPlannedPublicationDatesForInterval,
} from "@/lib/content-planning"
import { parseStoredDate } from "@/lib/date"
import { Task } from "@/lib/api/tasks"

export type PlannedDashboardEntry = {
  id: string
  title: string
  publicationDate: string
  publicationStatus: Content["publication_status"] | "planned"
  profileId: string
  profileName: string
  networkName: string
  networkSlug: string | null
  networkColor: string | null
  isPlaceholder: boolean
}

export function buildDashboardPlannedEntriesForInterval({
  profiles,
  contents,
  tasks,
  intervalStart,
  intervalEnd,
  networkColorsBySlug,
}: {
  profiles: ProfileWithNetwork[]
  contents: Content[]
  tasks: Task[]
  intervalStart: Date
  intervalEnd: Date
  networkColorsBySlug: Record<string, string | null>
}) {
  const interval = { start: intervalStart, end: intervalEnd }
  const entries: PlannedDashboardEntry[] = []

  for (const profile of profiles) {
    const profileContents = contents.filter((content) => content.profile_id === profile.id)
    const profileTasks = tasks.filter((task) => task.profile_id === profile.id)
    
    // 1. Utiliser le moteur de calcul centralisé
    const unifiedQueue = calculateUnifiedQueue({ profile, contents: profileContents, tasks: profileTasks })

    // 2. Assigner les dates (fixe ou index-based)
    const itemsToPlanVirtually = unifiedQueue.filter(item => !item.publication_date)
    const virtualDatesMap = new Map<string, string>() // itemId -> date
    itemsToPlanVirtually.forEach((item, index) => {
      const date = getPlannedPublicationDateForIndex(profile, index)
      if (date) virtualDatesMap.set(item.id, date)
    })

    // 3. Convertir en Dashboard entries et filtrer par intervalle
    unifiedQueue.forEach((item) => {
      const effectiveDate = item.publication_date ?? virtualDatesMap.get(item.id)
      
      if (!effectiveDate || !isWithinInterval(parseStoredDate(effectiveDate), interval)) {
        return
      }

      entries.push({
        id: item.id,
        title: item.title,
        publicationDate: effectiveDate,
        publicationStatus: item.status as any,
        profileId: profile.id,
        profileName: profile.name,
        networkName: profile.networks?.name ?? "Network",
        networkSlug: profile.networks?.slug ?? null,
        networkColor: profile.networks?.slug
          ? (networkColorsBySlug[profile.networks.slug] ?? null)
          : null,
        isPlaceholder: item.type === 'placeholder',
      })
    })
  }

  return entries.sort((left, right) => {
    const dateCompare =
      parseStoredDate(left.publicationDate).getTime() - parseStoredDate(right.publicationDate).getTime()

    if (dateCompare !== 0) {
      return dateCompare
    }

    return left.profileName.localeCompare(right.profileName)
  })
}

export function buildDashboardMonthEntries(
  profiles: ProfileWithNetwork[],
  contents: Content[],
  tasks: Task[],
  referenceDate: Date,
  networkColorsBySlug: Record<string, string | null>
) {
  return buildDashboardPlannedEntriesForInterval({
    profiles,
    contents,
    tasks,
    intervalStart: startOfMonth(referenceDate),
    intervalEnd: endOfMonth(referenceDate),
    networkColorsBySlug,
  })
}

export function buildDashboardWeekEntries(
  profiles: ProfileWithNetwork[],
  contents: Content[],
  tasks: Task[],
  referenceDate: Date,
  networkColorsBySlug: Record<string, string | null>
) {
  return buildDashboardPlannedEntriesForInterval({
    profiles,
    contents,
    tasks,
    intervalStart: startOfWeek(referenceDate, { weekStartsOn: 1 }),
    intervalEnd: endOfWeek(referenceDate, { weekStartsOn: 1 }),
    networkColorsBySlug,
  })
}
