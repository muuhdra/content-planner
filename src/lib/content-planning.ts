import {
  addDays,
  endOfWeek,
  isSameMonth,
  isWithinInterval,
  startOfMonth,
  startOfWeek,
} from "date-fns"

import { formatDateForDatabase, parseStoredDate } from "@/lib/date"

export interface PublicationPlanProfile {
  id: string
  name: string
  planned_posts_count?: number | null
  weekly_publication_frequency: number | null
  publication_start_date: string | null
  active_days?: string[] | null
  posts_per_day?: number | null
}

export type UnifiedPlannedItem = {
  id: string
  title: string
  publication_date: string | null
  created_at: string
  type: 'content' | 'task' | 'placeholder'
  status: string
  profileId: string
  profileName: string
}

const WEEKLY_SLOT_OFFSETS: Record<number, number[]> = {
  1: [0], // Lundi (par défaut si 1/semaine)
  2: [0, 3], // Lundi, Jeudi
  3: [0, 2, 4], // Lundi, Mercredi, Vendredi
  4: [0, 2, 4, 6], // Lundi, Mercredi, Vendredi, Dimanche
  5: [0, 1, 3, 4, 6],
  6: [0, 1, 2, 3, 4, 6],
  7: [0, 1, 2, 3, 4, 5, 6],
}

export function hasPublicationPlan(profile: PublicationPlanProfile | null | undefined) {
  return Boolean(
    profile?.publication_start_date && (
      (profile.planned_posts_count && profile.planned_posts_count > 0) || 
      (profile.weekly_publication_frequency && profile.weekly_publication_frequency > 0)
    )
  )
}

function getActivePublicationPlan(
  profile: PublicationPlanProfile | null | undefined
): (PublicationPlanProfile & {
  publication_start_date: string
}) | null {
  return hasPublicationPlan(profile)
    ? (profile as PublicationPlanProfile & {
        publication_start_date: string
      })
    : null
}

const FRENCH_WEEK_DAYS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"]

function getWeekOffsets(profile: PublicationPlanProfile) {
  // Si le profil a des jours actifs définis, on les utilise en priorité
  if (profile.active_days && profile.active_days.length > 0) {
    return profile.active_days
      .map((day: string) => FRENCH_WEEK_DAYS.indexOf(day))
      .filter((index: number) => index !== -1)
      .sort((a: number, b: number) => a - b)
  }

  const weeklyFrequency = profile.weekly_publication_frequency
  return weeklyFrequency ? (WEEKLY_SLOT_OFFSETS[weeklyFrequency] ?? [0]) : [0]
}

/**
 * Génère une séquence de dates de publication planifiées.
 * Si requestedCount est fourni, génère au moins ce nombre de dates.
 * Sinon, se base sur planned_posts_count du profil.
 */
export function buildPlannedPublicationSequence(
  profile: PublicationPlanProfile | null | undefined,
  requestedCount?: number
) {
  const plannedProfile = getActivePublicationPlan(profile)

  if (!plannedProfile) {
    return []
  }

  // Le nombre total de slots est strictement limité au nombre prévu au profil (ou 0 par défaut)
  const totalSlots = Math.max(requestedCount ?? 0, plannedProfile.planned_posts_count ?? 0)

  const startDate = parseStoredDate(plannedProfile.publication_start_date)
  const offsets = getWeekOffsets(plannedProfile)
  const plannedDates: string[] = []

  if (offsets.length === 0) {
    for (let index = 0; index < totalSlots; index += 1) {
      plannedDates.push(formatDateForDatabase(addDays(startDate, index * 7)))
    }
    return plannedDates
  }

  for (
    let weekCursor = startOfWeek(startDate, { weekStartsOn: 1 });
    plannedDates.length < totalSlots;
    weekCursor = addDays(weekCursor, 7)
  ) {
    for (const offset of offsets) {
      const plannedDate = addDays(weekCursor, offset)

      // Ne pas planifier avant la date de début
      if (plannedDate.getTime() < startDate.getTime()) {
        continue
      }

      plannedDates.push(formatDateForDatabase(plannedDate))

      if (plannedDates.length >= totalSlots) {
        break
      }
    }
  }

  return plannedDates
}

export function getPlannedPublicationDatesForMonth(
  profile: PublicationPlanProfile | null | undefined,
  referenceDate: Date
) {
  const monthStart = startOfMonth(referenceDate)
  
  // On se base sur le nombre total de posts prévus au profil
  return buildPlannedPublicationSequence(profile).filter((plannedDate) =>
    isSameMonth(parseStoredDate(plannedDate), monthStart)
  )
}

export function getPlannedPublicationDateForIndex(
  profile: PublicationPlanProfile | null | undefined,
  index: number
) {
  if (index < 0) {
    return null
  }

  // Supporte n'importe quel index en générant assez de slots à la volée
  const sequence = buildPlannedPublicationSequence(profile, index + 1)
  return sequence[index] ?? null
}

export function getPlannedPublicationDatesForInterval(
  profile: PublicationPlanProfile | null | undefined,
  intervalStart: Date,
  intervalEnd: Date
) {
  return buildPlannedPublicationSequence(profile).filter((plannedDate) =>
    isWithinInterval(parseStoredDate(plannedDate), {
      start: intervalStart,
      end: intervalEnd,
    })
  )
}

export function getPlannedPublicationDatesForWeek(
  profile: PublicationPlanProfile | null | undefined,
  referenceDate: Date
) {
  const weekInterval = {
    start: startOfWeek(referenceDate, { weekStartsOn: 1 }),
    end: endOfWeek(referenceDate, { weekStartsOn: 1 }),
  }

  return getPlannedPublicationDatesForInterval(profile, weekInterval.start, weekInterval.end)
}

/**
 * Calcule la file d'attente complète et unifiée pour un profil donné.
 * Fusionne les contenus, les tâches orphelines et complète avec des placeholders selon le budget.
 */
export function calculateUnifiedQueue({
  profile,
  contents,
  tasks
}: {
  profile: PublicationPlanProfile,
  contents: { id: string, title: string, publication_date: string | null, created_at: string, task_id?: string | null, publication_status?: string }[],
  tasks: { id: string, title: string, due_date: string | null, created_at: string }[]
}): UnifiedPlannedItem[] {
  const linkedTaskIds = new Set(contents.map(c => c.task_id).filter(Boolean))
  const orphanTasks = tasks.filter(t => !linkedTaskIds.has(t.id))
  
  const combined: UnifiedPlannedItem[] = [
    ...contents.map(c => ({ 
      id: c.id, 
      title: c.title, 
      publication_date: c.publication_date, 
      created_at: c.created_at, 
      type: 'content' as const, 
      status: c.publication_status ?? 'draft',
      profileId: profile.id,
      profileName: profile.name
    })),
    ...orphanTasks.map(t => ({ 
      id: t.id, 
      title: t.title, 
      publication_date: t.due_date, 
      created_at: t.created_at, 
      type: 'task' as const, 
      status: 'planned' as const,
      profileId: profile.id,
      profileName: profile.name
    }))
  ]

  // Trier par date de création (flux chronologique)
  combined.sort((a, b) => parseStoredDate(a.created_at).getTime() - parseStoredDate(b.created_at).getTime())

  // Compléter avec des placeholders si le budget n'est pas rempli
  const totalPlanned = profile.planned_posts_count ?? 0
  if (combined.length < totalPlanned) {
    const needed = totalPlanned - combined.length
    for (let i = 0; i < needed; i++) {
      combined.push({
        id: `placeholder-${profile.id}-${i}`,
        title: "Sujet à définir",
        publication_date: null,
        created_at: new Date().toISOString(),
        type: 'placeholder' as const,
        status: 'planned' as const,
        profileId: profile.id,
        profileName: profile.name
      })
    }
  }

  return combined
}

