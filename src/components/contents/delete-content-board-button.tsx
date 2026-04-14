"use client"

import { useTransition } from "react"
import { Loader2, Trash2 } from "lucide-react"

import { deleteContentBoardAction } from "@/app/content-actions"
import { Button } from "@/components/ui/button"

interface DeleteContentBoardButtonProps {
  boardId: string
  boardName: string
  profileId: string
}

export function DeleteContentBoardButton({
  boardId,
  boardName,
  profileId,
}: DeleteContentBoardButtonProps) {
  const [isPending, startTransition] = useTransition()

  function handleDelete() {
    if (
      !window.confirm(
        `Supprimer le tableau "${boardName}" ? Les sujets resteront conserves et passeront dans Sans tableau.`
      )
    ) {
      return
    }

    startTransition(async () => {
      try {
        await deleteContentBoardAction(boardId, profileId)
      } catch {
        window.alert("La suppression du tableau a echoue.")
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
      aria-label={`Supprimer le tableau ${boardName}`}
    >
      {isPending ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <Trash2 className="h-3.5 w-3.5" />
      )}
    </Button>
  )
}
