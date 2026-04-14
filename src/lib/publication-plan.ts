export function calculateWeeklyPublicationFrequency(postCount: number) {
  if (!Number.isFinite(postCount) || postCount <= 0) {
    return null
  }

  if (postCount <= 4) {
    return null
  }

  return Math.min(7, Math.max(2, Math.ceil(postCount / 4)))
}
