"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import {
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Download,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "@/components/ui/toast"
import { Breadcrumbs, PageHeader } from "@/components/page-header"
import type { Application, ApplicationStatus } from "@/lib/types"
import { formatRelativeTime } from "@/lib/job-format"
import { cn } from "@/lib/utils"

const PAGE_SIZE = 5

type Tab = "Active" | "Archived"

function ApplicationStatusBadge({ status }: { status: ApplicationStatus }) {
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

function StatCard({
  label,
  value,
  className,
}: {
  label: string
  value: string
  className?: string
}) {
  return (
    <Card size="sm">
      <CardContent>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className={cn("mt-2 text-3xl font-semibold tracking-tight", className)}>
          {value}
        </p>
      </CardContent>
    </Card>
  )
}

function JobTitleCell({ application }: { application: Application }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand">
        <Briefcase className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="truncate font-medium text-foreground">
          {application.jobTitle}
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {application.jobType} • {application.workMode}
        </p>
      </div>
    </div>
  )
}

function DetailsLink({ jobId }: { jobId: string }) {
  return (
    <Button
      variant="ghost"
      size="xs"
      nativeButton={false}
      render={<Link href={`/jobs/${jobId}`} />}
    >
      Details
    </Button>
  )
}

function Pagination({
  page,
  pageCount,
  onPageChange,
}: {
  page: number
  pageCount: number
  onPageChange: (page: number) => void
}) {
  if (pageCount <= 1) return null
  return (
    <div className="flex items-center gap-1">
      <Button
        variant="outline"
        size="icon-sm"
        aria-label="Previous page"
        disabled={page === 1}
        onClick={() => onPageChange(page - 1)}
      >
        <ChevronLeft />
      </Button>
      {Array.from({ length: pageCount }, (_, i) => i + 1).map((p) => (
        <Button
          key={p}
          variant={p === page ? "secondary" : "ghost"}
          size="icon-sm"
          aria-label={`Page ${p}`}
          aria-current={p === page ? "page" : undefined}
          onClick={() => onPageChange(p)}
        >
          {p}
        </Button>
      ))}
      <Button
        variant="outline"
        size="icon-sm"
        aria-label="Next page"
        disabled={page === pageCount}
        onClick={() => onPageChange(page + 1)}
      >
        <ChevronRight />
      </Button>
    </div>
  )
}

export function ApplicationsClient({
  applications: initialApplications,
}: {
  applications: Application[]
}) {
  const [tab, setTab] = useState<Tab>("Active")
  const [page, setPage] = useState(1)

  const filtered = useMemo(
    () =>
      initialApplications.filter((application) =>
        tab === "Active" ? !application.archived : application.archived
      ),
    [initialApplications, tab]
  )

  const stats = useMemo(() => {
    const active = initialApplications.filter((app) => !app.archived)
    const total = active.length
    const shortlisted = active.filter(
      (app) => app.status === "Shortlisted"
    ).length
    const interviews = active.filter(
      (app) => app.status === "Interview"
    ).length
    const offered = active.filter((app) => app.status === "Offered").length
    return {
      total: String(total),
      shortlisted: String(shortlisted),
      interviews: String(interviews),
      successRate: total === 0 ? "0%" : `${Math.round((offered / total) * 100)}%`,
    }
  }, [initialApplications])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount)
  const pageItems = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  )
  const rangeStart = filtered.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1
  const rangeEnd = Math.min(currentPage * PAGE_SIZE, filtered.length)

  const handleTabChange = (next: Tab) => {
    setTab(next)
    setPage(1)
  }

  const handleExport = () => {
    toast.add({
      title: "Export started",
      description: "Your applications report will be downloaded shortly.",
    })
  }

  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Seeker", href: "/dashboard/seeker" },
          { label: "My Applications" },
        ]}
      />

      <PageHeader
        title="My Applications"
        description="Track your job applications and interview progress in real-time."
        actions={
          <div className="flex items-center gap-2">
            <div
              role="tablist"
              aria-label="Application filter"
              className="flex items-center rounded-lg border border-border bg-muted p-1"
            >
              {(["Active", "Archived"] as Tab[]).map((t) => (
                <button
                  key={t}
                  role="tab"
                  type="button"
                  aria-selected={tab === t}
                  onClick={() => handleTabChange(t)}
                  className={cn(
                    "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                    tab === t
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
            <Button variant="outline" onClick={handleExport}>
              <Download />
              Export PDF
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Applied" value={stats.total} />
        <StatCard label="Shortlisted" value={stats.shortlisted} />
        <StatCard
          label="Interviews"
          value={stats.interviews}
          className="text-amber-500"
        />
        <StatCard
          label="Success Rate"
          value={stats.successRate}
          className="text-emerald-500"
        />
      </div>

      <Card className="w-full min-w-0">
        <CardContent className="min-w-0 p-0">
          {filtered.length === 0 ? (
            <p className="p-6 text-sm text-muted-foreground">
              {tab === "Active"
                ? "No active applications yet. Apply to a job to see it here."
                : "No archived applications."}
            </p>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden min-w-0 md:block">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="pl-4 text-xs tracking-wide uppercase">
                        Job Title
                      </TableHead>
                      <TableHead className="text-xs tracking-wide uppercase">
                        Company
                      </TableHead>
                      <TableHead className="text-xs tracking-wide uppercase">
                        Applied
                      </TableHead>
                      <TableHead className="text-xs tracking-wide uppercase">
                        Status
                      </TableHead>
                      <TableHead className="pr-4 text-right text-xs tracking-wide uppercase">
                        Action
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pageItems.map((application) => (
                      <TableRow key={application.id}>
                        <TableCell className="py-3 pl-4">
                          <JobTitleCell application={application} />
                        </TableCell>
                        <TableCell className="py-3 font-medium text-foreground">
                          {application.companyName}
                        </TableCell>
                        <TableCell className="py-3 text-muted-foreground">
                          {formatRelativeTime(application.appliedAt)}
                        </TableCell>
                        <TableCell className="py-3">
                          <ApplicationStatusBadge
                            status={application.status}
                          />
                        </TableCell>
                        <TableCell className="py-3 pr-4 text-right">
                          <DetailsLink jobId={application.jobId} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile cards */}
              <ul className="divide-y divide-border md:hidden">
                {pageItems.map((application) => (
                  <li key={application.id} className="flex flex-col gap-3 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <JobTitleCell application={application} />
                      <ApplicationStatusBadge status={application.status} />
                    </div>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                      <div>
                        <p className="text-xs text-muted-foreground">Company</p>
                        <p className="mt-1 font-medium">
                          {application.companyName}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Applied</p>
                        <p className="mt-1 text-muted-foreground">
                          {formatRelativeTime(application.appliedAt)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between border-t border-border pt-3">
                      <span className="text-xs text-muted-foreground">
                        {application.jobId}
                      </span>
                      <DetailsLink jobId={application.jobId} />
                    </div>
                  </li>
                ))}
              </ul>

              {/* Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3">
                <p className="text-sm text-muted-foreground">
                  Showing {rangeStart}–{rangeEnd} of {filtered.length}{" "}
                  application{filtered.length === 1 ? "" : "s"}
                </p>
                <Pagination
                  page={currentPage}
                  pageCount={pageCount}
                  onPageChange={setPage}
                />
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </>
  )
}
