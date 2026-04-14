"use client"

import * as React from "react"
import { useState, useTransition } from "react"
import { format } from "date-fns"
import { Plus, Loader2, CalendarIcon } from "lucide-react"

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
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { createTaskAction } from "@/app/actions"
import { formatDateForDatabase } from "@/lib/date"
import { getErrorMessage } from "@/lib/errors"
import { cn } from "@/lib/utils"

export function CreateTaskDialog({ 
  profileId,
  open: controlledOpen,
  onOpenChange: setControlledOpen,
  initialDate
}: { 
  profileId: string,
  open?: boolean,
  onOpenChange?: (open: boolean) => void,
  initialDate?: Date
}) {
  const [internalOpen, setInternalOpen] = useState(false)
  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : internalOpen
  const setOpen = isControlled ? setControlledOpen! : setInternalOpen

  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  
  const [date, setDate] = useState<Date | undefined>(initialDate)

  // Synchroniser la date initiale quand elle change (ex: clic sur un autre jour du calendrier)
  React.useEffect(() => {
    if (initialDate) setDate(initialDate)
  }, [initialDate])

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)

    if (!nextOpen) {
      setError(null)
      setDate(undefined)
    }
  }

  async function onSubmit(formData: FormData) {
    setError(null)
    const title = formData.get("title") as string
    const description = formData.get("description") as string
    const priority = formData.get("priority") as "low" | "medium" | "high"
    
    if (!title?.trim()) {
      setError("Title is required.")
      return
    }

    startTransition(async () => {
      try {
        await createTaskAction({
          profile_id: profileId,
          title,
          description,
          priority: priority || "medium",
          due_date: date ? formatDateForDatabase(date) : null,
          status: "todo",
          is_treated: false,
        })
        setOpen(false)
        setDate(undefined)
      } catch (error) {
        setError(getErrorMessage(error, "Failed to create task"))
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {!isControlled && (
        <DialogTrigger render={<Button size="sm" className="gap-2 shrink-0 bg-primary/90 text-primary-foreground hover:bg-primary" />}>
          <Plus className="h-4 w-4" />
          New Task
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-[425px]">
        <form action={onSubmit}>
          <DialogHeader>
            <DialogTitle>Add a Task/Topic</DialogTitle>
            <DialogDescription>
              Create a new content idea, script to write, or video to edit.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-5 py-5">
            <div className="grid gap-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" name="title" required placeholder="e.g. Write script for RSC" autoComplete="off" />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="description">Description (Optional)</Label>
              <Textarea id="description" name="description" placeholder="Notes..." className="min-h-[80px]" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="priority">Priority</Label>
                <Select name="priority" defaultValue="medium">
                  <SelectTrigger>
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label>Due Date (Optional)</Label>
                <Popover>
                  <PopoverTrigger
                    render={
                      <Button
                        variant={"outline"}
                        className={cn(
                          "justify-start text-left font-normal border-border/60",
                          !date && "text-muted-foreground"
                        )}
                      />
                    }
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, "PPP") : <span>Pick a date</span>}
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={setDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            {error && <p className="text-sm font-medium text-destructive">{error}</p>}
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Task
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
