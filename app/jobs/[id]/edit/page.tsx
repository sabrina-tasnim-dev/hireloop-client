import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { PageHeader } from "@/components/page-header"
import { getJob } from "@/lib/api/jobs"
import { EditJobForm } from "./edit-job-form"

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const job = await getJob(id)

  if (!job) return { title: "Job Not Found" }
  return { title: `Edit ${job.title} | HireLoop` }
}

export default async function EditJobPage({ params }: Props) {
  const { id } = await params
  const job = await getJob(id)

  if (!job) notFound()

  return (
    <div className="mx-auto w-full max-w-6xl min-w-0 p-4 sm:p-6">
      <EditJobForm
        jobId={job.id}
        initialValues={{
          title: job.title,
          company: job.company,
          category: job.category,
          jobType: job.jobType,
          remote: job.remote,
          location: job.location ?? "",
          deadline: job.deadline ? job.deadline.slice(0, 10) : "",
          minSalary: job.minSalary ?? "",
          maxSalary: job.maxSalary ?? "",
          frequency: job.frequency,
          responsibilities: job.responsibilities,
          qualifications: job.qualifications,
        }}
      >
        <PageHeader
          breadcrumbs={[
            { label: "Manage Jobs", href: "/dashboard/recruiter/jobs" },
            {
              label: "Job Listings & Postings",
              href: "/dashboard/recruiter/jobs",
            },
            { label: "Update Job Post" },
          ]}
          title="Update Job Post"
          description="Refine the position specifications, compensation range, and candidate requirements for this listing."
        />
      </EditJobForm>
    </div>
  )
}
