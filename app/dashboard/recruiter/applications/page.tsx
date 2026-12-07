import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { getApplications } from "@/lib/api/applications"
import { getJobs } from "@/lib/api/jobs"
import { getUsers, type ApiUser } from "@/lib/api/users"
import { auth } from "@/lib/auth"
import type { Application } from "@/lib/types"
import { ApplicationsClient } from "./applications-client"

export default async function RecruiterApplicationsPage() {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session) {
    redirect("/sign-in?redirectTo=/dashboard/recruiter/applications")
  }

  if (session.user.role !== "recruiter") {
    redirect(`/dashboard/${session.user.role}`)
  }

  let jobIds = new Set<string>()
  try {
    const jobs = await getJobs(`recruiterId=${session.user.id}`)
    jobIds = new Set(jobs.map((job) => job.id))
  } catch (error) {
    console.error("Failed to load your job posts:", error)
  }

  let applications: Application[] = []
  try {
    const all = await getApplications()
    applications = all.filter((application) => jobIds.has(application.jobId))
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
      <ApplicationsClient
        applications={applications}
        applicantNames={applicantNames}
      />
    </div>
  )
}
