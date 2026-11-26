import type { JobForm } from "@/lib/types"

const frequencyLabels: Record<string, string> = {
  "per/hour": "/ hr",
  "per/day": "/ day",
  "per/month": "/ mo",
  "per/year": "/ yr",
}

export function formatDate(iso: string) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

export function formatRelativeTime(iso: string) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  const diff = Date.now() - date.getTime()
  const minutes = Math.floor(diff / 60_000)
  if (minutes < 1) return "Just now"
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days} day${days === 1 ? "" : "s"} ago`
  const weeks = Math.floor(days / 7)
  if (days < 30) return `${weeks} week${weeks === 1 ? "" : "s"} ago`
  const months = Math.floor(days / 30)
  if (months < 12) return `${months} month${months === 1 ? "" : "s"} ago`
  const years = Math.floor(days / 365)
  return `${years} year${years === 1 ? "" : "s"} ago`
}

export function formatCompensation(job: JobForm) {
  const suffix =
    frequencyLabels[job.frequency] ?? `/ ${job.frequency.replace("per/", "")}`
  return `€${job.minSalary}k – €${job.maxSalary}k ${suffix}`
}

export function locationLine(job: JobForm) {
  return job.remote ? `Remote – ${job.location}` : job.location
}

export function toBullets(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/^[•\-*–]\s*/, "").trim())
    .filter(Boolean)
}
