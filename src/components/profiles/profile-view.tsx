"use client"

import * as React from "react"
import { format, isThisWeek } from "date-fns"
import { ArrowLeft, ExternalLink } from "lucide-react"
import Link from "next/link"
import { fr } from "date-fns/locale"

import { 
  calculateUnifiedQueue,
  getPlannedPublicationDateForIndex, 
  getPlannedPublicationDatesForWeek 
} from "@/lib/content-planning"
import { ContentBoard } from "@/lib/api/content-boards"
import { ProfileWithNetwork } from "@/lib/api/profiles"
import { Task } from "@/lib/api/tasks"
import { Content } from "@/lib/api/contents"
import { buttonVariants } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { parseStoredDate } from "@/lib/date"
import { cn } from "@/lib/utils"
import { AllPostsTable } from "@/components/contents/all-posts-table"
import { CreateContentBoardDialog } from "@/components/contents/create-content-board-dialog"
import { DeleteContentBoardButton } from "@/components/contents/delete-content-board-button"
import { CalendarToolbar } from "@/components/calendar/calendar-toolbar"
import { EditorialCalendar } from "@/components/calendar/editorial-calendar"
import { CreateTaskDialog } from "@/components/tasks/create-task-dialog"
import { CreateContentDialog } from "@/components/contents/create-content-dialog"

interface ProfileViewProps {
  profile: ProfileWithNetwork
  contentBoards: ContentBoard[]
  tasks: Task[]
  contents: Content[]
}

export function ProfileView({ profile, contentBoards, tasks, contents }: ProfileViewProps) {
  const [activeTab, setActiveTab] = React.useState("week")

  const planningQueue = React.useMemo(() => {
    return calculateUnifiedQueue({ profile, contents, tasks })
  }, [contents, tasks, profile])

  const plannedDateByItemId = React.useMemo(() => {
    return new Map(
      planningQueue.map((item, index) => [
        item.id,
        item.publication_date ?? getPlannedPublicationDateForIndex(profile, index),
      ])
    )
  }, [planningQueue, profile])

  const plannedPublicationDates = React.useMemo(
    () => Object.fromEntries(plannedDateByItemId),
    [plannedDateByItemId]
  )

  // Créer un dictionnaire pour que le calendrier puisse retrouver le titre d'un "sujet à définir" virtuel
  const virtualItemsByDate = React.useMemo(() => {
    const map = new Map<string, { id: string, title: string, type: 'task' | 'content' | 'placeholder' }>()
    
    // On ne planifie virtuellement que les items qui n'ont pas de date manuelle
    const itemsToPlan = planningQueue.filter(item => !item.publication_date)
    
    itemsToPlan.forEach((item, index) => {
      const virtualDate = getPlannedPublicationDateForIndex(profile, index)
      if (virtualDate) {
        map.set(virtualDate, { id: item.id, title: item.title, type: item.type as any })
      }
    })
    return map
  }, [planningQueue, profile])
  const currentWeekPlannedSlots = React.useMemo(
    () => getPlannedPublicationDatesForWeek(profile, new Date()),
    [profile]
  )

  const weekTarget = currentWeekPlannedSlots.length


  const visibleItems = React.useMemo(() => {
    // Filtrage pour la vue semaine (tout cumulé)
    return planningQueue.filter((item) => {
      const effectivePublicationDate = item.publication_date ?? plannedDateByItemId.get(item.id)
      if (!effectivePublicationDate) return false
      return isThisWeek(parseStoredDate(effectivePublicationDate), { locale: fr, weekStartsOn: 1 })
    })
  }, [planningQueue, plannedDateByItemId])

  const visibleContents = React.useMemo(() => {
    if (activeTab === "posted") {
      return contents.filter((content) => content.publication_status === "published")
    }
    if (activeTab === "all") {
      return contents
    }
    if (activeTab === "week") {
      const weekIds = new Set(visibleItems.filter(i => i.type === 'content').map(i => i.id))
      return contents.filter(c => weekIds.has(c.id))
    }
    return []
  }, [activeTab, contents, visibleItems])

  const [isAddTaskOpen, setIsAddTaskOpen] = React.useState(false)
  const [addTaskInitialDate, setAddTaskInitialDate] = React.useState<Date>()

  // Statut pour la création de contenu (Promotion depuis sujet virtuel)
  const [isCreateContentOpen, setIsCreateContentOpen] = React.useState(false)
  const [initialContentTitle, setInitialContentTitle] = React.useState("")
  const [initialContentDate, setInitialContentDate] = React.useState<Date>()
  const [initialTaskId, setInitialTaskId] = React.useState<string | null>(null)

  const handleCalendarAddTask = (date: Date) => {
    setAddTaskInitialDate(date)
    setIsAddTaskOpen(true)
  }

  const handleCalendarItemClick = (
    item: { id: string, title: string, type: 'task' | 'placeholder' | 'content' }, 
    dateString: string
  ) => {
    if (item.type === 'task') {
      setInitialContentTitle(item.title)
      setInitialContentDate(parseStoredDate(dateString))
      setInitialTaskId(item.id)
      setIsCreateContentOpen(true)
    }
  }

  const showContentSection = activeTab === "week" || activeTab === "posted" || activeTab === "all"
  const weekPlannedCount = activeTab === "week" ? visibleItems.length : 0
  const allTabBoards = React.useMemo(() => {
    const knownBoardIds = new Set(contentBoards.map((board) => board.id))
    const persistedBoards = contentBoards.map((board) => ({
      id: board.id,
      name: board.name,
      contents: contents.filter((content) => content.board_id === board.id),
    }))

    const unassignedContents = contents.filter(
      (content) => !content.board_id || !knownBoardIds.has(content.board_id)
    )

    if (unassignedContents.length > 0 || persistedBoards.length === 0) {
      persistedBoards.unshift({
        id: "unassigned",
        name: persistedBoards.length === 0 ? "Tableau principal" : "Sans tableau",
        contents: unassignedContents,
      })
    }

    return persistedBoards
  }, [contentBoards, contents])
  const boardCreationStartIndexById = React.useMemo(() => {
    return new Map(
      allTabBoards.map((board, index) => [board.id, contents.length + index] as const)
    )
  }, [allTabBoards, contents.length])

  return (
    <div className="flex flex-col h-full bg-background animate-in fade-in duration-700">
      <CalendarToolbar activeTab={activeTab} setActiveTab={setActiveTab} />

      <div className="px-8 py-6 border-b border-border/20 bg-muted/5">
        <div className="max-w-(--breakpoint-2xl) mx-auto w-full flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href={profile.networks ? `/networks/${profile.networks.slug}` : "/"}
              className={cn(buttonVariants({ variant: "ghost", size: "icon-sm" }), "-ml-2")}
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight">{profile.name}</h1>
                <Badge variant="secondary" className="px-2 py-0 h-5 text-[10px] font-bold uppercase tracking-wider bg-primary/10 text-primary border-primary/20">
                  {profile.networks?.name || "Network"}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">Workspace Management & Content Planning</p>
              {(profile.planned_posts_count || profile.weekly_publication_frequency || profile.publication_start_date) && (
                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                  {profile.planned_posts_count && (
                    <Badge variant="outline" className="h-6 px-2.5 font-medium">
                      {profile.planned_posts_count} posts planned
                    </Badge>
                  )}
                  {profile.weekly_publication_frequency && (
                    <Badge variant="outline" className="h-6 px-2.5 font-medium">
                      {profile.weekly_publication_frequency} per week
                    </Badge>
                  )}
                  {!profile.weekly_publication_frequency && profile.planned_posts_count && (
                    <Badge variant="outline" className="h-6 px-2.5 font-medium">
                      Monthly pacing
                    </Badge>
                  )}
                  {profile.publication_start_date && (
                    <Badge variant="outline" className="h-6 px-2.5 font-medium">
                      Starts {format(parseStoredDate(profile.publication_start_date), "MMM d, yyyy")}
                    </Badge>
                  )}
                  {profile.active_days && profile.active_days.length > 0 && (
                    <Badge variant="outline" className="h-6 px-2.5 font-medium border-primary/30 text-primary">
                      {profile.active_days.join(", ")}
                    </Badge>
                  )}
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
            {profile.profile_url && (
              <a
                href={profile.profile_url}
                target="_blank"
                rel="noreferrer"
                className={cn(buttonVariants({ variant: "outline", size: "sm" }), "gap-2")}
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Visit Profile
              </a>
            )}
            {activeTab === "all" && (
              <CreateContentBoardDialog profileId={profile.id} triggerLabel="New Content" />
            )}
          </div>
        </div>
      </div>

      <main className="flex-1 overflow-hidden flex flex-col">
        {activeTab === "calendar" ? (
          <div className="flex-1 overflow-auto">
            <EditorialCalendar
              tasks={tasks}
              contents={contents}
              profilePlan={profile}
              plannedPublicationDates={plannedPublicationDates}
              virtualItemsByDate={virtualItemsByDate}
              onAddTask={handleCalendarAddTask}
              onClickVirtualItem={handleCalendarItemClick}
            />
          </div>
        ) : (
          <div className="flex-1 p-6 max-w-(--breakpoint-2xl) mx-auto w-full overflow-y-auto">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <section className="lg:col-span-12 h-full flex flex-col gap-4">
                {showContentSection && (
                  <>
                    <div className="flex items-center justify-between gap-3">
                      <h2 className="text-xl font-bold tracking-tight">
                        {activeTab === "week"
                          ? "Posts Planned This Week"
                          : activeTab === "posted"
                            ? "Published Content"
                            : "Sujets de contenus"}
                      </h2>
                      {activeTab === "week" && (
                        <Badge variant="outline" className="h-6 px-2.5 font-medium">
                          {weekPlannedCount}/{weekTarget} planned this week
                        </Badge>
                      )}
                    </div>

                    {activeTab === "week" ? (
                      <AllPostsTable
                        contents={visibleContents}
                        profileId={profile.id}
                        profilePlan={profile}
                        plannedPublicationDates={plannedPublicationDates}
                      />
                    ) : activeTab === "all" ? (
                      <div className="flex flex-col gap-4">
                        {allTabBoards.map((board) => (
                          <section
                            key={board.id}
                            className="flex flex-col gap-3 rounded-xl border border-border/35 bg-card p-3"
                          >
                            <div className="flex items-center justify-between gap-4">
                              <h3 className="text-sm font-semibold tracking-tight">{board.name}</h3>
                              <div className="flex items-center gap-1">
                                <Badge variant="outline" className="h-5 px-2 text-[11px] font-medium">
                                  {board.contents.length} sujet{board.contents.length > 1 ? "s" : ""}
                                </Badge>
                                {board.id !== "unassigned" && (
                                  <DeleteContentBoardButton
                                    boardId={board.id}
                                    boardName={board.name}
                                    profileId={profile.id}
                                  />
                                )}
                              </div>
                            </div>

                            <AllPostsTable
                              contents={board.contents}
                              profileId={profile.id}
                              allowQuickCreate
                              profilePlan={profile}
                              plannedPublicationDates={plannedPublicationDates}
                              boardId={board.id === "unassigned" ? null : board.id}
                              creationStartIndex={boardCreationStartIndexById.get(board.id)}
                            />
                          </section>
                        ))}
                      </div>
                    ) : (
                      <AllPostsTable
                        contents={visibleContents}
                        profileId={profile.id}
                        profilePlan={profile}
                        plannedPublicationDates={plannedPublicationDates}
                      />
                    )}
                  </>
                )}
              </section>
            </div>
          </div>
        )}
      </main>

      {/* Instance contrôlée pour l'ajout rapide depuis le calendrier */}
      <CreateTaskDialog 
        profileId={profile.id} 
        open={isAddTaskOpen} 
        onOpenChange={setIsAddTaskOpen}
        initialDate={addTaskInitialDate}
      />

      {/* Instance contrôlée pour la promotion d'un sujet en post */}
      <CreateContentDialog
        profileId={profile.id}
        open={isCreateContentOpen}
        onOpenChange={setIsCreateContentOpen}
        initialTitle={initialContentTitle}
        initialDate={initialContentDate}
        initialTaskId={initialTaskId}
      />
    </div>
  )
}
