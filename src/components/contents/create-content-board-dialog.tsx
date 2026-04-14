"use client"

import * as React from "react"
import { FolderPlus, Loader2 } from "lucide-react"

import { createContentBoardAction } from "@/app/content-actions"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { getErrorMessage } from "@/lib/errors"

interface CreateContentBoardDialogProps {
  profileId: string
  triggerLabel?: string
}

export function CreateContentBoardDialog({
  profileId,
  triggerLabel = "New Table",
}: CreateContentBoardDialogProps) {
  const [open, setOpen] = React.useState(false)
  const [name, setName] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const [isPending, startTransition] = React.useTransition()

  function resetState() {
    setName("")
    setError(null)
  }

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)

    if (!nextOpen) {
      resetState()
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const trimmedName = name.trim()

    if (!trimmedName) {
      setError("Donnez un nom a ce tableau.")
      return
    }

    setError(null)
    startTransition(async () => {
      try {
        await createContentBoardAction({
          profile_id: profileId,
          name: trimmedName,
        })
        setOpen(false)
        resetState()
      } catch (error) {
        setError(getErrorMessage(error, "Impossible de creer ce tableau"))
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button variant="outline" size="sm" className="gap-2" />}>
        <FolderPlus className="h-4 w-4" />
        {triggerLabel}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[420px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Create a Content Table</DialogTitle>
            <DialogDescription>
              Create a named table to organize your topics by theme.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <Input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Addiction digitale"
              autoFocus
            />
            {error && <p className="text-sm font-medium text-destructive">{error}</p>}
          </div>

          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Table
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
