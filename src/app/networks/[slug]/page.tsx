import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"

import { getNetwork } from "@/lib/api/networks"
import { getProfilesByNetwork } from "@/lib/api/profiles"
import { buttonVariants } from "@/components/ui/button"
import { CreateProfileDialog } from "@/components/profiles/create-profile-dialog"
import { ProfileCard } from "@/components/profiles/profile-card"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

export default async function NetworkPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const network = await getNetwork(slug)

  if (!network) {
    notFound()
  }

  const profiles = await getProfilesByNetwork(network.id)

  return (
    <div className="flex-1 p-8 pt-10 mx-auto max-w-7xl animate-in fade-in zoom-in-95 duration-500">
      <div className="mb-6">
        <Link
          href="/"
          className={cn(
            buttonVariants({ variant: "ghost" }),
            "gap-2 -ml-4 text-muted-foreground hover:text-foreground"
          )}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>
      </div>

      <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 border-b border-border/40 pb-6 gap-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-4xl font-extrabold tracking-tighter">{network.name}</h1>
            <Badge variant="outline" className="uppercase tracking-wider text-xs">Network</Badge>
          </div>
          <p className="text-lg text-muted-foreground font-medium max-w-xl">
            Manage your {network.name} profiles. Select a profile to view tasks and contents.
          </p>
        </div>
        <CreateProfileDialog networkId={network.id} networkSlug={network.slug} />
      </div>

      {profiles.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-12 text-center bg-card/50">
          <h3 className="text-lg font-semibold tracking-tight mb-2">No profiles found</h3>
          <p className="text-muted-foreground max-w-sm mx-auto mb-6">
            You haven&apos;t added any profiles for {network.name} yet. Create one to get started tracking your tasks.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {profiles.map((profile) => (
            <ProfileCard key={profile.id} profile={profile} networkSlug={network.slug} />
          ))}
        </div>
      )}
    </div>
  )
}
