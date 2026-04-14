import { createClient } from "@/lib/supabase/server"
import { getOrCreateDefaultContentBoardId } from "@/lib/api/content-boards"
import { Database } from "@/types/database"
import { isMockModeEnabled } from "@/lib/supabase/config"
import { formatDateForDatabase } from "@/lib/date"

export type Content = Database["public"]["Tables"]["contents"]["Row"]
export type InsertContent = Database["public"]["Tables"]["contents"]["Insert"]
export type UpdateContent = Database["public"]["Tables"]["contents"]["Update"]

function isMissingContentsColumnError(error: unknown, column: string) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    "message" in error &&
    error.code === "PGRST204" &&
    typeof error.message === "string" &&
    error.message.includes(`'${column}' column`)
  )
}

const MOCK_CONTENTS: Content[] = [
  {
    id: "c1",
    profile_id: "p1",
    board_id: "cb1",
    task_id: "t1",
    title: "Final Video: AI Setup",
    description: "The exported MP4 video of the tutorial.",
    content_type: "video",
    publication_status: "draft",
    publication_date: null,
    external_link: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
]

export async function getContentsByProfile(profileId: string): Promise<Content[]> {
  if (isMockModeEnabled()) {
    return MOCK_CONTENTS.filter(c => c.profile_id === profileId)
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from("contents")
    .select("*")
    .eq("profile_id", profileId)
    .order("created_at", { ascending: false })

  if (error) {
    throw error
  }

  return data ?? []
}

export async function getAllContents(): Promise<Content[]> {
  if (isMockModeEnabled()) {
    return [...MOCK_CONTENTS]
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from("contents")
    .select("*")
    .order("created_at", { ascending: false })

  if (error) {
    throw error
  }

  return data ?? []
}

export async function createContent(content: InsertContent): Promise<Content | null> {
  const boardId =
    content.board_id ?? (await getOrCreateDefaultContentBoardId(content.profile_id))

  if (isMockModeEnabled()) {
    const newContent = {
      ...content,
      board_id: boardId,
      id: "c-mock-" + Date.now(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      content_type: content.content_type || "post",
      publication_status: content.publication_status || "draft",
    } as Content
    MOCK_CONTENTS.push(newContent)
    return newContent
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from("contents")
    .insert([{ ...content, board_id: boardId }])
    .select()
    .single()

  if (error && isMissingContentsColumnError(error, "board_id")) {
    const fallbackInsert = { ...content }
    delete fallbackInsert.board_id

    const { data: fallbackData, error: fallbackError } = await supabase
      .from("contents")
      .insert([fallbackInsert])
      .select()
      .single()

    if (fallbackError) {
      throw fallbackError
    }

    return fallbackData
  }

  if (error) {
    throw error
  }

  return data
}

export async function createManyContents(contents: InsertContent[]): Promise<Content[]> {
  if (contents.length === 0) {
    return []
  }

  if (isMockModeEnabled()) {
    const createdAt = new Date().toISOString()
    const newContents = contents.map((content, index) => ({
      ...content,
      id: `c-mock-${Date.now()}-${index}`,
      created_at: createdAt,
      updated_at: createdAt,
      content_type: content.content_type || "post",
      publication_status: content.publication_status || "draft",
    })) as Content[]

    MOCK_CONTENTS.push(...newContents)
    return newContents
  }

  const supabase = await createClient()
  const { data, error } = await supabase.from("contents").insert(contents).select()

  if (error && isMissingContentsColumnError(error, "board_id")) {
    const fallbackInsert = contents.map((content) => {
      const nextContent = { ...content }
      delete nextContent.board_id
      return nextContent
    })

    const { data: fallbackData, error: fallbackError } = await supabase
      .from("contents")
      .insert(fallbackInsert)
      .select()

    if (fallbackError) {
      throw fallbackError
    }

    return fallbackData ?? []
  }

  if (error) {
    throw error
  }

  return data ?? []
}

export async function deleteContent(contentId: string): Promise<boolean> {
  if (isMockModeEnabled()) {
    const contentIndex = MOCK_CONTENTS.findIndex((content) => content.id === contentId)

    if (contentIndex === -1) {
      return false
    }

    MOCK_CONTENTS.splice(contentIndex, 1)
    return true
  }

  const supabase = await createClient()
  const { error } = await supabase.from("contents").delete().eq("id", contentId)

  if (error) {
    throw error
  }

  return true
}

export async function updateContent(contentId: string, updates: UpdateContent): Promise<Content | null> {
  if (isMockModeEnabled()) {
    const contentIndex = MOCK_CONTENTS.findIndex((content) => content.id === contentId)

    if (contentIndex === -1) {
      return null
    }

    const updatedContent = {
      ...MOCK_CONTENTS[contentIndex],
      ...updates,
      updated_at: new Date().toISOString(),
    }

    MOCK_CONTENTS[contentIndex] = updatedContent
    return updatedContent
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from("contents")
    .update(updates)
    .eq("id", contentId)
    .select()
    .single()

  if (error) {
    throw error
  }

  return data
}

export async function toggleContentPublishedStatus(content: Content): Promise<Content | null> {
  const nextStatus = content.publication_status === "published" ? "ready" : "published"
  const nextPublicationDate =
    nextStatus === "published"
      ? content.publication_date ?? formatDateForDatabase(new Date())
      : content.publication_date

  return updateContent(content.id, {
    publication_status: nextStatus,
    publication_date: nextPublicationDate,
  })
}
