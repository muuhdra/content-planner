import { notFound } from "next/navigation"

import { getContentBoardsByProfile } from "@/lib/api/content-boards"
import { getProfile } from "@/lib/api/profiles"
import { getTasksByProfile } from "@/lib/api/tasks"
import { getContentsByProfile } from "@/lib/api/contents"
import { ProfileView } from "@/components/profiles/profile-view"

export default async function ProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const profile = await getProfile(id)

  if (!profile) {
    notFound()
  }

  const tasks = await getTasksByProfile(id)
  const contentBoards = await getContentBoardsByProfile(id)
  const contents = await getContentsByProfile(id)

  return <ProfileView profile={profile} contentBoards={contentBoards} tasks={tasks} contents={contents} />
}
