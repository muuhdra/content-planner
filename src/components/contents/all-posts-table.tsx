"use client"

import * as React from "react"
import { format } from "date-fns"
import { Loader2, Plus } from "lucide-react"

import { createContentAction, createManyContentsAction, updateContentAction } from "@/app/content-actions"
import { Content, InsertContent, UpdateContent } from "@/lib/api/contents"
import { PublicationPlanProfile, getPlannedPublicationDateForIndex } from "@/lib/content-planning"
import { DeleteContentButton } from "@/components/contents/delete-content-button"
import { ContentStatusButton } from "@/components/contents/content-status-button"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatDateForDatabase, parseStoredDate } from "@/lib/date"
import { getErrorMessage } from "@/lib/errors"
import { cn } from "@/lib/utils"

const CONTENT_TYPE_OPTIONS = [
  { value: "post", label: "Post" },
  { value: "video", label: "Video" },
  { value: "reel", label: "Reel" },
  { value: "story", label: "Story" },
  { value: "thread", label: "Thread" },
] as const

const STATUS_OPTIONS = [
  { value: "draft", label: "Draft" },
  { value: "ready", label: "Ready" },
  { value: "scheduled", label: "Scheduled" },
  { value: "published", label: "Published" },
] as const

type ContentTypeValue = NonNullable<InsertContent["content_type"]>
type PublicationStatusValue = NonNullable<InsertContent["publication_status"]>

interface ContentDraft {
  title: string
  contentType: ContentTypeValue
  publicationStatus: PublicationStatusValue
  publicationDate: string
  externalLink: string
}

interface AllPostsTableProps {
  contents: Content[]
  profileId: string
  allowQuickCreate?: boolean
  profilePlan?: PublicationPlanProfile
  plannedPublicationDates?: Record<string, string | null>
  plannedSlots?: string[]
  boardId?: string | null
  creationStartIndex?: number
}

function getInitialCreateDraft(suggestedPublicationDate?: string | null): ContentDraft {
  const hasSuggestedDate = Boolean(suggestedPublicationDate)

  return {
    title: "",
    contentType: "post",
    publicationStatus: hasSuggestedDate ? "scheduled" : "draft",
    publicationDate: suggestedPublicationDate ?? "",
    externalLink: "",
  }
}

function getDraftFromContent(content: Content, plannedPublicationDate?: string | null): ContentDraft {
  const publicationDate = content.publication_date ?? plannedPublicationDate ?? ""
  const publicationStatus =
    !content.publication_date &&
    plannedPublicationDate &&
    (content.publication_status === "draft" || content.publication_status === "ready")
      ? "scheduled"
      : content.publication_status

  return {
    title: content.title,
    contentType: (content.content_type ?? "post") as ContentTypeValue,
    publicationStatus: (publicationStatus ?? "draft") as PublicationStatusValue,
    publicationDate,
    externalLink: content.external_link ?? "",
  }
}

function normalizeDraft(draft: ContentDraft): ContentDraft {
  const title = draft.title.trim()
  const externalLink = draft.externalLink.trim()
  const publicationStatus = draft.publicationStatus
  const publicationDate =
    publicationStatus === "draft" || publicationStatus === "ready"
      ? ""
      : draft.publicationDate

  return {
    title,
    contentType: draft.contentType,
    publicationStatus,
    publicationDate,
    externalLink,
  }
}

function draftsMatch(left: ContentDraft, right: ContentDraft) {
  const normalizedLeft = normalizeDraft(left)
  const normalizedRight = normalizeDraft(right)

  return (
    normalizedLeft.title === normalizedRight.title &&
    normalizedLeft.contentType === normalizedRight.contentType &&
    normalizedLeft.publicationStatus === normalizedRight.publicationStatus &&
    normalizedLeft.publicationDate === normalizedRight.publicationDate &&
    normalizedLeft.externalLink === normalizedRight.externalLink
  )
}

function buildUpdatePayload(draft: ContentDraft): UpdateContent {
  const normalizedDraft = normalizeDraft(draft)
  const publicationDate =
    normalizedDraft.publicationStatus === "draft" || normalizedDraft.publicationStatus === "ready"
      ? null
      : normalizedDraft.publicationStatus === "published"
        ? normalizedDraft.publicationDate || formatDateForDatabase(new Date())
        : normalizedDraft.publicationDate || null

  return {
    title: normalizedDraft.title,
    content_type: normalizedDraft.contentType,
    publication_status: normalizedDraft.publicationStatus,
    publication_date: publicationDate,
    external_link: normalizedDraft.externalLink || null,
  }
}

function buildInsertPayload(
  profileId: string,
  boardId: string | null | undefined,
  draft: ContentDraft
): InsertContent {
  const normalizedDraft = normalizeDraft(draft)
  const publicationDate =
    normalizedDraft.publicationStatus === "draft" || normalizedDraft.publicationStatus === "ready"
      ? null
      : normalizedDraft.publicationStatus === "published"
        ? normalizedDraft.publicationDate || formatDateForDatabase(new Date())
        : normalizedDraft.publicationDate || null

  return {
    profile_id: profileId,
    board_id: boardId ?? null,
    title: normalizedDraft.title,
    content_type: normalizedDraft.contentType,
    publication_status: normalizedDraft.publicationStatus,
    publication_date: publicationDate,
    external_link: normalizedDraft.externalLink || null,
    task_id: null,
  }
}

function parsePastedDate(value: string) {
  const trimmedValue = value.trim()

  if (!trimmedValue) {
    return null
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmedValue)) {
    return trimmedValue
  }

  const parsedDate = new Date(trimmedValue)

  if (Number.isNaN(parsedDate.getTime())) {
    return null
  }

  return formatDateForDatabase(parsedDate)
}

function parsePastedContentType(value: string): ContentTypeValue {
  const normalizedValue = value.trim().toLowerCase()
  const matchedOption = CONTENT_TYPE_OPTIONS.find((option) => option.value === normalizedValue)

  return matchedOption?.value ?? "post"
}

function parsePastedPublicationStatus(value: string, fallbackStatus: PublicationStatusValue) {
  const normalizedValue = value.trim().toLowerCase()
  const matchedOption = STATUS_OPTIONS.find((option) => option.value === normalizedValue)

  return matchedOption?.value ?? fallbackStatus
}

function buildDraftFromPastedLine(
  line: string,
  profileId: string,
  boardId: string | null | undefined,
  plannedPublicationDate: string | null
): InsertContent | null {
  const cells = line.split("\t").map((cell) => cell.trim())

  const title = cells[0]?.trim()

  if (!title) {
    return null
  }

  const fallbackDraft = getInitialCreateDraft(plannedPublicationDate)
  const contentType = cells[1]
    ? parsePastedContentType(cells[1])
    : fallbackDraft.contentType
  const publicationStatus = cells[2]
    ? parsePastedPublicationStatus(cells[2], fallbackDraft.publicationStatus)
    : fallbackDraft.publicationStatus
  const publicationDate =
    cells[3]
      ? parsePastedDate(cells[3])
      : publicationStatus === "scheduled" || publicationStatus === "published"
        ? plannedPublicationDate
        : null
  const externalLink = cells[4]?.trim() || ""

  return buildInsertPayload(profileId, boardId, {
    title,
    contentType,
    publicationStatus,
    publicationDate: publicationDate ?? "",
    externalLink,
  })
}

function formatDisplayDate(value: string) {
  return format(parseStoredDate(value), "MMM d, yyyy")
}

function SpreadsheetCreateRow({
  profileId,
  boardId,
  profilePlan,
  startIndex,
}: {
  profileId: string
  boardId?: string | null
  profilePlan?: PublicationPlanProfile
  startIndex: number
}) {
  const suggestedPublicationDate = getPlannedPublicationDateForIndex(profilePlan, startIndex)
  const [draft, setDraft] = React.useState<ContentDraft>(() => getInitialCreateDraft(suggestedPublicationDate))
  const [error, setError] = React.useState<string | null>(null)
  const [isPending, startTransition] = React.useTransition()

  React.useEffect(() => {
    setDraft(getInitialCreateDraft(suggestedPublicationDate))
  }, [suggestedPublicationDate])

  function updateDraft(updates: Partial<ContentDraft>) {
    setDraft((current) => ({ ...current, ...updates }))
  }

  function handleStatusChange(value: string | null) {
    if (!value) {
      return
    }

    const nextStatus = value as PublicationStatusValue
    updateDraft({
      publicationStatus: nextStatus,
      publicationDate:
        nextStatus === "published"
          ? draft.publicationDate || formatDateForDatabase(new Date())
          : nextStatus === "scheduled"
            ? draft.publicationDate
            : "",
    })
  }

  function submitDraft() {
    const normalizedDraft = normalizeDraft({
      ...draft,
      publicationDate:
        draft.publicationStatus === "published" && !draft.publicationDate
          ? formatDateForDatabase(new Date())
          : draft.publicationDate,
    })

    if (!normalizedDraft.title) {
      setError("Ajoutez au moins un sujet.")
      return
    }

    if (normalizedDraft.publicationStatus === "scheduled" && !normalizedDraft.publicationDate) {
      setError("Ajoutez une date pour un contenu programmé.")
      return
    }

    setError(null)
    startTransition(async () => {
      try {
        await createContentAction(buildInsertPayload(profileId, boardId, normalizedDraft))
        setDraft((current) => ({
          ...getInitialCreateDraft(suggestedPublicationDate),
          contentType: current.contentType,
        }))
      } catch (error) {
        setError(getErrorMessage(error, "Impossible d'ajouter ce contenu"))
      }
    })
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter" || event.shiftKey) {
      return
    }

    event.preventDefault()
    submitDraft()
  }

  function handlePaste(event: React.ClipboardEvent<HTMLInputElement>) {
    const pastedText = event.clipboardData.getData("text")

    if (!pastedText.includes("\n")) {
      return
    }

    event.preventDefault()

    const lines = pastedText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)

    if (lines.length === 0) {
      return
    }

    const payloads = lines
      .map((line, lineIndex) =>
        buildDraftFromPastedLine(
          line,
          profileId,
          boardId,
          getPlannedPublicationDateForIndex(profilePlan, startIndex + lineIndex)
        )
      )
      .filter((item): item is InsertContent => Boolean(item))

    if (payloads.length === 0) {
      setError("Le collage ne contient aucun sujet exploitable.")
      return
    }

    setError(null)
    startTransition(async () => {
      try {
        await createManyContentsAction(payloads)
        setDraft((current) => ({
          ...getInitialCreateDraft(
            getPlannedPublicationDateForIndex(profilePlan, startIndex + payloads.length)
          ),
          contentType: current.contentType,
        }))
      } catch (error) {
        setError(getErrorMessage(error, "Impossible d'importer cette liste"))
      }
    })
  }

  return (
    <>
      <TableRow className="bg-primary/[0.04] align-top hover:bg-primary/[0.06]">
        <TableCell className="py-2 text-center font-semibold text-primary">
          <Plus className="mx-auto h-3.5 w-3.5" />
        </TableCell>
        <TableCell className="py-2">
          <Input
            value={draft.title}
            onChange={(event) => updateDraft({ title: event.target.value })}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            placeholder="Ajouter un sujet ou coller une liste"
            className="h-8 border-dashed text-[13px]"
          />
        </TableCell>
        <TableCell className="py-2">
          <Select
            value={draft.contentType}
            onValueChange={(value) => {
              if (!value) {
                return
              }

              updateDraft({ contentType: value as ContentTypeValue })
            }}
          >
            <SelectTrigger className="h-8 w-full min-w-[96px] text-[13px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CONTENT_TYPE_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </TableCell>
        <TableCell className="py-2">
          <Select value={draft.publicationStatus} onValueChange={handleStatusChange}>
            <SelectTrigger className="h-8 w-full min-w-[120px] text-[13px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUS_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </TableCell>
        <TableCell className="py-2">
          <Input
            type="date"
            value={draft.publicationDate}
            onChange={(event) => updateDraft({ publicationDate: event.target.value })}
            onKeyDown={handleKeyDown}
            disabled={draft.publicationStatus === "draft" || draft.publicationStatus === "ready"}
            className="h-8 text-[13px]"
          />
        </TableCell>
        <TableCell className="py-2 text-[12px] font-medium text-muted-foreground">
          Today
        </TableCell>
        <TableCell className="py-2 text-right">
          <Button type="button" size="sm" onClick={submitDraft} disabled={isPending}>
            {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Ajouter"}
          </Button>
        </TableCell>
      </TableRow>
      {error && (
        <TableRow className="border-b-0 hover:bg-transparent">
          <TableCell colSpan={7} className="pt-0 pb-2 text-xs font-medium text-destructive">
            {error}
          </TableCell>
        </TableRow>
      )}
    </>
  )
}

function SpreadsheetContentRow({
  content,
  index,
  profileId,
  plannedPublicationDate,
}: {
  content: Content
  index: number
  profileId: string
  plannedPublicationDate?: string | null
}) {
  const [draft, setDraft] = React.useState(() => getDraftFromContent(content, plannedPublicationDate))
  const [isPending, startTransition] = React.useTransition()

  React.useEffect(() => {
    setDraft(getDraftFromContent(content, plannedPublicationDate))
  }, [content, plannedPublicationDate])

  const initialDraft = React.useMemo(
    () => getDraftFromContent(content, plannedPublicationDate),
    [content, plannedPublicationDate]
  )
  const isDirty = !draftsMatch(draft, initialDraft)

  function updateDraft(updates: Partial<ContentDraft>) {
    setDraft((current) => ({ ...current, ...updates }))
  }

  function saveDraft(nextDraft: ContentDraft) {
    const normalizedDraft = normalizeDraft({
      ...nextDraft,
      publicationDate:
        nextDraft.publicationStatus === "published" && !nextDraft.publicationDate
          ? formatDateForDatabase(new Date())
          : nextDraft.publicationDate,
    })

    if (!normalizedDraft.title) {
      setDraft(initialDraft)
      window.alert("Le titre ne peut pas etre vide.")
      return
    }

    if (normalizedDraft.publicationStatus === "scheduled" && !normalizedDraft.publicationDate) {
      window.alert("Ajoutez une date pour un contenu programme.")
      return
    }

    if (draftsMatch(normalizedDraft, initialDraft)) {
      return
    }

    startTransition(async () => {
      try {
        await updateContentAction(content.id, profileId, buildUpdatePayload(normalizedDraft))
      } catch (error) {
        setDraft(initialDraft)
        window.alert(getErrorMessage(error, "Impossible de mettre a jour ce contenu"))
      }
    })
  }

  function handleBlur() {
    saveDraft(draft)
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter" || event.shiftKey) {
      return
    }

    event.preventDefault()
    saveDraft(draft)
  }

  return (
    <TableRow
      className={cn(
        "align-top",
        content.publication_status === "published" &&
          "bg-emerald-500/[0.06] hover:bg-emerald-500/[0.1]"
      )}
    >
      <TableCell className="py-2 text-center font-medium text-muted-foreground">
        <div className="flex flex-col items-center gap-1">
          <span>{index + 1}</span>
          {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />}
          {!isPending && isDirty && <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />}
        </div>
      </TableCell>

      <TableCell className="py-2 whitespace-normal">
        <Input
          value={draft.title}
          onChange={(event) => updateDraft({ title: event.target.value })}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          className="h-8 min-w-[220px] text-[13px]"
        />
      </TableCell>

      <TableCell className="py-2">
        <Select
          value={draft.contentType}
          onValueChange={(value) => {
            if (!value) {
              return
            }

            const nextDraft = { ...draft, contentType: value as ContentTypeValue }
            setDraft(nextDraft)
            saveDraft(nextDraft)
          }}
        >
          <SelectTrigger className="h-8 w-full min-w-[96px] text-[13px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CONTENT_TYPE_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </TableCell>

      <TableCell className="py-2">
        <Select
          value={draft.publicationStatus}
          onValueChange={(value) => {
            if (!value) {
              return
            }

            const nextStatus = value as PublicationStatusValue
            const nextDraft = {
              ...draft,
              publicationStatus: nextStatus,
              publicationDate:
                nextStatus === "published"
                  ? draft.publicationDate || formatDateForDatabase(new Date())
                  : nextStatus === "scheduled"
                    ? draft.publicationDate
                    : "",
            }
            setDraft(nextDraft)
            saveDraft(nextDraft)
          }}
        >
          <SelectTrigger className="h-8 w-full min-w-[120px] text-[13px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUS_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </TableCell>

      <TableCell className="py-2">
        <Input
          type="date"
          value={draft.publicationDate}
          onChange={(event) => updateDraft({ publicationDate: event.target.value })}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          disabled={draft.publicationStatus === "draft" || draft.publicationStatus === "ready"}
          className="h-8 text-[13px]"
        />
      </TableCell>

      <TableCell className="py-2 text-[12px] font-medium text-muted-foreground">
        {formatDisplayDate(content.created_at)}
      </TableCell>

      <TableCell className="py-2 text-right">
        <DeleteContentButton contentId={content.id} profileId={profileId} />
      </TableCell>
    </TableRow>
  )
}

export function AllPostsTable({
  contents,
  profileId,
  allowQuickCreate = false,
  profilePlan,
  plannedPublicationDates,
  plannedSlots,
  boardId,
  creationStartIndex,
}: AllPostsTableProps) {
  const orderedContents = [...contents].sort((a, b) => {
    const aEffectivePublicationDate = a.publication_date ?? plannedPublicationDates?.[a.id] ?? null
    const bEffectivePublicationDate = b.publication_date ?? plannedPublicationDates?.[b.id] ?? null
    const aTimestamp = aEffectivePublicationDate
      ? parseStoredDate(aEffectivePublicationDate).getTime()
      : parseStoredDate(a.created_at).getTime()
    const bTimestamp = bEffectivePublicationDate
      ? parseStoredDate(bEffectivePublicationDate).getTime()
      : parseStoredDate(b.created_at).getTime()

    return bTimestamp - aTimestamp
  })
  const suggestedPublicationDate = allowQuickCreate
    ? getPlannedPublicationDateForIndex(profilePlan, creationStartIndex ?? orderedContents.length)
    : null
  const missingPlannedSlots = React.useMemo(() => {
    if (!plannedSlots?.length) {
      return []
    }

    const occupiedDates = new Set(
      orderedContents
        .map((content) => content.publication_date ?? plannedPublicationDates?.[content.id] ?? null)
        .filter((value): value is string => Boolean(value))
    )

    return plannedSlots.filter((slotDate) => !occupiedDates.has(slotDate))
  }, [orderedContents, plannedPublicationDates, plannedSlots])

  if (orderedContents.length === 0 && !allowQuickCreate && missingPlannedSlots.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border/60 bg-muted/20 p-6 text-sm text-muted-foreground">
        No content matches the current view yet.
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-lg border border-border/35 bg-background">
      <Table className="min-w-[760px] text-[12px]">
        <TableHeader className="bg-muted/30">
          <TableRow className="hover:bg-transparent">
            <TableHead className="h-9 w-10 px-2 text-center text-[10px] uppercase tracking-wider text-muted-foreground">#</TableHead>
            <TableHead className="h-9 min-w-[240px] px-2 text-[10px] uppercase tracking-wider text-muted-foreground">Sujet</TableHead>
            <TableHead className="h-9 w-[108px] px-2 text-[10px] uppercase tracking-wider text-muted-foreground">Type</TableHead>
            <TableHead className="h-9 w-[148px] px-2 text-[10px] uppercase tracking-wider text-muted-foreground">Statut</TableHead>
            <TableHead className="h-9 w-[132px] px-2 text-[10px] uppercase tracking-wider text-muted-foreground">Publication</TableHead>
            <TableHead className="h-9 w-[128px] px-2 text-[10px] uppercase tracking-wider text-muted-foreground">Créé le</TableHead>
            <TableHead className="h-9 w-[64px] px-2 text-right text-[10px] uppercase tracking-wider text-muted-foreground">Action</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {allowQuickCreate && (
            <SpreadsheetCreateRow
              key={`${orderedContents.length}-${suggestedPublicationDate ?? "none"}`}
              profileId={profileId}
              boardId={boardId}
              profilePlan={profilePlan}
              startIndex={creationStartIndex ?? orderedContents.length}
            />
          )}

          {orderedContents.length === 0 ? (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={7} className="py-10 text-center text-sm text-muted-foreground">
                Commencez par ajouter un premier sujet dans la ligne ci-dessus.
              </TableCell>
            </TableRow>
          ) : (
            orderedContents.map((content, index) =>
              allowQuickCreate ? (
                <SpreadsheetContentRow
              key={content.id}
              content={content}
                  index={index}
                  profileId={profileId}
                  plannedPublicationDate={plannedPublicationDates?.[content.id]}
                />
              ) : (
                <TableRow
                  key={content.id}
                  className={cn(
                    "align-top",
                    content.publication_status === "published" &&
                      "bg-emerald-500/[0.06] hover:bg-emerald-500/[0.1]"
                  )}
                >
                  <TableCell className="px-2 py-2 text-center font-medium text-muted-foreground">
                    {index + 1}
                  </TableCell>

                  <TableCell className="px-2 py-2 whitespace-normal">
                    <span className="font-semibold tracking-tight text-foreground">{content.title}</span>
                  </TableCell>

                  <TableCell className="px-2 py-2">
                    <span className="inline-flex rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                      {content.content_type}
                    </span>
                  </TableCell>

                  <TableCell className="px-2 py-2">
                    <ContentStatusButton content={content} />
                  </TableCell>

                  <TableCell className="px-2 py-2 text-[12px] font-medium text-muted-foreground">
                    {content.publication_date || plannedPublicationDates?.[content.id] ? (
                      <>
                        {formatDisplayDate(
                          content.publication_date ?? plannedPublicationDates?.[content.id] ?? content.created_at
                        )}
                        {!content.publication_date && plannedPublicationDates?.[content.id] && (
                          <span className="ml-2 text-[11px] text-muted-foreground/70">Auto</span>
                        )}
                      </>
                    ) : (
                      "—"
                    )}
                  </TableCell>

                  <TableCell className="px-2 py-2 text-[12px] font-medium text-muted-foreground">
                    {formatDisplayDate(content.created_at)}
                  </TableCell>

                  <TableCell className="px-2 py-2 text-right">
                    <DeleteContentButton contentId={content.id} profileId={profileId} />
                  </TableCell>
                </TableRow>
              )
            )
          )}
        </TableBody>
      </Table>
    </div>
  )
}
