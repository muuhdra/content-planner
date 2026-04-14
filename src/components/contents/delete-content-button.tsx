"use client"

import { useTransition } from "react"
import { Loader2, Trash2 } from "lucide-react"

import { deleteContentAction } from "@/app/content-actions"
import { Button } from "@/components/ui/button"

interface DeleteContentButtonProps {
  contentId: string
  profileId: string
}

export function DeleteContentButton({ contentId, profileId }: DeleteContentButtonProps) {
  const [isPending, startTransition] = useTransition()

  function handleDelete() {
    if (!window.confirm("Supprimer ce contenu ?")) {
      return
    }

    startTransition(async () => {
      try {
        await deleteContentAction(contentId, profileId)
      } catch {
        window.alert("La suppression du contenu a échoué.")
      }
    })
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      className="shrink-0 text-muted-foreground hover:text-destructive"
      disabled={isPending}
      onClick={handleDelete}
      aria-label="Supprimer le contenu"
    >
      {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
    </Button>
  )
}
