import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { getJob } from "@/lib/api/jobs"
import { JobDetails } from "./job-details"

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const job = await getJob(id)

  if (!job) return { title: "Job Not Found" }
  return { title: `${job.title} at ${job.company} | HireLoop` }
}

export default async function JobDetailsPage({ params }: Props) {
  const { id } = await params
  const job = await getJob(id)

  if (!job) notFound()

  return (
    <div className="mx-auto flex w-full max-w-6xl min-w-0 flex-col gap-6 p-4 sm:p-6">
      <JobDetails job={job} />
    </div>
  )
}
