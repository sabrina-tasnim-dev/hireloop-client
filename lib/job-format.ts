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
