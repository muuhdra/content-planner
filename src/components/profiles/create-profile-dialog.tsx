"use client"

import { useState } from "react"
import { useTransition } from "react"
import { Plus, Loader2 } from "lucide-react"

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
import { Textarea } from "@/components/ui/textarea"
import { createProfileAction } from "@/app/actions"
import { getErrorMessage } from "@/lib/errors"
import { calculateWeeklyPublicationFrequency } from "@/lib/publication-plan"
import { formatDateForDatabase } from "@/lib/date"

interface CreateProfileDialogProps {
  networkId: string
  networkSlug: string
}

export function CreateProfileDialog({ networkId, networkSlug }: CreateProfileDialogProps) {
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [plannedPostsCount, setPlannedPostsCount] = useState("12")
  const [publicationStartDate, setPublicationStartDate] = useState("")

  const plannedPostsCountValue = Number.parseInt(plannedPostsCount || "0", 10)
  const frequencyPreview = calculateWeeklyPublicationFrequency(plannedPostsCountValue)
  const isMonthlyOnlyPreview =
    Number.isFinite(plannedPostsCountValue) &&
    plannedPostsCountValue > 0 &&
    !frequencyPreview

  function resetDialogState() {
    setError(null)
    setPlannedPostsCount("12")
    setPublicationStartDate("")
  }

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) {
      setPublicationStartDate((currentValue) => currentValue || formatDateForDatabase(new Date()))
    }

    setOpen(nextOpen)

    if (!nextOpen) {
      resetDialogState()
    }
  }

  async function onSubmit(formData: FormData) {
    setError(null)
    const name = formData.get("name") as string
    const handle = formData.get("handle") as string
    const profileUrl = formData.get("profile_url") as string
    const description = formData.get("description") as string
    const parsedPlannedPostsCount = Number.parseInt(plannedPostsCount, 10)

    if (!name?.trim()) {
      setError("Name is required.")
      return
    }

    if (!Number.isFinite(parsedPlannedPostsCount) || parsedPlannedPostsCount <= 0) {
      setError("Choose how many posts you want Planner to spread.")
      return
    }

    if (!publicationStartDate) {
      setError("Pick the date you want to start publishing.")
      return
    }

    startTransition(async () => {
      try {
        await createProfileAction({
          network_id: networkId,
          name,
          handle,
          profile_url: profileUrl || null,
          description,
          planned_posts_count: parsedPlannedPostsCount,
          weekly_publication_frequency: frequencyPreview ?? null,
          publication_start_date: publicationStartDate,
        }, networkSlug)
        setOpen(false)
        resetDialogState()
      } catch (error) {
        setError(getErrorMessage(error, "Something went wrong"))
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button className="gap-2 shrink-0" />}>
        <Plus className="h-4 w-4" />
        Add Profile
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <form action={onSubmit}>
          <DialogHeader>
            <DialogTitle>Create Profile</DialogTitle>
            <DialogDescription>
              Add a profile and let Planner prepare its publication rhythm.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Profile Name</Label>
              <Input
                id="name"
                name="name"
                placeholder="e.g. My Personal Account"
                className="col-span-3"
                autoComplete="off"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="handle">Handle (@username)</Label>
              <Input
                id="handle"
                name="handle"
                placeholder="e.g. @janedoe"
                className="col-span-3"
                autoComplete="off"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="profile_url">Profile Link (Optional)</Label>
              <Input
                id="profile_url"
                name="profile_url"
                type="url"
                placeholder="https://..."
                autoComplete="off"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Description (Optional)</Label>
              <Textarea
                id="description"
                name="description"
                placeholder="A short note about this profile..."
                className="resize-none"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="planned-posts-count">How many posts do you want to publish per month?</Label>
              <Input
                id="planned-posts-count"
                type="number"
                inputMode="numeric"
                min="1"
                step="1"
                value={plannedPostsCount}
                onChange={(event) => setPlannedPostsCount(event.target.value)}
                placeholder="e.g. 12"
              />
            </div>
            <div className="rounded-xl border border-border/60 bg-muted/20 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Planning Preview
              </p>
              <p className="mt-1 text-sm font-medium text-foreground">
                {isMonthlyOnlyPreview
                  ? `Planner will spread ${plannedPostsCountValue} post${plannedPostsCountValue > 1 ? "s" : ""} across the month and only schedule the weeks that need one.`
                  : `Planner recommends ${frequencyPreview ?? 2} post${(frequencyPreview ?? 2) > 1 ? "s" : ""} per week.`}
              </p>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="publication-start-date">Start publishing from</Label>
              <Input
                id="publication-start-date"
                type="date"
                value={publicationStartDate}
                onChange={(event) => setPublicationStartDate(event.target.value)}
              />
            </div>
            {error && (
              <p className="text-sm font-medium text-destructive">{error}</p>
            )}
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Profile
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
