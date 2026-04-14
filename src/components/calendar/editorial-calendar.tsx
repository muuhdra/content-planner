"use client"

import * as React from "react"
import {
  addMonths,
  subMonths,
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
  addDays
} from "date-fns"
import { fr } from "date-fns/locale"
import {
  ChevronLeft,
  ChevronRight,
  Plus,
} from "lucide-react"

import { PublicationPlanProfile } from "@/lib/content-planning"
import { getPlannedPublicationDatesForMonth } from "@/lib/content-planning"
import { parseStoredDate } from "@/lib/date"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Task } from "@/lib/api/tasks"
import { Content } from "@/lib/api/contents"

interface EditorialCalendarProps {
  tasks: Task[]
  contents?: Content[]
  profilePlan?: PublicationPlanProfile & { planned_posts_count?: number | null }
  plannedPublicationDates?: Record<string, string | null>
  virtualItemsByDate?: Map<string, { id: string, title: string, type: 'task' | 'content' | 'placeholder' }>
  onAddTask?: (date: Date) => void
  onClickVirtualItem?: (item: { id: string, title: string, type: 'task' | 'placeholder' | 'content' }, date: string) => void
}

export function EditorialCalendar({
  tasks,
  contents = [],
  profilePlan,
  plannedPublicationDates,
  virtualItemsByDate,
  onAddTask,
  onClickVirtualItem
}: EditorialCalendarProps) {
  const [currentMonth, setCurrentMonth] = React.useState(new Date())

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1))
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1))
  const goToToday = () => setCurrentMonth(new Date())

  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(monthStart)
  const startDate = startOfWeek(monthStart, { locale: fr })
  const endDate = endOfWeek(monthEnd, { locale: fr })

  const calendarDays = eachDayOfInterval({
    start: startDate,
    end: endDate
  })

  // Ensure we always show 6 rows for consistency like Notion
  const totalDays = calendarDays.length
  if (totalDays < 42) {
    const remainingDays = 42 - totalDays
    const extraDays = eachDayOfInterval({
      start: addDays(endDate, 1),
      end: addDays(endDate, remainingDays)
    })
    calendarDays.push(...extraDays)
  }

  const weekDays = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"]

  function getEffectivePublicationDate(content: Content) {
    return content.publication_date ?? plannedPublicationDates?.[content.id] ?? null
  }

  function getContentStatusClasses(status: Content["publication_status"]) {
    switch (status) {
      case "published":
        return "border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
      case "scheduled":
        return "border-sky-500/40 bg-sky-500/15 text-sky-700 dark:text-sky-300"
      case "ready":
        return "border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300"
      default:
        return "border-border/60 bg-muted text-muted-foreground"
    }
  }

  const monthPlannedSlots = profilePlan
    ? getPlannedPublicationDatesForMonth(profilePlan, currentMonth)
    : []

  return (
    <div className="flex flex-col h-full bg-background animate-in fade-in duration-500">
      {/* Calendar Navigation Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-border/20">
        <div className="flex flex-col">
          <h2 className="text-xl font-bold tracking-tight">
            {format(currentMonth, "MMMM yyyy", { locale: fr })}
          </h2>
          {profilePlan?.weekly_publication_frequency ? (
            <div className="mt-2">
              <Badge variant="outline" className="h-6 px-2.5 font-medium border-primary/20 bg-primary/5 text-primary">
                {monthPlannedSlots.length} slots generating this month
              </Badge>
            </div>
          ) : profilePlan?.planned_posts_count ? (
            <div className="mt-2">
              <Badge variant="outline" className="h-6 px-2.5 font-medium">
                {monthPlannedSlots.length} items planned this month
              </Badge>
            </div>
          ) : null}
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={prevMonth}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 px-3 text-xs font-bold"
              onClick={goToToday}
            >
              Today
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={nextMonth}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Grid Header (Days of week) */}
      <div className="grid grid-cols-7 border-b border-border/20">
        {weekDays.map((day) => (
          <div key={day} className="py-2 text-[11px] font-bold text-muted-foreground text-center uppercase tracking-widest border-r border-border/10 last:border-r-0">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="flex-1 grid grid-cols-7 grid-rows-6 auto-rows-fr h-full">
        {calendarDays.map((day) => {
          const dayTasks = tasks.filter((task) => task.due_date && isSameDay(parseStoredDate(task.due_date), day))
          const dayPlannedContents = contents.filter((content) => {
            const effectivePublicationDate = getEffectivePublicationDate(content)

            return (
              effectivePublicationDate &&
              isSameDay(parseStoredDate(effectivePublicationDate), day)
            )
          })
          const occupiedPlannedDates = new Set(
            dayPlannedContents
              .map((content) => getEffectivePublicationDate(content))
              .filter((value): value is string => Boolean(value))
          )

          // On récupère l'item virtuel pour ce jour s'il existe
          const dayVirtualItem = Array.from(virtualItemsByDate?.entries() ?? [])
            .find(([date]) => isSameDay(parseStoredDate(date), day))?.[1]

          const dayCreatedContents = contents.filter((content) => {
            const effectivePublicationDate = getEffectivePublicationDate(content)

            if (effectivePublicationDate) {
              return false
            }

            return isSameDay(parseStoredDate(content.created_at), day)
          })
          const isCurrentMonth = isSameMonth(day, monthStart)
          const isCurrentDay = isToday(day)

          return (
            <div
              key={day.toString()}
              className={cn(
                "group relative min-h-[120px] p-2 border-r border-b border-border/10 transition-colors hover:bg-muted/5 last:border-r-0",
                !isCurrentMonth && "bg-muted/5 opacity-40"
              )}
            >
              {/* Day Number */}
              <div className="flex justify-end mb-2">
                <span className={cn(
                  "flex h-6 w-6 items-center justify-center text-xs font-bold transition-all",
                  isCurrentDay ? "bg-[#EB5757] text-white rounded-full" : "text-muted-foreground/80 group-hover:text-foreground"
                )}>
                  {format(day, "d")}
                  {isCurrentMonth && format(day, "d") === "1" && (
                    <span className="ml-1 text-[10px] uppercase">{format(day, "MMM", { locale: fr })}</span>
                  )}
                </span>
              </div>

              {/* Calendar Items */}
              <div className="space-y-1">
                {dayTasks.map((task) => (
                  <div
                    key={task.id}
                    className={cn(
                      "group/task flex items-center gap-1.5 px-2 py-1 rounded-sm border border-border/50 text-[11px] font-medium transition-all hover:border-primary/50 truncate cursor-pointer",
                      task.is_treated ? "bg-muted/30 opacity-60" : "bg-card hover:bg-primary/5"
                    )}
                  >
                    <div className={cn(
                      "h-1.5 w-1.5 rounded-full shrink-0",
                      task.priority === 'high' ? "bg-red-500" : task.priority === 'medium' ? "bg-orange-500" : "bg-blue-500"
                    )} />
                    <span className={cn("truncate", task.is_treated && "line-through")}>{task.title}</span>
                  </div>
                ))}

                {dayCreatedContents.map((content) => (
                  <div
                    key={`created-${content.id}`}
                    className={cn(
                      "rounded-sm border px-2 py-1 text-[11px] transition-all",
                      content.publication_status === "published"
                        ? "border-emerald-500/30 bg-emerald-500/[0.08]"
                        : "border-border/50 bg-card hover:border-primary/30"
                    )}
                  >
                    <div className="flex items-center gap-1.5">
                      <div
                        className={cn(
                          "h-1.5 w-1.5 shrink-0 rounded-full",
                          content.publication_status === "published"
                            ? "bg-emerald-500"
                            : content.publication_status === "scheduled"
                              ? "bg-sky-500"
                              : content.publication_status === "ready"
                                ? "bg-amber-500"
                                : "bg-zinc-400"
                        )}
                      />
                      <span className="truncate font-medium">{content.title}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-1">
                      <span className="text-[9px] uppercase tracking-wide text-muted-foreground">
                        Created
                      </span>
                      <span
                        className={cn(
                          "rounded-full border px-1.5 py-0 text-[9px] font-semibold uppercase tracking-wide",
                          getContentStatusClasses(content.publication_status)
                        )}
                      >
                        {content.publication_status}
                      </span>
                    </div>
                  </div>
                ))}

                {dayPlannedContents.map((content) => (
                  <div
                    key={`planned-${content.id}`}
                    className={cn(
                      "rounded-sm border px-2 py-1 text-[11px] transition-all",
                      content.publication_status === "published"
                        ? "border-emerald-500/30 bg-emerald-500/[0.08] hover:border-emerald-500/50"
                        : content.publication_status === "scheduled"
                          ? "border-sky-500/30 bg-sky-500/[0.08] hover:border-sky-500/50"
                          : content.publication_status === "ready"
                            ? "border-amber-500/30 bg-amber-500/[0.08] hover:border-amber-500/50"
                            : "border-border/50 bg-card hover:border-primary/30"
                    )}
                  >
                    <div className="flex items-center gap-1.5">
                      <div
                        className={cn(
                          "h-1.5 w-1.5 shrink-0 rounded-full",
                          content.publication_status === "published"
                            ? "bg-emerald-500"
                            : content.publication_status === "scheduled"
                              ? "bg-sky-500"
                              : content.publication_status === "ready"
                                ? "bg-amber-500"
                                : "bg-zinc-400"
                        )}
                      />
                      <span className="truncate font-medium">{content.title}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-1">
                      <span className="text-[9px] uppercase tracking-wide text-muted-foreground">
                        {content.publication_status === "published"
                          ? "Published"
                          : content.publication_status === "scheduled"
                            ? "Planned"
                            : "Planner"}
                      </span>
                      <span
                        className={cn(
                          "rounded-full border px-1.5 py-0 text-[9px] font-semibold uppercase tracking-wide",
                          getContentStatusClasses(content.publication_status)
                        )}
                      >
                        {content.publication_status}
                      </span>
                    </div>
                  </div>
                ))}

                {dayVirtualItem && (
                  <div
                    key={`virtual-${dayVirtualItem.id}`}
                    className={cn(
                      "rounded-sm border px-2 py-1 text-[11px] transition-all",
                      dayVirtualItem.type === 'placeholder'
                        ? "border-sky-500/30 bg-sky-500/[0.08]"
                        : "border-primary/30 bg-primary/[0.04] hover:bg-primary/[0.08] cursor-pointer"
                    )}
                    onClick={() => {
                      if (dayVirtualItem.type !== 'placeholder' && onClickVirtualItem) {
                        onClickVirtualItem(dayVirtualItem, format(day, "yyyy-MM-dd"))
                      }
                    }}
                  >
                    <div className="flex items-center gap-1.5">
                      <div className={cn(
                        "h-1.5 w-1.5 shrink-0 rounded-full",
                        dayVirtualItem.type === 'placeholder' ? "bg-sky-500" : "bg-primary"
                      )} />
                      <span className={cn(
                        "truncate font-medium",
                        dayVirtualItem.type === 'placeholder' && "italic text-muted-foreground"
                      )}>
                        {dayVirtualItem.title}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-1">
                      <span className="text-[9px] uppercase tracking-wide text-muted-foreground">
                        {dayVirtualItem.type === 'task' ? "Topic" : "Planned"}
                      </span>
                      <span className={cn(
                        "rounded-full border px-1.5 py-0 text-[9px] font-semibold uppercase tracking-wide",
                        dayVirtualItem.type === 'placeholder'
                          ? "border-sky-500/30 text-sky-700 dark:text-sky-300"
                          : "border-primary/30 text-primary"
                      )}>
                        {dayVirtualItem.type === 'placeholder' ? "planned" : "virtual"}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Quick Add Button */}
              {onAddTask && (
                <button
                  onClick={() => onAddTask(day)}
                  className="absolute bottom-2 left-2 h-6 w-6 items-center justify-center rounded-md border border-border/40 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity hover:bg-muted hover:text-foreground flex"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
