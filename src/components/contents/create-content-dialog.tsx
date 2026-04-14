"use client"

import * as React from "react"
import { useState, useTransition } from "react"
import { format } from "date-fns"
import { CalendarIcon, Loader2, Plus, Link as LinkIcon } from "lucide-react"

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
import { Label } from "@/components/ui/label"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectTrigger,
  SelectValue,
  SelectItem,
} from "@/components/ui/select"
import { createContentAction } from "@/app/content-actions"
import { InsertContent } from "@/lib/api/contents"
import { formatDateForDatabase } from "@/lib/date"
import { getErrorMessage } from "@/lib/errors"
import { cn } from "@/lib/utils"

interface CreateContentDialogProps {
  profileId: string
  open?: boolean
  onOpenChange?: (open: boolean) => void
  initialTitle?: string
  initialDate?: Date
  initialTaskId?: string | null
}

export function CreateContentDialog({ 
  profileId,
  open: controlledOpen,
  onOpenChange: setControlledOpen,
  initialTitle = "",
  initialDate,
  initialTaskId = null
}: CreateContentDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false)
  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : internalOpen
  const setOpen = isControlled ? setControlledOpen! : setInternalOpen

  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [publicationStatus, setPublicationStatus] = useState<NonNullable<InsertContent["publication_status"]>>(initialDate ? "scheduled" : "draft")
  const [publicationDate, setPublicationDate] = useState<Date | undefined>(initialDate)

  // Synchronisation lors de l'ouverture contrôlée
  React.useEffect(() => {
    if (open && isControlled) {
      if (initialDate) {
        setPublicationDate(initialDate)
        setPublicationStatus("scheduled")
      }
    }
  }, [open, isControlled, initialDate])

  function resetDialogState() {
    setError(null)
    setPublicationStatus("draft")
    setPublicationDate(undefined)
  }

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)

    if (!nextOpen) {
      resetDialogState()
    }
  }

  async function onSubmit(formData: FormData) {
    setError(null)
    const title = formData.get("title") as string
    const content_type = formData.get("content_type") as string
    const publication_status = formData.get("publication_status") as InsertContent["publication_status"]
    const external_link = formData.get("external_link") as string

    if (!title?.trim()) {
      setError("Title is required.")
      return
    }

    if (publication_status === "scheduled" && !publicationDate) {
      setError("A publication date is required for scheduled content.")
      return
    }

    startTransition(async () => {
      try {
        await createContentAction({
          profile_id: profileId,
          title,
          content_type: content_type || "post",
          publication_status: publication_status || "draft",
          publication_date: publicationDate ? formatDateForDatabase(publicationDate) : null,
          task_id: initialTaskId || null,
          external_link: external_link || null,
        })
        setOpen(false)
        resetDialogState()
      } catch (error) {
        setError(getErrorMessage(error, "Failed to create content"))
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {!isControlled && (
        <DialogTrigger render={<Button variant="outline" size="sm" className="gap-2 shrink-0" />}>
          <Plus className="h-4 w-4" />
          New Content
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-[425px]">
        <form action={onSubmit}>
          <DialogHeader>
            <DialogTitle>Add Content</DialogTitle>
            <DialogDescription>
              Store your created videos, posts, or drafts here.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Title</Label>
              <Input 
                id="title" 
                name="title" 
                required 
                defaultValue={initialTitle}
                placeholder="e.g. My Awesome Reel #1" 
                autoComplete="off" 
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="content_type">Type</Label>
                <Select name="content_type" defaultValue="post">
                  <SelectTrigger>
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="post">Post</SelectItem>
                    <SelectItem value="video">Video</SelectItem>
                    <SelectItem value="reel">Reel</SelectItem>
                    <SelectItem value="story">Story</SelectItem>
                    <SelectItem value="thread">Thread</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="publication_status">Status</Label>
                <Select
                  name="publication_status"
                  value={publicationStatus}
                  onValueChange={(value) => {
                    const nextValue = value as NonNullable<InsertContent["publication_status"]>
                    setPublicationStatus(nextValue)
                    if (nextValue !== "scheduled") {
                      setPublicationDate(undefined)
                    }
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="ready">Ready</SelectItem>
                    <SelectItem value="scheduled">Scheduled</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {(publicationStatus === "scheduled" || publicationStatus === "published") && (
              <div className="grid gap-2">
                <Label>{publicationStatus === "scheduled" ? "Publication Date" : "Published On"}</Label>
                <Popover>
                  <PopoverTrigger
                    render={
                      <Button
                        variant="outline"
                        className={cn(
                          "justify-start text-left font-normal border-border/60",
                          !publicationDate && "text-muted-foreground"
                        )}
                      />
                    }
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {publicationDate ? format(publicationDate, "PPP") : <span>Pick a date</span>}
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={publicationDate}
                      onSelect={setPublicationDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            )}

            <div className="grid gap-2">
              <Label htmlFor="external_link">External Link (Optional)</Label>
              <div className="relative">
                <LinkIcon className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input id="external_link" name="external_link" className="pl-9" placeholder="https://..." />
              </div>
            </div>

            {error && <p className="text-sm font-medium text-destructive">{error}</p>}
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Content
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
