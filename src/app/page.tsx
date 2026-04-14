import { getAllContents } from "@/lib/api/contents"
import { getNetworks } from "@/lib/api/networks"
import { getAllProfilesWithNetworks } from "@/lib/api/profiles"
import { getAllTasks } from "@/lib/api/tasks"
import { DashboardView } from "@/components/dashboard/dashboard-view"

export default async function DashboardPage() {
  const [networks, profiles, contents, tasks] = await Promise.all([
    getNetworks(),
    getAllProfilesWithNetworks(),
    getAllContents(),
    getAllTasks(),
  ])

  return <DashboardView networks={networks} profiles={profiles} contents={contents} tasks={tasks} />
}
