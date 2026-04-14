"use client"

import { useTransition } from "react"
import { CheckCircle2, Loader2 } from "lucide-react"

import { toggleContentPublishedAction } from "@/app/content-actions"
import { badgeVariants } from "@/components/ui/badge"
import { Content } from "@/lib/api/contents"
import { cn } from "@/lib/utils"

interface ContentStatusButtonProps {
  content: Content
}

export function ContentStatusButton({ content }: ContentStatusButtonProps) {
  const [isPending, startTransition] = useTransition()
  const isPublished = content.publication_status === "published"

  function handleToggleStatus() {
    startTransition(async () => {
      try {
        await toggleContentPublishedAction(content)
      } catch {
        window.alert("La mise a jour du statut a echoue.")
      }
    })
  }

  return (
    <button
      type="button"
      className={cn(
        badgeVariants({ variant: isPublished ? "default" : "secondary" }),
        "shrink-0 cursor-pointer gap-1.5 border transition-all hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-70",
        isPublished
          ? "border-emerald-500/40 bg-emerald-500 text-white hover:bg-emerald-500/90"
          : "border-border/60 hover:border-emerald-500/30 hover:bg-emerald-500/10 hover:text-emerald-700 dark:hover:text-emerald-300"
      )}
      onClick={handleToggleStatus}
      disabled={isPending}
      aria-pressed={isPublished}
      aria-label={isPublished ? "Marquer comme non publie" : "Marquer comme publie"}
    >
      {isPending ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <CheckCircle2 className="h-3.5 w-3.5" />
      )}
      {content.publication_status}
    </button>
  )
}
