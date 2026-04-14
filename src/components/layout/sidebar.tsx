"use client"

import Link from "next/link"
import { Box } from "lucide-react"

import { ThemeToggle } from "@/components/theme-toggle"

export function Sidebar() {
  return (
    <aside className="pointer-events-none fixed left-2.5 top-2.5 bottom-2.5 z-30">
      <div className="pointer-events-auto flex h-full w-12 flex-col items-center rounded-[1.4rem] border border-border/60 bg-background/80 shadow-lg backdrop-blur-xl">
        <div className="flex w-full flex-col items-center gap-2 px-1.5 py-3.5 overflow-hidden">
          <Link href="/" className="flex flex-col items-center gap-2 font-bold tracking-tighter">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10 text-primary border border-primary/20 shrink-0">
              <Box className="h-4.5 w-4.5" />
            </div>
            <div className="flex flex-col items-center text-[11px] font-extrabold uppercase leading-[0.92] tracking-[0.12em] text-muted-foreground">
              <span>P</span>
              <span>L</span>
              <span>A</span>
              <span>N</span>
              <span>N</span>
              <span>E</span>
              <span>R</span>
            </div>
          </Link>
        </div>

        <div className="flex-1" />

        <div className="flex w-full items-center justify-center px-1.5 py-2">
          <div className="rounded-xl border border-border/60 bg-background/70 shadow-sm">
            <ThemeToggle />
          </div>
        </div>
      </div>
    </aside>
  )
}
