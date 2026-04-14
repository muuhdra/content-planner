"use client"

import { useState, useTransition } from "react"
import { ChevronDown, Loader2 } from "lucide-react"

import { createNetworkAction } from "@/app/actions"
import { NETWORK_PRESETS, getNetworkPreset } from "@/lib/network-presets"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { getErrorMessage } from "@/lib/errors"
import { slugify, splitCommaSeparatedValues } from "@/lib/strings"

const CUSTOM_PRESET = "custom"
const DEFAULT_COLOR = "#4F46E5"

type CreateNetworkDialogProps = {
  trigger: "button" | "card"
}

export function CreateNetworkDialog({ trigger }: CreateNetworkDialogProps) {
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [presetSlug, setPresetSlug] = useState<string>(CUSTOM_PRESET)
  const currentPreset =
    (presetSlug === CUSTOM_PRESET ? null : getNetworkPreset(presetSlug)) ?? null

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen)

    if (!nextOpen) {
      setError(null)
      setPresetSlug(CUSTOM_PRESET)
    }
  }

  async function onSubmit(formData: FormData) {
    setError(null)

    const customName = String(formData.get("name") ?? "").trim()
    const customColor = String(formData.get("color") ?? "").trim() || DEFAULT_COLOR
    const customIcon = String(formData.get("icon") ?? "").trim() || "generic"
    const activeDays = splitCommaSeparatedValues(String(formData.get("active_days") ?? ""))
    const preset = currentPreset ?? getNetworkPreset(customName)
    const name = preset?.name ?? customName
    const slug = preset?.slug ?? slugify(name)
    const color = preset?.color ?? customColor
    const icon = preset?.icon ?? customIcon

    if (!name) {
      setError("Name is required.")
      return
    }

    if (!slug) {
      setError("The network name must contain letters or numbers.")
      return
    }

    startTransition(async () => {
      try {
        await createNetworkAction({
          name,
          slug,
          icon,
          color,
          active_days: activeDays,
        })
        setOpen(false)
      } catch (error) {
        setError(getErrorMessage(error, "Failed to create network"))
      }
    })
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {trigger === "button" ? (
        <DialogTrigger
          render={<Button size="sm" className="h-8 gap-1.5 bg-[#0077D6] hover:bg-[#0077D6]/90 text-white font-bold px-3" />}
        >
          New
          <ChevronDown className="h-3.5 w-3.5 opacity-70" />
        </DialogTrigger>
      ) : (
        <DialogTrigger
          render={
            <button className="group flex flex-col overflow-hidden rounded-xl border border-dashed border-border/40 bg-transparent transition-all hover:bg-muted/30 hover:border-border/60 min-h-[180px] items-center justify-center" />
          }
        >
          <div className="flex flex-col items-center gap-2 text-muted-foreground/40 group-hover:text-muted-foreground/60 transition-colors">
            <span className="text-2xl font-light">+</span>
            <span className="text-sm font-medium">New network</span>
          </div>
        </DialogTrigger>
      )}

      <DialogContent className="sm:max-w-[425px]">
        <form action={onSubmit}>
          <DialogHeader>
            <DialogTitle>Create Network</DialogTitle>
            <DialogDescription>
              Add a social network workspace to organize profiles, tasks, and content.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="preset">Network</Label>
              <Select
                value={presetSlug}
                onValueChange={(value) => setPresetSlug(value ?? CUSTOM_PRESET)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a network" />
                </SelectTrigger>
                <SelectContent>
                  {NETWORK_PRESETS.map((preset) => (
                    <SelectItem key={preset.slug} value={preset.slug}>
                      {preset.name}
                    </SelectItem>
                  ))}
                  <SelectItem value={CUSTOM_PRESET}>Custom</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {currentPreset ? (
              <div className="rounded-xl border border-border/60 bg-muted/20 p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Default identity
                </p>
                <p className="mt-1 text-sm font-medium text-foreground">
                  {currentPreset.name} will use its original icon and base color automatically.
                </p>
              </div>
            ) : (
              <>
                <div className="grid gap-2">
                  <Label htmlFor="name">Name</Label>
                  <Input id="name" name="name" placeholder="e.g. Bluesky" autoComplete="off" required />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="icon">Icon</Label>
                    <Select name="icon" defaultValue="generic">
                      <SelectTrigger>
                        <SelectValue placeholder="Select an icon" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="instagram">Instagram</SelectItem>
                        <SelectItem value="x">X</SelectItem>
                        <SelectItem value="tiktok">TikTok</SelectItem>
                        <SelectItem value="linkedin">LinkedIn</SelectItem>
                        <SelectItem value="youtube">YouTube</SelectItem>
                        <SelectItem value="pinterest">Pinterest</SelectItem>
                        <SelectItem value="generic">Generic</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="color">Color</Label>
                    <Input id="color" name="color" type="color" defaultValue={DEFAULT_COLOR} className="h-10 p-1" />
                  </div>
                </div>
              </>
            )}

            <div className="grid gap-2">
              <Label htmlFor="active_days">Active Days</Label>
              <Input
                id="active_days"
                name="active_days"
                placeholder="e.g. Monday, Wednesday, Friday"
                autoComplete="off"
              />
            </div>

            {error && <p className="text-sm font-medium text-destructive">{error}</p>}
          </div>

          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Network
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
