"use client"

import * as React from "react"
import {
  addWeeks,
  eachDayOfInterval,
  endOfWeek,
  format,
  isSameDay,
  startOfWeek,
  subWeeks,
} from "date-fns"
import { fr } from "date-fns/locale"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { Content } from "@/lib/api/contents"
import { Network } from "@/lib/api/networks"
import { ProfileWithNetwork } from "@/lib/api/profiles"
import { Task } from "@/lib/api/tasks"
import { buildDashboardWeekEntries } from "@/lib/dashboard-planning"
import { parseStoredDate } from "@/lib/date"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

interface GlobalWeekViewProps {
  profiles: ProfileWithNetwork[]
  contents: Content[]
  tasks: Task[]
  networks: Network[]
}

export function GlobalWeekView({ profiles, contents, tasks, networks }: GlobalWeekViewProps) {
  const [currentWeekDate, setCurrentWeekDate] = React.useState(new Date())

  const weekStart = startOfWeek(currentWeekDate, { weekStartsOn: 1 })
  const weekEnd = endOfWeek(currentWeekDate, { weekStartsOn: 1 })
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd })

  const networkColorsBySlug = React.useMemo(
    () => Object.fromEntries(networks.map((network) => [network.slug, network.color ?? null])),
    [networks]
  )

  const entries = React.useMemo(
    () => buildDashboardWeekEntries(profiles, contents, tasks, currentWeekDate, networkColorsBySlug),
    [contents, tasks, currentWeekDate, networkColorsBySlug, profiles]
  )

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
    <div className="flex flex-col h-full animate-in fade-in duration-500">
      <div className="flex items-center justify-between px-6 py-4 border-b border-border/20">
        <div className="flex flex-col">
          <h2 className="text-xl font-bold tracking-tight">
            {format(weekStart, "d MMM", { locale: fr })} - {format(weekEnd, "d MMM yyyy", { locale: fr })}
          </h2>
          <div className="mt-2">
            <Badge variant="outline" className="h-6 px-2.5 font-medium">
              {entries.length} post{entries.length > 1 ? "s" : ""} prevu
              {entries.length > 1 ? "s" : ""} cette semaine
            </Badge>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setCurrentWeekDate(subWeeks(currentWeekDate, 1))}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" className="h-8 px-3 text-xs font-bold" onClick={() => setCurrentWeekDate(new Date())}>
            Today
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setCurrentWeekDate(addWeeks(currentWeekDate, 1))}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-7 gap-4 p-6">
        {weekDays.map((day) => {
          const dayEntries = entries.filter((entry) =>
            isSameDay(parseStoredDate(entry.publicationDate), day)
          )

          return (
            <section key={day.toString()} className="rounded-xl border border-border/40 bg-card p-3">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-[11px] uppercase tracking-widest text-muted-foreground">
                    {format(day, "EEEE", { locale: fr })}
                  </span>
                  <span className="text-sm font-semibold tracking-tight">
                    {format(day, "d MMM", { locale: fr })}
                  </span>
                </div>
                <Badge variant="outline" className="h-5 px-2 text-[11px] font-medium">
                  {dayEntries.length}
                </Badge>
              </div>

              <div className="space-y-2">
                {dayEntries.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-border/50 px-3 py-4 text-xs text-muted-foreground">
                    Aucun post prevu.
                  </div>
                ) : (
                  dayEntries.map((entry) => (
                    <div
                      key={entry.id}
                      className={cn(
                        "rounded-lg border px-3 py-2 text-[12px]",
                        getEntryClasses(entry.publicationStatus)
                      )}
                    >
                      <div className="flex items-center gap-2">
                        <div
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: entry.networkColor ?? "#64748b" }}
                        />
                        <span className={cn("truncate font-medium", entry.isPlaceholder && "italic text-muted-foreground")}>
                          {entry.title}
                        </span>
                      </div>
                      <div className="mt-1 text-[10px] uppercase tracking-wide text-muted-foreground">
                        {entry.networkName} • {entry.profileName}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}
