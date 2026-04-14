import { createClient } from "@/lib/supabase/server"
import { Database } from "@/types/database"
import { formatDateForDatabase } from "@/lib/date"
import { isMockModeEnabled } from "@/lib/supabase/config"

export type Task = Database["public"]["Tables"]["tasks"]["Row"]
export type InsertTask = Database["public"]["Tables"]["tasks"]["Insert"]

const MOCK_TASKS: Task[] = [
  {
    id: "t1",
    profile_id: "p1",
    title: "Video review Setup AI",
    description: "Prepare the script for the AI setup video",
    status: "in_progress",
    is_treated: false,
    priority: "high",
    task_type: "script",
    due_date: formatDateForDatabase(new Date(Date.now() + 86400000 * 2)),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "t2",
    profile_id: "p1",
    title: "React Server Components Guide",
    description: "Write the outline for the RSC guide",
    status: "treated",
    is_treated: true,
    priority: "high",
    task_type: "outline",
    due_date: formatDateForDatabase(new Date(Date.now() + 86400000 * 5)),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
]

export async function getAllTasks(): Promise<Task[]> {
  if (isMockModeEnabled()) {
    return MOCK_TASKS
  }

  const supabase = await createClient()
  const { data, error } = await supabase.from("tasks").select("*").order("due_date")

  if (error) {
    throw error
  }

  return data ?? []
}

export async function getTasksByProfile(profileId: string): Promise<Task[]> {
  if (isMockModeEnabled()) {
    return MOCK_TASKS.filter(t => t.profile_id === profileId)
  }

  const supabase = await createClient()
  const { data, error } = await supabase.from("tasks").select("*").eq("profile_id", profileId).order("due_date")

  if (error) {
    throw error
  }

  return data ?? []
}

export async function createTask(task: InsertTask): Promise<Task | null> {
  if (isMockModeEnabled()) {
    const newTask = {
      ...task,
      id: "t-mock-" + Date.now(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      status: task.status || "todo",
      is_treated: task.is_treated || false,
      priority: task.priority || "medium",
      due_date: task.due_date || null
    } as Task
    MOCK_TASKS.push(newTask)
    return newTask
  }

  const supabase = await createClient()
  const { data, error } = await supabase.from("tasks").insert([task]).select().single()

  if (error) {
    throw error
  }

  return data
}

export async function toggleTaskStatus(taskId: string, is_treated: boolean): Promise<Task | null> {
  const status = is_treated ? "treated" : "todo"

  if (isMockModeEnabled()) {
    const taskIndex = MOCK_TASKS.findIndex((t) => t.id === taskId)
    if (taskIndex > -1) {
      MOCK_TASKS[taskIndex].is_treated = is_treated
      MOCK_TASKS[taskIndex].status = status
      return MOCK_TASKS[taskIndex]
    }
    return null
  }

  const supabase = await createClient()
  const { data, error } = await supabase
    .from("tasks")
    .update({ is_treated, status })
    .eq("id", taskId)
    .select()
    .single()

  if (error) {
    throw error
  }

  return data
}
