"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  ArrowRight,
  Loader2,
  Menu,
  Pencil,
  Trash2,
} from "lucide-react"

import {
  deleteNetworkAction,
  moveNetworkAction,
  updateNetworkAction,
} from "@/app/actions"
import { Network } from "@/lib/api/networks"
import { getErrorMessage } from "@/lib/errors"
import { slugify } from "@/lib/strings"
import { CreateNetworkDialog } from "@/components/networks/create-network-dialog"
import { NetworkIcon } from "@/components/networks/network-icon"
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
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

interface NetworkGalleryCardProps {
  network: Network
  previousNetworkId?: string
  nextNetworkId?: string
}

export function NetworkGalleryCard({
  network,
  previousNetworkId,
  nextNetworkId,
}: NetworkGalleryCardProps) {
  const router = useRouter()
  const [renameOpen, setRenameOpen] = React.useState(false)
  const [renameValue, setRenameValue] = React.useState(network.name)
  const [error, setError] = React.useState<string | null>(null)
  const [isPending, startTransition] = React.useTransition()

  React.useEffect(() => {
    setRenameValue(network.name)
  }, [network.name])

  function stopCardNavigation(event: React.SyntheticEvent) {
    event.stopPropagation()
  }

  function handleCardClick(event: React.MouseEvent) {
    if (
      (event.target as HTMLElement).closest(
        "button, input, [role='menuitem'], [data-slot='dropdown-menu-trigger'], [data-slot='dropdown-menu-content']"
      )
    ) {
      return
    }

    router.push(`/networks/${network.slug}`)
  }

  function handleRenameSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextName = renameValue.trim()

    if (!nextName) {
      setError("Le nom du reseau est requis.")
      return
    }

    setError(null)
    startTransition(async () => {
      try {
        await updateNetworkAction(
          network.id,
          { name: nextName, slug: slugify(nextName) || network.slug },
          network.slug
        )
        setRenameOpen(false)
      } catch (error) {
        setError(getErrorMessage(error, "Impossible de renommer ce reseau"))
      }
    })
  }

  function handleDelete() {
    if (
      !window.confirm(
        `Supprimer le reseau "${network.name}" ? Tous ses profils et contenus associes seront aussi supprimes.`
      )
    ) {
      return
    }

    startTransition(async () => {
      try {
        await deleteNetworkAction(network.id)
      } catch (error) {
        window.alert(getErrorMessage(error, "Impossible de supprimer ce reseau"))
      }
    })
  }

  function handleMove(targetNetworkId?: string) {
    if (!targetNetworkId) {
      return
    }

    startTransition(async () => {
      try {
        await moveNetworkAction(network.id, targetNetworkId)
      } catch (error) {
        window.alert(getErrorMessage(error, "Impossible de deplacer cette carte"))
      }
    })
  }

  return (
    <>
      <div
        onClick={handleCardClick}
        className="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-xl border border-border/50 bg-card shadow-xs transition-all hover:border-border/80 hover:shadow-md"
      >
        <div
          className="relative flex h-36 w-full items-center justify-center shrink-0"
          style={{ backgroundColor: network.color || "#333" }}
        >
            <div className="absolute right-2 top-2 z-10 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={(e) => {
                  stopCardNavigation(e);
                  setError(null);
                  setRenameOpen(true);
                }}
                className="h-7 w-7 bg-black/20 text-white backdrop-blur-sm hover:bg-black/40 hover:text-white"
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger
                  onClick={stopCardNavigation}
                  onPointerDown={stopCardNavigation}
                  render={
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className={cn(
                        "h-7 w-7 bg-black/20 text-white backdrop-blur-sm hover:bg-black/40 hover:text-white data-[popup-open]:opacity-100",
                        isPending && "opacity-100"
                      )}
                    />
                  }
                >
                  {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Menu className="h-3.5 w-3.5" />}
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
                  setError(null)
                  setRenameOpen(true)
                }}
              >
                <Pencil className="h-4 w-4" />
                Renommer
              </DropdownMenuItem>

              <DropdownMenuItem
                disabled={!previousNetworkId}
                onPointerDown={stopCardNavigation}
                onClick={() => handleMove(previousNetworkId)}
              >
                <ArrowLeft className="h-4 w-4" />
                Deplacer a gauche
              </DropdownMenuItem>

              <DropdownMenuItem
                disabled={!nextNetworkId}
                onPointerDown={stopCardNavigation}
                onClick={() => handleMove(nextNetworkId)}
              >
                <ArrowRight className="h-4 w-4" />
                Deplacer a droite
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                variant="destructive"
                onPointerDown={stopCardNavigation}
                onClick={handleDelete}
              >
                <Trash2 className="h-4 w-4" />
                Supprimer
              </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

          <NetworkIcon icon={network.icon} className="h-14 w-14 text-white/90 drop-shadow-sm" />
        </div>

        <div className="flex items-center px-4 py-3">
          <h3 className="text-lg font-extrabold tracking-tight text-foreground/95">
            {network.name}
          </h3>
        </div>
      </div>

      <Dialog open={renameOpen} onOpenChange={setRenameOpen}>
        <DialogContent className="sm:max-w-[420px]">
          <form onSubmit={handleRenameSubmit}>
            <DialogHeader>
              <DialogTitle>Renommer le reseau</DialogTitle>
              <DialogDescription>
                Changez simplement le titre de cette carte reseau.
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <label htmlFor={`rename-network-${network.id}`} className="text-sm font-medium">
                  Nom du reseau
                </label>
                <Input
                  id={`rename-network-${network.id}`}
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
    </>
  )
}

export function NewNetworkCard() {
  return <CreateNetworkDialog trigger="card" />
}
