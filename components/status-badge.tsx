import { Badge } from "@/components/ui/badge"
import type { Job } from "@/lib/api/jobs"

export function StatusBadge({ status }: { status: Job["status"] }) {
  if (status === "Active") {
    return (
      <Badge className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
        Active
      </Badge>
    )
  }
  if (status === "Expired") {
    return <Badge variant="destructive">Expired</Badge>
  }
  return <Badge variant="secondary">Paused</Badge>
}
