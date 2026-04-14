"use client"

import * as React from "react"
import { format } from "date-fns"
import { useRouter } from "next/navigation"
import {
  Activity,
  CalendarDays,
  ChevronRight,
  ExternalLink,
  Hash,
  Info,
  Loader2,
  Menu,
  Palette,
  Pencil,
  Trash2,
  User,
} from "lucide-react"

import { updateProfileAction, deleteProfileAction } from "@/app/actions"
import { type Profile } from "@/lib/api/profiles"
import { parseStoredDate } from "@/lib/date"
import { getErrorMessage } from "@/lib/errors"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

const PROFILE_CARD_COLORS = [
  { value: "default", label: "Default", swatch: "#3F3F46" },
  { value: "#CC4E4E", label: "Coral", swatch: "#CC4E4E" },
  { value: "#FF9E2C", label: "Amber", swatch: "#FF9E2C" },
  { value: "#95B88B", label: "Sage", swatch: "#95B88B" },
  { value: "#7297C1", label: "Sky", swatch: "#7297C1" },
  { value: "#9D82CE", label: "Lavender", swatch: "#9D82CE" },
  { value: "#E09F9F", label: "Rose", swatch: "#E09F9F" },
] as const

interface ProfileCardProps {
  profile: Profile
  networkSlug: string
}

export function ProfileCard({ profile, networkSlug }: ProfileCardProps) {
  const router = useRouter()
  const [renameOpen, setRenameOpen] = React.useState(false)
  const [propertiesOpen, setPropertiesOpen] = React.useState(false)
  const [renameValue, setRenameValue] = React.useState(profile.name)
  const [error, setError] = React.useState<string | null>(null)
  const [isPending, startTransition] = React.useTransition()

  React.useEffect(() => {
    setRenameValue(profile.name)
  }, [profile.name])

  function stopCardNavigation(event: React.SyntheticEvent) {
    event.stopPropagation()
  }

  function handleCardClick(event: React.MouseEvent) {
    if (
      (event.target as HTMLElement).closest(
        "button, input, [role='menuitem'], [data-slot='dropdown-menu-trigger'], [data-slot='dropdown-menu-content'], [data-slot='dropdown-menu-sub-content']"
      )
    ) {
      return
    }

    router.push(`/profiles/${profile.id}`)
  }

  function handleRenameSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextName = renameValue.trim()

    if (!nextName) {
      setError("Le nom du profil est requis.")
      return
    }

    setError(null)
    startTransition(async () => {
      try {
        await updateProfileAction(profile.id, networkSlug, { name: nextName })
        setRenameOpen(false)
      } catch (error) {
        setError(getErrorMessage(error, "Impossible de renommer ce profil"))
      }
    })
  }

  function handleColorChange(value: string | null) {
    if (!value) {
      return
    }

    const nextColor = value === "default" ? null : value

    startTransition(async () => {
      try {
        await updateProfileAction(profile.id, networkSlug, { card_color: nextColor })
      } catch (error) {
        window.alert(getErrorMessage(error, "Impossible de mettre a jour la couleur"))
      }
    })
  }

  function handleDelete() {
    const confirmed = window.confirm(
      `Supprimer le profil "${profile.name}" ? Cette action est irreversible.`
    )

    if (!confirmed) {
      return
    }

    startTransition(async () => {
      try {
        await deleteProfileAction(profile.id, networkSlug)
      } catch (error) {
        window.alert(getErrorMessage(error, "Impossible de supprimer ce profil"))
      }
    })
  }

  const accentColor = profile.card_color ?? null

  return (
    <>
      <div
        onClick={handleCardClick}
        className="group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-border/50 bg-card p-6 shadow-sm transition-all hover:shadow-md"
        style={
          accentColor
            ? {
                borderColor: `${accentColor}66`,
                backgroundColor: `${accentColor}14`,
                boxShadow: `inset 0 0 0 1px ${accentColor}20`,
              }
            : undefined
        }
      >
        <div className="relative flex items-start justify-between mb-6">
          <div
            className="flex h-12 w-12 items-center justify-center rounded-full border border-border/50 shadow-inner"
            style={
              accentColor
                ? {
                    backgroundColor: `${accentColor}22`,
                    borderColor: `${accentColor}45`,
                    color: accentColor,
                  }
                : undefined
            }
          >
            <User className="h-5 w-5" />
          </div>

          <div className="flex items-center gap-2">
            {!profile.is_active && (
              <Badge variant="secondary" className="text-[10px]">
                Inactive
              </Badge>
            )}

            <DropdownMenu>
              <DropdownMenuTrigger
                onClick={stopCardNavigation}
                onPointerDown={stopCardNavigation}
                render={
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className={cn(
                      "opacity-0 transition-opacity group-hover:opacity-100 data-[popup-open]:opacity-100",
                      isPending && "opacity-100"
                    )}
                  />
                }
              >
                {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Menu className="h-4 w-4" />}
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="min-w-44"
                onClick={stopCardNavigation}
                onPointerDown={stopCardNavigation}
              >
                <DropdownMenuItem
                  onPointerDown={stopCardNavigation}
                  onClick={() => {
                    setPropertiesOpen(true)
                  }}
                >
                  <Info className="h-4 w-4" />
                  View Properties
                </DropdownMenuItem>

                {profile.profile_url && (
                  <DropdownMenuItem
                    onPointerDown={stopCardNavigation}
                    onClick={() => {
                      window.open(profile.profile_url ?? "", "_blank", "noopener,noreferrer")
                    }}
                  >
                    <ExternalLink className="h-4 w-4" />
                    Open Profile Link
                  </DropdownMenuItem>
                )}

                <DropdownMenuSeparator />

                <DropdownMenuItem
                  onPointerDown={stopCardNavigation}
                  onClick={() => {
                    setError(null)
                    setRenameOpen(true)
                  }}
                >
                  <Pencil className="h-4 w-4" />
                  Rename Profile
                </DropdownMenuItem>

                <DropdownMenuSub>
                  <DropdownMenuSubTrigger onPointerDown={stopCardNavigation} onClick={stopCardNavigation}>
                    <Palette className="h-4 w-4" />
                    Card Color
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent
                    className="min-w-44"
                    onClick={stopCardNavigation}
                    onPointerDown={stopCardNavigation}
                  >
                    <DropdownMenuRadioGroup
                      value={profile.card_color ?? "default"}
                      onValueChange={handleColorChange}
                    >
                      {PROFILE_CARD_COLORS.map((color) => (
                        <DropdownMenuRadioItem
                          key={color.value}
                          value={color.value}
                          onPointerDown={stopCardNavigation}
                          onClick={stopCardNavigation}
                        >
                          <span
                            className="h-3 w-3 rounded-full border border-black/10"
                            style={{ backgroundColor: color.swatch }}
                          />
                          {color.label}
                        </DropdownMenuRadioItem>
                      ))}
                    </DropdownMenuRadioGroup>
                  </DropdownMenuSubContent>
                </DropdownMenuSub>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                  variant="destructive"
                  onPointerDown={stopCardNavigation}
                  onClick={handleDelete}
                >
                  <Trash2 className="h-4 w-4" />
                  Delete Profile
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className="relative">
          <h3 className="font-bold text-lg tracking-tight mb-1">{profile.name}</h3>
          {profile.handle && (
            <p className="text-sm font-medium text-primary mb-3">{profile.handle}</p>
          )}
          {profile.profile_url && (
            <p className="mb-3 truncate text-xs text-muted-foreground">{profile.profile_url}</p>
          )}
          {profile.description && (
            <p className="text-sm text-muted-foreground line-clamp-2">{profile.description}</p>
          )}
          {(profile.planned_posts_count || profile.weekly_publication_frequency || profile.publication_start_date) && (
            <div className="mt-4 grid gap-2 text-xs text-muted-foreground">
              {profile.planned_posts_count && (
                <div className="flex items-center gap-2">
                  <Hash className="h-3.5 w-3.5" />
                  <span>{profile.planned_posts_count} posts planned</span>
                </div>
              )}
              {profile.weekly_publication_frequency && (
                <div className="flex items-center gap-2">
                  <Activity className="h-3.5 w-3.5" />
                  <span>{profile.weekly_publication_frequency} posts per week</span>
                </div>
              )}
              {!profile.weekly_publication_frequency && profile.planned_posts_count && (
                <div className="flex items-center gap-2">
                  <Activity className="h-3.5 w-3.5" />
                  <span>Monthly pacing</span>
                </div>
              )}
              {profile.publication_start_date && (
                <div className="flex items-center gap-2">
                  <CalendarDays className="h-3.5 w-3.5" />
                  <span>Starts {format(parseStoredDate(profile.publication_start_date), "MMM d, yyyy")}</span>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="relative mt-8 flex items-center justify-between text-sm font-medium text-muted-foreground transition-colors group-hover:text-primary">
          <span className="flex items-center gap-2">Open workspace</span>
          <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </div>
      </div>

      <Dialog open={renameOpen} onOpenChange={setRenameOpen}>
        <DialogContent className="sm:max-w-[420px]">
          <form onSubmit={handleRenameSubmit}>
            <DialogHeader>
              <DialogTitle>Rename Profile</DialogTitle>
              <DialogDescription>
                Give this profile a clearer name without changing its planning.
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <label htmlFor={`rename-${profile.id}`} className="text-sm font-medium">
                  Profile Name
                </label>
                <Input
                  id={`rename-${profile.id}`}
                  value={renameValue}
                  onChange={(event) => setRenameValue(event.target.value)}
                  autoComplete="off"
                  autoFocus
                />
              </div>
              {error && <p className="text-sm font-medium text-destructive">{error}</p>}
            </div>

            <DialogFooter>
              <Button type="submit" disabled={isPending}>
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={propertiesOpen} onOpenChange={setPropertiesOpen}>
        <DialogContent className="sm:max-w-[460px]">
          <DialogHeader>
            <DialogTitle>Profile Properties</DialogTitle>
            <DialogDescription>
              Quick overview of this profile and its planning setup.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-2">
            <div className="grid gap-1">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Name</p>
              <p className="text-sm font-medium text-foreground">{profile.name}</p>
            </div>

            {profile.handle && (
              <div className="grid gap-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Handle</p>
                <p className="text-sm font-medium text-foreground">{profile.handle}</p>
              </div>
            )}

            {profile.profile_url && (
              <div className="grid gap-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Profile Link</p>
                <a
                  href={profile.profile_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
                >
                  <ExternalLink className="h-4 w-4" />
                  {profile.profile_url}
                </a>
              </div>
            )}

            {profile.description && (
              <div className="grid gap-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Description</p>
                <p className="text-sm text-muted-foreground">{profile.description}</p>
              </div>
            )}

            <div className="grid gap-2 rounded-xl border border-border/60 bg-muted/20 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Planning</p>
              <div className="flex flex-wrap gap-2">
                {profile.planned_posts_count && (
                  <Badge variant="outline" className="h-6 px-2.5 font-medium">
                    {profile.planned_posts_count} posts planned
                  </Badge>
                )}
                {profile.weekly_publication_frequency && (
                  <Badge variant="outline" className="h-6 px-2.5 font-medium">
                    {profile.weekly_publication_frequency} per week
                  </Badge>
                )}
                {!profile.weekly_publication_frequency && profile.planned_posts_count && (
                  <Badge variant="outline" className="h-6 px-2.5 font-medium">
                    Monthly pacing
                  </Badge>
                )}
                {profile.publication_start_date && (
                  <Badge variant="outline" className="h-6 px-2.5 font-medium">
                    Starts {format(parseStoredDate(profile.publication_start_date), "MMM d, yyyy")}
                  </Badge>
                )}
              </div>
            </div>

            {profile.card_color && (
              <div className="grid gap-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Card Color</p>
                <div className="flex items-center gap-2">
                  <span
                    className="h-4 w-4 rounded-full border border-black/10"
                    style={{ backgroundColor: profile.card_color }}
                  />
                  <span className="text-sm font-medium text-foreground">{profile.card_color}</span>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
