"use server"

import { revalidatePath } from "next/cache"
import {
  createNetwork,
  deleteNetwork as apiDeleteNetwork,
  swapNetworkDisplayOrder,
  updateNetwork as apiUpdateNetwork,
  type InsertNetwork,
  type Network,
} from "@/lib/api/networks"
import {
  createProfile as apiCreateProfile,
  deleteProfile as apiDeleteProfile,
  updateProfile as apiUpdateProfile,
  type InsertProfile,
  type Profile,
} from "@/lib/api/profiles"
import { createTask, type InsertTask, toggleTaskStatus } from "@/lib/api/tasks"

export async function createNetworkAction(data: InsertNetwork) {
  const result = await createNetwork(data)
  if (result) {
    revalidatePath("/")
    return result
  }
  throw new Error("Failed to create network")
}

export async function updateNetworkAction(
  networkId: string,
  updates: Partial<Network>,
  previousSlug?: string
) {
  const result = await apiUpdateNetwork(networkId, updates)
  if (result) {
    revalidatePath("/")
    if (previousSlug) {
      revalidatePath(`/networks/${previousSlug}`)
    }
    revalidatePath(`/networks/${result.slug}`)
    return result
  }
  throw new Error("Failed to update network")
}

export async function deleteNetworkAction(networkId: string) {
  const result = await apiDeleteNetwork(networkId)
  if (result) {
    revalidatePath("/")
    return result
  }
  throw new Error("Failed to delete network")
}

export async function moveNetworkAction(networkId: string, targetNetworkId: string) {
  const result = await swapNetworkDisplayOrder(networkId, targetNetworkId)
  if (result) {
    revalidatePath("/")
    return result
  }
  throw new Error("Failed to move network")
}

export async function createProfileAction(data: InsertProfile, revalidateSlug: string) {
  const result = await apiCreateProfile(data)
  if (result) {
    revalidatePath(`/networks/${revalidateSlug}`)
    return result
  }
  throw new Error("Failed to create profile")
}

export async function updateProfileAction(
  profileId: string,
  revalidateSlug: string,
  updates: Partial<Profile>
) {
  const result = await apiUpdateProfile(profileId, updates)
  if (result) {
    revalidatePath(`/networks/${revalidateSlug}`)
    if (result.id) {
      revalidatePath(`/profiles/${result.id}`)
    }
    return result
  }
  throw new Error("Failed to update profile")
}

export async function deleteProfileAction(profileId: string, revalidateSlug: string) {
  const result = await apiDeleteProfile(profileId)
  if (result) {
    revalidatePath(`/networks/${revalidateSlug}`)
    return result
  }
  throw new Error("Failed to delete profile")
}

export async function toggleTaskAction(taskId: string, is_treated: boolean, profileId: string) {
  const result = await toggleTaskStatus(taskId, is_treated)
  if (result) {
    revalidatePath(`/profiles/${profileId}`)
    return result
  }
  throw new Error("Failed to toggle task")
}

export async function createTaskAction(data: InsertTask) {
  const result = await createTask(data)
  if (result) {
    revalidatePath(`/profiles/${data.profile_id}`)
    return result
  }
  throw new Error("Failed to create task")
}
