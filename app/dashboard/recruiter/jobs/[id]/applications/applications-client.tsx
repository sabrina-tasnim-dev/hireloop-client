"use client"

import { useMemo, useState } from "react"
import { Mail, User } from "lucide-react"

import { ApplicationStatusBadge } from "@/components/application-status-badge"
import { Pagination } from "@/components/pagination"
import { PageHeader } from "@/components/page-header"
import { StatCard } from "@/components/stat-card"
import { Card, CardContent } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatRelativeTime } from "@/lib/job-format"
import type { Application } from "@/lib/types"

const PAGE_SIZE = 5

function ApplicantCell({
  application,
  name,
}: {
  application: Application
  name?: string
}) {
  const displayName = name || application.email

  return (
    <div className="flex items-center gap-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand">
        <User className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="truncate font-medium text-foreground">{displayName}</p>
        {name ? (
          <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
            <Mail className="size-3 shrink-0" />
            {application.email}
          </p>
        ) : null}
      </div>
    </div>
  )
}

export function JobApplicationsClient({
  applications,
  jobTitle,
  applicantNames,
}: {
  applications: Application[]
  jobTitle: string
  applicantNames: Record<string, string>
}) {
  const [page, setPage] = useState(1)

  const stats = useMemo(() => {
    const total = applications.length
    const applied = applications.filter(
      (app) => app.status === "Applied"
    ).length
    const review = applications.filter((app) => app.status === "Review").length
    const shortlisted = applications.filter(
      (app) => app.status === "Shortlisted"
    ).length
    return {
      total: String(total),
      applied: String(applied),
      review: String(review),
      shortlisted: String(shortlisted),
    }
  }, [applications])

  const pageCount = Math.max(1, Math.ceil(applications.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount)
  const pageItems = applications.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  )
  const rangeStart =
    applications.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1
  const rangeEnd = Math.min(currentPage * PAGE_SIZE, applications.length)

  return (
    <>
      <PageHeader
        breadcrumbs={[
          { label: "Manage Jobs", href: "/dashboard/recruiter/jobs" },
          { label: jobTitle },
          { label: "Applications" },
        ]}
        title="Job Applicants"
        description={`Candidates who applied to “${jobTitle}”.`}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Applicants" value={stats.total} />
        <StatCard label="Applied" value={stats.applied} />
        <StatCard
          label="In Review"
          value={stats.review}
          className="text-amber-500"
        />
        <StatCard
          label="Shortlisted"
          value={stats.shortlisted}
          className="text-blue-500"
        />
      </div>

      <Card className="w-full min-w-0">
        <CardContent className="min-w-0 p-0">
          {applications.length === 0 ? (
            <p className="p-6 text-sm text-muted-foreground">
              No applications yet for this job.
            </p>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden min-w-0 md:block">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="pl-4 text-xs tracking-wide uppercase">
                        Applicant
                      </TableHead>
                      <TableHead className="text-xs tracking-wide uppercase">
                        Applied
                      </TableHead>
                      <TableHead className="text-xs tracking-wide uppercase">
                        Status
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pageItems.map((application) => (
                      <TableRow key={application.id}>
                        <TableCell className="py-3 pl-4">
                          <ApplicantCell
                            application={application}
                            name={applicantNames[application.userId]}
                          />
                        </TableCell>
                        <TableCell className="py-3 text-muted-foreground">
                          {formatRelativeTime(application.appliedAt)}
                        </TableCell>
                        <TableCell className="py-3">
                          <ApplicationStatusBadge status={application.status} />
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
                      <ApplicantCell
                        application={application}
                        name={applicantNames[application.userId]}
                      />
                      <ApplicationStatusBadge status={application.status} />
                    </div>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                      <div>
                        <p className="text-xs text-muted-foreground">Applied</p>
                        <p className="mt-1 text-muted-foreground">
                          {formatRelativeTime(application.appliedAt)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Email</p>
                        <p className="mt-1 truncate text-muted-foreground">
                          {application.email}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3">
                <p className="text-sm text-muted-foreground">
                  Showing {rangeStart}–{rangeEnd} of {applications.length}{" "}
                  application{applications.length === 1 ? "" : "s"}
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
