import Link from "next/link"
import { Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Breadcrumbs, PageHeader } from "@/components/page-header"
import { getJobs } from "@/lib/api/jobs"
import { ManageJobsClient } from "./jobs-client"

export default async function ManageJobsPage() {
  const jobs = await getJobs()

  return (
    <div className="flex w-full max-w-7xl min-w-0 flex-col gap-6 p-4 sm:p-6">
      <Breadcrumbs
        items={[
          { label: "Manage Jobs", href: "/dashboard/recruiter/jobs" },
          { label: "Job Listings & Postings" },
        ]}
      />

      <PageHeader
        title="Manage Job Posts"
        description="View, edit, pause, and archive job listings across your organization."
        actions={
          <Button
            variant="brand"
            nativeButton={false}
            render={<Link href="/dashboard/recruiter/jobs/new" />}
          >
            <Plus />
            New Job Post
          </Button>
        }
      />

      <ManageJobsClient jobs={jobs} />
    </div>
  )
}
