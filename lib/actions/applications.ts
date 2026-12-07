"use server"

import type { ApplicationStatus } from "@/lib/types"
import { authFetch } from "@/lib/api/core/server"

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"

export const updateApplicationStatus = async (
  id: string,
  status: ApplicationStatus
) => {
  const response = await fetch(`${BASE_URL}/applications/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ status }),
  })

  if (!response.ok) {
    throw new Error(`Failed to update application status: ${response.status}`)
  }

  return response.json()
}

export const getApplicationsCount = async (
  query = ""
): Promise<{ count: number }> => {
  const res = await authFetch(`${BASE_URL}/applications/count?${query}`)

  if (!res.ok) {
    throw new Error(`Failed to fetch applications count: ${res.status}`)
  }

  return res.json()
}
