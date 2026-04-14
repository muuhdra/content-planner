"use client"

import { useEffect, useState, useTransition } from "react"
import { Checkbox } from "@/components/ui/checkbox"
import { toggleTaskAction } from "@/app/actions"

export function TaskCheckbox({ taskId, profileId, defaultChecked }: { taskId: string, profileId: string, defaultChecked: boolean }) {
  const [isPending, startTransition] = useTransition()
  const [checked, setChecked] = useState(defaultChecked)

  useEffect(() => {
    setChecked(defaultChecked)
  }, [defaultChecked])

  return (
    <Checkbox 
      checked={checked}
      disabled={isPending}
      onCheckedChange={(nextChecked) => {
        const normalizedChecked = Boolean(nextChecked)
        setChecked(normalizedChecked)
        startTransition(async () => {
          try {
            await toggleTaskAction(taskId, normalizedChecked, profileId)
          } catch {
            setChecked(!normalizedChecked)
          }
        })
      }}
      className="h-5 w-5 rounded-md border-border/70 data-checked:bg-primary"
    />
  )
}
