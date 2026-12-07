'use server'

import type { UserRole } from "@/lib/api/users"
import { protectedMutation } from "../api/core/server"

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"

async function patch(url: string, body: Record<string, unknown>) {
  const response = await fetch(url, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`)
  }

  return response.json()
}

export const updateUserRole =async (userId: string, role: UserRole) =>{
// patch(`${BASE_URL}/users/${userId}/role`, { role })
const api=`${BASE_URL}/users/${userId}/role`;
const response=await protectedMutation(api,"PATCH",{role})
return response.json()
}
  

export const setUserBanned = (userId: string, banned: boolean) =>
  patch(`${BASE_URL}/users/${userId}/banned`, { banned })
