"use client"

import * as React from "react"
import { Calendar, History, LayoutGrid } from "lucide-react"

import { Content } from "@/lib/api/contents"
import { Network } from "@/lib/api/networks"
import { ProfileWithNetwork } from "@/lib/api/profiles"
import { Task } from "@/lib/api/tasks"
import { cn } from "@/lib/utils"
import { CreateNetworkDialog } from "@/components/networks/create-network-dialog"
import { NetworkGalleryCard, NewNetworkCard } from "@/components/networks/network-gallery-card"
import { GlobalEditorialCalendar } from "@/components/dashboard/global-editorial-calendar"
import { GlobalWeekView } from "@/components/dashboard/global-week-view"

interface DashboardViewProps {
  networks: Network[]
  profiles: ProfileWithNetwork[]
  contents: Content[]
  tasks: Task[]
}

const tabs = [
  { id: "networks", label: "Réseaux sociaux", icon: LayoutGrid },
  { id: "calendar", label: "Calendrier", icon: Calendar },
  { id: "week", label: "Cette semaine", icon: History },
] as const

export function DashboardView({ networks, profiles, contents, tasks }: DashboardViewProps) {
  const [activeTab, setActiveTab] =
    React.useState<(typeof tabs)[number]["id"]>("networks")

  return (
    <div className="flex flex-col h-full bg-background animate-in fade-in duration-700">
      <header className="flex h-12 items-center justify-between px-4 border-b border-border/40 sticky top-0 bg-background/95 backdrop-blur z-20">
        <div className="flex items-center gap-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1 rounded-md transition-colors text-sm",
                activeTab === tab.id
                  ? "bg-muted text-foreground font-bold"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
              )}
            >
              <tab.icon className="h-4 w-4" />
              <span className="tracking-tight">{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1">
          {activeTab === "networks" && <CreateNetworkDialog trigger="button" />}
        </div>
      </header>

      <main className="flex-1 overflow-y-auto">
        {activeTab === "networks" ? (
          <div className="p-8 lg:p-12">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
              {networks.map((network, index) => (
                <NetworkGalleryCard
                  key={network.id}
                  network={network}
                  previousNetworkId={networks[index - 1]?.id}
                  nextNetworkId={networks[index + 1]?.id}
                />
              ))}
              <NewNetworkCard />
            </div>
          </div>
        ) : activeTab === "calendar" ? (
          <GlobalEditorialCalendar
            profiles={profiles}
            contents={contents}
            tasks={tasks}
            networks={networks}
          />
        ) : (
          <GlobalWeekView profiles={profiles} contents={contents} tasks={tasks} networks={networks} />
        )}
      </main>
    </div>
  )
}
