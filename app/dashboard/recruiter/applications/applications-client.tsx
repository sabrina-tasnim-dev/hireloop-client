"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import {
  Briefcase,
  CheckCircle2,
  Clock3,
  Mail,
  Star,
  XCircle,
} from "lucide-react"

import { ApplicationStatusBadge } from "@/components/application-status-badge"
import { Pagination } from "@/components/pagination"
import { PageHeader } from "@/components/page-header"
import { StatCard } from "@/components/stat-card"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { toast } from "@/components/ui/toast"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { updateApplicationStatus } from "@/lib/actions/applications"
import { formatRelativeTime } from "@/lib/job-format"
import type { Application, ApplicationStatus } from "@/lib/types"

const PAGE_SIZE = 5

function JobCell({ application }: { application: Application }) {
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
          {application.companyName}
        </p>
      </div>
    </div>
  )
}

function ApplicantCell({
  application,
  name,
}: {
  application: Application
  name?: string
}) {
  const displayName = name || application.email

  return (
    <div className="min-w-0">
      <p className="truncate font-medium text-foreground">{displayName}</p>
      <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
        <Mail className="size-3 shrink-0" />
        {application.email}
      </p>
    </div>
  )
}

function DetailsLink({ jobId }: { jobId: string }) {
  return (
    <Button
      variant="ghost"
      size="xs"
      nativeButton={false}
      render={<Link href={`/dashboard/recruiter/jobs/${jobId}/applications`} />}
    >
      Details
    </Button>
  )
}

const STATUS_ACTIONS: {
  label: string
  status: ApplicationStatus
  icon: typeof CheckCircle2
  destructive?: boolean
}[] = [
  { label: "Offer", status: "Offered", icon: CheckCircle2 },
  { label: "Reject", status: "Rejected", icon: XCircle, destructive: true },
  { label: "Shortlist", status: "Shortlisted", icon: Star },
  { label: "Pending", status: "Applied", icon: Clock3 },
]

function StatusActions({
  application,
  onChange,
  busy,
}: {
  application: Application
  onChange: (application: Application, status: ApplicationStatus) => void
  busy: boolean
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="outline" size="xs" disabled={busy} />}
      >
        Actions
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {STATUS_ACTIONS.map(({ label, status, icon: Icon, destructive }) => (
          <DropdownMenuItem
            key={status}
            variant={destructive ? "destructive" : "default"}
            disabled={busy || application.status === status}
            onClick={() => onChange(application, status)}
          >
            <Icon />
            {label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function ApplicationsClient({
  applications: initialApplications,
  applicantNames,
}: {
  applications: Application[]
  applicantNames: Record<string, string>
}) {
  const [applications, setApplications] = useState(initialApplications)
  const [page, setPage] = useState(1)
  const [busyId, setBusyId] = useState<string | null>(null)

  const handleStatusChange = async (
    application: Application,
    status: ApplicationStatus
  ) => {
    if (busyId) return
    setBusyId(application.id)
    try {
      await updateApplicationStatus(application.id, status)
      setApplications((prev) =>
        prev.map((app) =>
          app.id === application.id ? { ...app, status } : app
        )
      )
      toast.add({
        title: "Status updated",
        description: `${application.jobTitle} application marked as ${status}.`,
      })
    } catch {
      toast.add({
        title: "Could not update status",
        description: "Please try again in a moment.",
      })
    } finally {
      setBusyId(null)
    }
  }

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
          { label: "Dashboard", href: "/dashboard/recruiter" },
          { label: "Applications" },
        ]}
        title="All Applications"
        description="Every candidate application across your job postings."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Applications" value={stats.total} />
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
              No applications yet. Candidates will appear here after they apply
              to your jobs.
            </p>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden min-w-0 md:block">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="pl-4 text-xs tracking-wide uppercase">
                        Job
                      </TableHead>
                      <TableHead className="text-xs tracking-wide uppercase">
                        Applicant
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
                          <JobCell application={application} />
                        </TableCell>
                        <TableCell className="py-3">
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
                        <TableCell className="py-3 pr-4 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <StatusActions
                              application={application}
                              onChange={handleStatusChange}
                              busy={busyId === application.id}
                            />
                            <DetailsLink jobId={application.jobId} />
                          </div>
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
                      <JobCell application={application} />
                      <ApplicationStatusBadge status={application.status} />
                    </div>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                      <div>
                        <p className="text-xs text-muted-foreground">
                          Applicant
                        </p>
                        <p className="mt-1 truncate font-medium">
                          {applicantNames[application.userId] ||
                            application.email}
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
                      <span className="truncate text-xs text-muted-foreground">
                        {application.email}
                      </span>
                      <div className="flex items-center gap-1">
                        <StatusActions
                          application={application}
                          onChange={handleStatusChange}
                          busy={busyId === application.id}
                        />
                        <DetailsLink jobId={application.jobId} />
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
