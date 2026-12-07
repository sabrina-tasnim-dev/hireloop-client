import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { getUsers, type ApiUser } from "@/lib/api/users"
import { auth } from "@/lib/auth"
import { AdminUsersClient } from "./users-client"

export default async function AdminUsersPage() {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session) {
    redirect("/sign-in?redirectTo=/dashboard/admin/users")
  }

  if (session.user.role !== "admin") {
    redirect(`/dashboard/${session.user.role}`)
  }

  let users: ApiUser[] = []
  try {
    users = await getUsers()
  } catch (error) {
    console.error("Failed to load users:", error)
  }

  return (
    <div className="flex w-full max-w-7xl min-w-0 flex-col gap-6 p-4 sm:p-6">
      <AdminUsersClient users={users} />
    </div>
  )
}
