export const NETWORK_PRESETS = [
  { slug: "instagram", name: "Instagram", icon: "instagram", color: "#E58E18" },
  { slug: "linkedin", name: "LinkedIn", icon: "linkedin", color: "#7E9C72" },
  { slug: "pinterest", name: "Pinterest", icon: "pinterest", color: "#C78D91" },
  { slug: "tiktok", name: "TikTok", icon: "tiktok", color: "#8D74BC" },
  { slug: "x", name: "X", icon: "x", color: "#6B8DB4" },
  { slug: "youtube", name: "YouTube", icon: "youtube", color: "#B74242" },
] as const

function normalizeNetworkKey(value: string | null | undefined) {
  return (value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
}

export function getNetworkPreset(value: string | null | undefined) {
  const normalizedValue = normalizeNetworkKey(value)

  return (
    NETWORK_PRESETS.find((preset) => preset.slug === normalizedValue) ??
    NETWORK_PRESETS.find((preset) => normalizeNetworkKey(preset.name) === normalizedValue) ??
    null
  )
}

export function normalizeNetworkIcon(icon: string | null | undefined) {
  switch (icon) {
    case "music2":
      return "tiktok"
    case "twitter":
      return "x"
    case "help-circle":
      return "generic"
    default:
      return icon ?? "generic"
  }
}
