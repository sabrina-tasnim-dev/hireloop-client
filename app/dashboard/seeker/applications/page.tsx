import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { getApplications } from "@/lib/api/applications"
import { auth } from "@/lib/auth"
import type { Application } from "@/lib/types"
import { ApplicationsClient } from "./applications-client"

export default async function ApplicationsPage() {
  const session = await auth.api.getSession({ 
    headers: await headers() })

  if (!session) {
    redirect("/sign-in?redirectTo=/dashboard/seeker/applications")
  }

  if (session.user.role !== "seeker") {
    redirect(`/dashboard/${session.user.role}`)
  }

  let applications: Application[] = []
  try {
    applications = await getApplications(`userId=${session.user.id}`)
  } catch (error) {
    console.error("Failed to load applications:", error)
  }

  return (
    <div className="flex w-full max-w-7xl min-w-0 flex-col gap-6 p-4 sm:p-6">
      <ApplicationsClient applications={applications} />
    </div>
  )
}
