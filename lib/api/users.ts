
const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000"

export type UserRole = "seeker" | "recruiter" | "admin"

export type ApiUser = {
  _id: string
  id?: string
  name: string
  email: string
  image?: string | null
  role?: UserRole | string
  createdAt?: string
  banned?: boolean | null
}


export const getUserPremiumId = async (userId: string) => {
  const response = await fetch(`${BASE_URL}/users/${userId}/premium`)
  return response.json()
}

export const getUsers = async (): Promise<ApiUser[]> => {
  const res = await fetch(`${BASE_URL}/users`, { cache: "no-store" })

  if (!res.ok) {
    throw new Error(`Failed to fetch users: ${res.status}`)
  }

  return res.json()
}

export const countNewSignups = (
  users: ApiUser[],
  windowMs = 24 * 60 * 60 * 1000
) => {
  const cutoff = Date.now() - windowMs
  return users.filter(
    (user) => user.createdAt && new Date(user.createdAt).getTime() >= cutoff
  ).length
}
