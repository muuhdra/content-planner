import { createClient } from "@/lib/supabase/server"
import { Database } from "@/types/database"
import { isMockModeEnabled } from "@/lib/supabase/config"

export type ContentBoard = Database["public"]["Tables"]["content_boards"]["Row"]
export type InsertContentBoard = Database["public"]["Tables"]["content_boards"]["Insert"]

const MOCK_CONTENT_BOARDS: ContentBoard[] = [
  {
    id: "cb1",
    profile_id: "p1",
    name: "Tableau principal",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "cb2",
    profile_id: "p2",
    name: "Tableau principal",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "cb3",
    profile_id: "p3",
    name: "Tableau principal",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
]

function isMissingContentBoardsSchemaError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    "message" in error &&
    (error.code === "PGRST205" || error.code === "PGRST204") &&
    typeof error.message === "string" &&
    error.message.includes("content_boards")
  )
}

export function isMissingContentBoardsError(error: unknown) {
  return (
    isMissingContentBoardsSchemaError(error) ||
    (error instanceof Error &&
      error.message.includes("tableaux de contenus n'est pas encore appliquee"))
  )
}

export async function getContentBoardsByProfile(profileId: string): Promise<ContentBoard[]> {
  if (isMockModeEnabled()) {
    return MOCK_CONTENT_BOARDS
      .filter((board) => board.profile_id === profileId)
      .sort((a, b) => a.created_at.localeCompare(b.created_at))
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from("content_boards")
    .select("*")
    .eq("profile_id", profileId)
    .order("created_at", { ascending: true })

  if (error && isMissingContentBoardsSchemaError(error)) {
    return []
  }

  if (error) {
    throw error
  }

  return data ?? []
}

export async function createContentBoard(board: InsertContentBoard): Promise<ContentBoard | null> {
  if (isMockModeEnabled()) {
    const newBoard: ContentBoard = {
      id: `cb-mock-${Date.now()}`,
      profile_id: board.profile_id,
      name: board.name,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    MOCK_CONTENT_BOARDS.push(newBoard)
    return newBoard
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from("content_boards")
    .insert([board])
    .select()
    .single()

  if (error && isMissingContentBoardsSchemaError(error)) {
    throw new Error(
      "La migration Supabase des tableaux de contenus n'est pas encore appliquee."
    )
  }

  if (error) {
    throw error
  }

  return data
}

export async function deleteContentBoard(boardId: string): Promise<boolean> {
  if (isMockModeEnabled()) {
    const boardIndex = MOCK_CONTENT_BOARDS.findIndex((board) => board.id === boardId)

    if (boardIndex === -1) {
      return false
    }

    MOCK_CONTENT_BOARDS.splice(boardIndex, 1)
    return true
  }

  const supabase = await createClient()
  const { error } = await supabase.from("content_boards").delete().eq("id", boardId)

  if (error && isMissingContentBoardsSchemaError(error)) {
    throw new Error(
      "La migration Supabase des tableaux de contenus n'est pas encore appliquee."
    )
  }

  if (error) {
    throw error
  }

  return true
}

export async function getOrCreateDefaultContentBoardId(profileId: string) {
  let boards: ContentBoard[] = []

  try {
    boards = await getContentBoardsByProfile(profileId)
  } catch (error) {
    if (!isMissingContentBoardsError(error)) {
      throw error
    }

    return null
  }

  if (boards[0]) {
    return boards[0].id
  }

  try {
    const createdBoard = await createContentBoard({
      profile_id: profileId,
      name: "Tableau principal",
    })

    return createdBoard?.id ?? null
  } catch (error) {
    if (isMissingContentBoardsError(error)) {
      return null
    }

    throw error
  }
}
