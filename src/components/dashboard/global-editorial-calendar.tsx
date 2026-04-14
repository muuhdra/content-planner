"use client"

import * as React from "react"
import {
  addDays,
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns"
import { fr } from "date-fns/locale"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { Content } from "@/lib/api/contents"
import { Network } from "@/lib/api/networks"
import { ProfileWithNetwork } from "@/lib/api/profiles"
import { Task } from "@/lib/api/tasks"
import { buildDashboardMonthEntries } from "@/lib/dashboard-planning"
import { parseStoredDate } from "@/lib/date"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

interface GlobalEditorialCalendarProps {
  profiles: ProfileWithNetwork[]
  contents: Content[]
  tasks: Task[]
  networks: Network[]
}

export function GlobalEditorialCalendar({
  profiles,
  contents,
  tasks,
  networks,
}: GlobalEditorialCalendarProps) {
  const [currentMonth, setCurrentMonth] = React.useState(new Date())

  const networkColorsBySlug = React.useMemo(
    () => Object.fromEntries(networks.map((network) => [network.slug, network.color ?? null])),
    [networks]
  )

  const entries = React.useMemo(
    () => buildDashboardMonthEntries(profiles, contents, tasks, currentMonth, networkColorsBySlug),
    [contents, tasks, currentMonth, networkColorsBySlug, profiles]
  )

  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(monthStart)
  const startDate = startOfWeek(monthStart, { weekStartsOn: 1 })
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 })

  const calendarDays = eachDayOfInterval({ start: startDate, end: endDate })
  if (calendarDays.length < 42) {
    const extraDays = eachDayOfInterval({
      start: addDays(endDate, 1),
      end: addDays(endDate, 42 - calendarDays.length),
    })
    calendarDays.push(...extraDays)
  }

  const weekDays = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"]

  function getEntryClasses(status: Content["publication_status"] | "planned") {
    switch (status) {
      case "published":
        return "border-emerald-500/30 bg-emerald-500/[0.08]"
      case "scheduled":
      case "planned":
        return "border-sky-500/30 bg-sky-500/[0.08]"
      case "ready":
        return "border-amber-500/30 bg-amber-500/[0.08]"
      default:
        return "border-border/50 bg-card"
    }
  }

  return (
    <div className="flex flex-col h-full bg-background animate-in fade-in duration-500">
      <div className="flex items-center justify-between px-6 py-4 border-b border-border/20">
        <div className="flex flex-col">
          <h2 className="text-xl font-bold tracking-tight">
            {format(currentMonth, "MMMM yyyy", { locale: fr })}
          </h2>
          <div className="mt-2">
            <Badge variant="outline" className="h-6 px-2.5 font-medium">
              {entries.length} post{entries.length > 1 ? "s" : ""} prevu
              {entries.length > 1 ? "s" : ""} ce mois
            </Badge>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" className="h-8 px-3 text-xs font-bold" onClick={() => setCurrentMonth(new Date())}>
            Today
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-7 border-b border-border/20">
        {weekDays.map((day) => (
          <div key={day} className="py-2 text-[11px] font-bold text-muted-foreground text-center uppercase tracking-widest border-r border-border/10 last:border-r-0">
            {day}
          </div>
        ))}
      </div>

      <div className="flex-1 grid grid-cols-7 grid-rows-6 auto-rows-fr h-full">
        {calendarDays.map((day) => {
          const dayEntries = entries.filter((entry) =>
            isSameDay(parseStoredDate(entry.publicationDate), day)
          )
          const isCurrentMonth = isSameMonth(day, monthStart)
          const isCurrentDay = isToday(day)

          return (
            <div
              key={day.toString()}
              className={cn(
                "min-h-[128px] p-2 border-r border-b border-border/10 transition-colors last:border-r-0",
                !isCurrentMonth && "bg-muted/5 opacity-40"
              )}
            >
              <div className="flex justify-end mb-2">
                <span
                  className={cn(
                    "flex h-6 w-6 items-center justify-center text-xs font-bold",
                    isCurrentDay ? "bg-[#EB5757] text-white rounded-full" : "text-muted-foreground/80"
                  )}
                >
                  {format(day, "d")}
                </span>
              </div>

              <div className="space-y-1">
                {dayEntries.map((entry) => (
                  <div
                    key={entry.id}
                    className={cn(
                      "rounded-sm border px-2 py-1 text-[11px]",
                      getEntryClasses(entry.publicationStatus)
                    )}
                  >
                    <div className="flex items-center gap-1.5">
                      <div
                        className="h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: entry.networkColor ?? "#64748b" }}
                      />
                      <span className={cn("truncate font-medium", entry.isPlaceholder && "italic text-muted-foreground")}>
                        {entry.title}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-1 text-[9px] uppercase tracking-wide text-muted-foreground">
                      <span>{entry.networkName}</span>
                      <span>•</span>
                      <span>{entry.profileName}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
