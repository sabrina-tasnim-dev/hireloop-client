import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { PageHeader } from "@/components/page-header"
import { Card, CardContent } from "@/components/ui/card"
import { auth } from "@/lib/auth"

export default async function RecruiterSettingsPage() {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session) {
    redirect("/sign-in?redirectTo=/dashboard/recruiter/settings")
  }

  if (session.user.role !== "recruiter") {
    redirect(`/dashboard/${session.user.role}`)
  }

  return (
    <div className="flex w-full max-w-7xl min-w-0 flex-col gap-6 p-4 sm:p-6">
      <PageHeader
        breadcrumbs={[
          { label: "Dashboard", href: "/dashboard/recruiter" },
          { label: "Settings" },
        ]}
        title="Settings"
        description="Manage your recruiter account preferences."
      />

      <Card className="w-full min-w-0">
        <CardContent className="p-6 text-sm text-muted-foreground">
          Account settings will be available here soon.
        </CardContent>
      </Card>
    </div>
  )
}
