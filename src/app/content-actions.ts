"use server"

import { revalidatePath } from "next/cache"
import {
  createContentBoard as apiCreateContentBoard,
  deleteContentBoard as apiDeleteContentBoard,
  getOrCreateDefaultContentBoardId,
  type InsertContentBoard,
} from "@/lib/api/content-boards"
import {
  createContent as apiCreateContent,
  createManyContents as apiCreateManyContents,
  deleteContent as apiDeleteContent,
  toggleContentPublishedStatus as apiToggleContentPublishedStatus,
  type Content,
  type InsertContent,
  type UpdateContent,
  updateContent as apiUpdateContent,
} from "@/lib/api/contents"

export async function createContentAction(data: InsertContent) {
  const result = await apiCreateContent(data)
  if (result) {
    revalidatePath(`/profiles/${data.profile_id}`)
    return result
  }
  throw new Error("Failed to create content")
}

export async function createManyContentsAction(data: InsertContent[]) {
  const defaultBoardIdByProfile = new Map<string, string | null>()
  const normalizedPayloads: InsertContent[] = []

  for (const item of data) {
    if (item.board_id) {
      normalizedPayloads.push(item)
      continue
    }

    if (!defaultBoardIdByProfile.has(item.profile_id)) {
      defaultBoardIdByProfile.set(
        item.profile_id,
        await getOrCreateDefaultContentBoardId(item.profile_id)
      )
    }

    normalizedPayloads.push({
      ...item,
      board_id: defaultBoardIdByProfile.get(item.profile_id) ?? null,
    })
  }

  const results = await apiCreateManyContents(normalizedPayloads)

  if (results.length === normalizedPayloads.length) {
    const profileIds = Array.from(new Set(normalizedPayloads.map((item) => item.profile_id)))
    profileIds.forEach((profileId) => revalidatePath(`/profiles/${profileId}`))
    return results
  }

  throw new Error("Failed to create contents")
}

export async function createContentBoardAction(data: InsertContentBoard) {
  const result = await apiCreateContentBoard(data)
  if (result) {
    revalidatePath(`/profiles/${data.profile_id}`)
    return result
  }
  throw new Error("Failed to create content board")
}

export async function deleteContentBoardAction(boardId: string, profileId: string) {
  const result = await apiDeleteContentBoard(boardId)
  if (result) {
    revalidatePath(`/profiles/${profileId}`)
    return result
  }
  throw new Error("Failed to delete content board")
}

export async function deleteContentAction(contentId: string, profileId: string) {
  const result = await apiDeleteContent(contentId)
  if (result) {
    revalidatePath(`/profiles/${profileId}`)
    return result
  }
  throw new Error("Failed to delete content")
}

export async function updateContentAction(
  contentId: string,
  profileId: string,
  updates: UpdateContent
) {
  const result = await apiUpdateContent(contentId, updates)
  if (result) {
    revalidatePath(`/profiles/${profileId}`)
    return result
  }
  throw new Error("Failed to update content")
}

export async function toggleContentPublishedAction(content: Content) {
  const result = await apiToggleContentPublishedStatus(content)
  if (result) {
    revalidatePath(`/profiles/${content.profile_id}`)
    return result
  }
  throw new Error("Failed to update content status")
}
