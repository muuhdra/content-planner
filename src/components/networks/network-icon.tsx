"use client"

import type { ReactNode } from "react"
import { HelpCircle } from "lucide-react"

import { cn } from "@/lib/utils"
import { normalizeNetworkIcon } from "@/lib/network-presets"

interface NetworkIconProps {
  icon: string | null
  className?: string
}

function IconWrapper({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      {children}
    </svg>
  )
}

export function NetworkIcon({ icon, className }: NetworkIconProps) {
  switch (normalizeNetworkIcon(icon)) {
    case "instagram":
      return (
        <IconWrapper className={className}>
          <rect x="4" y="4" width="16" height="16" rx="4.5" stroke="currentColor" strokeWidth="2" />
          <circle cx="12" cy="12" r="3.5" stroke="currentColor" strokeWidth="2" />
          <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" />
        </IconWrapper>
      )
    case "linkedin":
      return (
        <IconWrapper className={className}>
          <rect x="4.5" y="9" width="3" height="10.5" rx="1.2" fill="currentColor" />
          <circle cx="6" cy="5.8" r="1.5" fill="currentColor" />
          <path
            d="M11 9h3v1.7c.9-1.2 2.1-2 4-2 3.1 0 4.5 2 4.5 5.3v5.5h-3.2v-5c0-1.7-.6-2.9-2.2-2.9-1.5 0-2.5 1-2.5 2.9v5h-3.6V9Z"
            fill="currentColor"
          />
        </IconWrapper>
      )
    case "pinterest":
      return (
        <IconWrapper className={className}>
          <path
            d="M12 3.7c-4.2 0-7.2 3-7.2 7 0 2.6 1.4 4.8 3.7 5.6.1-.5.3-1.4.4-1.9.1-.2 0-.5-.1-.7-.4-.8-.7-1.8-.7-2.8 0-2.7 2-4.6 4.8-4.6 2.6 0 4.1 1.6 4.1 3.7 0 2.8-1.2 5.1-3.1 5.1-1 0-1.8-.8-1.5-1.9.3-1.3.9-2.7.9-3.7 0-.8-.4-1.5-1.4-1.5-1.1 0-2 1.2-2 2.7 0 1 .3 1.7.3 1.7l-1.3 5.3c-.2.9 0 2.2.1 2.9h.1c.2-.3 1-1.4 1.2-2.2l.7-2.7c.4.8 1.6 1.4 2.8 1.4 3.7 0 6.1-3.3 6.1-7.8 0-3.3-2.8-6.4-7-6.4Z"
            fill="currentColor"
          />
        </IconWrapper>
      )
    case "tiktok":
      return (
        <IconWrapper className={className}>
          <path
            d="M14.8 4.5c.8 1.9 2.2 3.1 4.2 3.6v2.8c-1.5-.1-2.9-.6-4.2-1.4v5.6c0 3.2-2.2 5.4-5.3 5.4-3 0-5-2.1-5-4.7 0-3 2.3-5.1 5.6-5.1.3 0 .6 0 .9.1v2.9c-.3-.1-.6-.1-.8-.1-1.4 0-2.4.8-2.4 2 0 1.1.9 1.9 2 1.9 1.2 0 2-.8 2-2.2V3.8h3Z"
            fill="currentColor"
          />
        </IconWrapper>
      )
    case "x":
      return (
        <IconWrapper className={className}>
          <path
            d="M18.9 4h-2.7l-3.4 4.3L9.4 4H4l5.9 7.6L4 20h2.7l4-5.1 4 5.1H20l-6.2-8 5.1-8ZM15 18l-7.7-12h1.7l7.7 12H15Z"
            fill="currentColor"
          />
        </IconWrapper>
      )
    case "youtube":
      return (
        <IconWrapper className={className}>
          <rect x="3.5" y="6.5" width="17" height="11" rx="3.2" stroke="currentColor" strokeWidth="2" />
          <path d="M10 9.3 15.2 12 10 14.7V9.3Z" fill="currentColor" />
        </IconWrapper>
      )
    default:
      return <HelpCircle className={className} />
  }
}
