"use client"

import { 
  Calendar as CalendarIcon, 
  MessageSquare, 
  LayoutGrid, 
  History
} from "lucide-react"
import { cn } from "@/lib/utils"

interface CalendarToolbarProps {
  activeTab: string
  setActiveTab: (tab: string) => void
}

const tabs = [
  { id: "week", name: "Cette semaine", icon: History },
  { id: "calendar", name: "Calendrier", icon: CalendarIcon },
  { id: "all", name: "Sujets de contenus", icon: LayoutGrid },
  { id: "posted", name: "Postés", icon: MessageSquare },
]

export function CalendarToolbar({ activeTab, setActiveTab }: CalendarToolbarProps) {
  return (
    <div className="flex h-12 items-center px-4 border-b border-border/40 bg-background/95 backdrop-blur z-20">
      <div className="flex items-center gap-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "flex items-center gap-2 px-3 py-1.5 rounded-md transition-all text-sm font-medium",
              activeTab === tab.id 
                ? "bg-muted text-foreground font-bold shadow-sm" 
                : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
            )}
          >
            <tab.icon className={cn("h-4 w-4", activeTab === tab.id ? "text-primary" : "text-muted-foreground")} />
            <span className="tracking-tight">{tab.name}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
