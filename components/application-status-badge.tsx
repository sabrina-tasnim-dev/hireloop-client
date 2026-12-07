import { Badge } from "@/components/ui/badge"
import type { ApplicationStatus } from "@/lib/types"

export function ApplicationStatusBadge({
  status,
}: {
  status: ApplicationStatus
}) {
  if (status === "Applied") {
    return <Badge variant="secondary">Applied</Badge>
  }
  if (status === "Review") {
    return (
      <Badge className="bg-amber-500/15 text-amber-600 dark:text-amber-400">
        Review
      </Badge>
    )
  }
  if (status === "Shortlisted") {
    return (
      <Badge className="bg-blue-500/15 text-blue-600 dark:text-blue-400">
        Shortlisted
      </Badge>
    )
  }
  if (status === "Interview") {
    return (
      <Badge className="bg-violet-500/15 text-violet-600 dark:text-violet-400">
        Interview
      </Badge>
    )
  }
  if (status === "Offered") {
    return (
      <Badge className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
        Offered
      </Badge>
    )
  }
  return <Badge variant="destructive">Rejected</Badge>
}
