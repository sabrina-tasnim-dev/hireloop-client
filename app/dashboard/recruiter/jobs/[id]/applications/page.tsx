import { headers } from "next/headers"
import { notFound, redirect } from "next/navigation"

import { getApplications } from "@/lib/api/applications"
import { getJob } from "@/lib/api/jobs"
import { getUsers, type ApiUser } from "@/lib/api/users"
import { auth } from "@/lib/auth"
import type { Application } from "@/lib/types"
import { JobApplicationsClient } from "./applications-client"

type Props = { params: Promise<{ id: string }> }

export default async function JobApplicationsPage({ params }: Props) {
  const { id } = await params

  const session = await auth.api.getSession({ headers: await headers() })

  if (!session) {
    redirect(`/sign-in?redirectTo=/dashboard/recruiter/jobs/${id}/applications`)
  }

  if (session.user.role !== "recruiter") {
    redirect(`/dashboard/${session.user.role}`)
  }

  let job = null
  try {
    job = await getJob(id)
  } catch (error) {
    console.error("Failed to load job:", error)
  }

  if (!job) notFound()

  let applications: Application[] = []
  try {
    applications = await getApplications(`jobId=${id}`)
  } catch (error) {
    console.error("Failed to load applications:", error)
  }

  let applicantNames: Record<string, string> = {}
  try {
    const users: ApiUser[] = await getUsers()
    applicantNames = Object.fromEntries(
      users.map((user) => [user._id, user.name])
    )
  } catch (error) {
    console.error("Failed to load applicant names:", error)
  }

  return (
    <div className="flex w-full max-w-7xl min-w-0 flex-col gap-6 p-4 sm:p-6">
      <JobApplicationsClient
        applications={applications}
        jobTitle={job.title}
        applicantNames={applicantNames}
      />
    </div>
  )
}
