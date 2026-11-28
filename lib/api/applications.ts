import type { ApiApplication, Application } from "@/lib/types"

export type { ApiApplication, Application } from "@/lib/types"

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"

const normalizeApplication = (application: ApiApplication): Application =>
  ({
    ...application,
    id: application._id ?? application.id ?? "",
    status: application.status ?? "Applied",
    appliedAt: application.appliedAt ?? "",
    archived: application.archived ?? false,
  }) as Application

export const getApplications = async (query = ""): Promise<Application[]> => {
  const res = await fetch(`${BASE_URL}/applications?${query}`, {
    cache: "no-store",
  })

  if (!res.ok) {
    throw new Error(`Failed to fetch applications: ${res.status}`)
  }

  const data: ApiApplication[] = await res.json()
  return data.map(normalizeApplication)
}

export const getApplicationsCount = async (query = ""): Promise<{ count: number }> => {
  const res = await fetch(`${BASE_URL}/applications/count?${query}`, {
    cache: "no-store",
  })

  if (!res.ok) {
    throw new Error(`Failed to fetch applications count: ${res.status}`)
  }

  return res.json()
}
