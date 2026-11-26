"use client"

import * as React from "react"
import Link from "next/link"
import { Bookmark, BookmarkCheck, Briefcase, MapPin } from "lucide-react"

import { StatusBadge } from "@/components/status-badge"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import type { Job } from "@/lib/api/jobs"
import { formatCompensation, locationLine } from "@/lib/job-format"

export function JobCard({ job }: { job: Job }) {
  const [saved, setSaved] = React.useState(false)

  return (
    <Card className="relative">
      <CardContent className="flex items-start gap-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand">
          <Briefcase className="size-5" />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="text-base font-semibold">
                <Link
                  href={`/jobs/${job.id}`}
                  className="transition-colors hover:text-brand after:absolute after:inset-0 after:content-['']"
                >
                  {job.title}
                </Link>
              </h3>
              <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
                <span>{job.company}</span>
                <span aria-hidden>·</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-3.5" />
                  {locationLine(job) || "Not specified"}
                </span>
              </p>
            </div>

            <Button
              variant="outline"
              size="icon"
              className="relative z-10"
              aria-pressed={saved}
              aria-label={
                saved
                  ? `Remove ${job.title} from saved jobs`
                  : `Save ${job.title}`
              }
              onClick={() => setSaved((prev) => !prev)}
            >
              {saved ? <BookmarkCheck /> : <Bookmark />}
            </Button>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <Badge variant="outline">{formatCompensation(job)}</Badge>
            <Badge variant="secondary">{job.jobType}</Badge>
            <StatusBadge status={job.status} />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
